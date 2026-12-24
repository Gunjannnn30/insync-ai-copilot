interface VercelReq {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  on?: (event: string, cb: () => void) => void;
  body?: {
    provider?: string;
    apiKey?: string;
    model?: string;
    endpoint?: string;
    systemPrompt?: string;
    prompt?: string;
    imageDataUrl?: string | null;
    temperature?: number;
    stream?: boolean;
  };
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
  write: (chunk: string) => boolean;
  end: (chunk?: string) => void;
  flushHeaders?: () => void;
  on?: (event: string, cb: () => void) => void;
}

const MAX_PROMPT_CHARS = 32_000;
const MAX_SYSTEM_CHARS = 16_000;
const MAX_IMAGE_CHARS = 4_800_000; // ~3.5 MB base64 image
const UPSTREAM_TIMEOUT_MS = 25_000;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;

// Best-effort per-instance sliding window limiter
const ipHits = new Map<string, number[]>();

function getClientIp(req: VercelReq): string {
  const fwd = req.headers?.['x-forwarded-for'];
  const raw = Array.isArray(fwd) ? fwd[0] : fwd || '';
  return raw.split(',')[0].trim() || 'unknown';
}

function checkRateLimitInstance(ip: string): { allowed: boolean; retryAfterSec: number; scope: 'instance' } {
  const now = Date.now();
  const prev = (ipHits.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (prev.length >= RATE_MAX_REQUESTS) {
    const oldest = prev[0];
    const retryAfterSec = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - oldest)) / 1000));
    ipHits.set(ip, prev);
    return { allowed: false, retryAfterSec, scope: 'instance' };
  }
  prev.push(now);
  ipHits.set(ip, prev);
  if (ipHits.size > 2000) {
    const firstKey = ipHits.keys().next().value;
    if (firstKey) ipHits.delete(firstKey);
  }
  return { allowed: true, retryAfterSec: 0, scope: 'instance' };
}

async function checkRateLimit(ip: string): Promise<{ allowed: boolean; retryAfterSec: number; scope: 'distributed' | 'instance' }> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!redisUrl || !redisToken) {
    return checkRateLimitInstance(ip);
  }
  try {
    const windowBucket = Math.floor(Date.now() / RATE_WINDOW_MS);
    const key = `insync:rl:${ip}:${windowBucket}`;
    const r = await fetch(`${redisUrl.replace(/\/$/, '')}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${redisToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['INCR', key],
        ['EXPIRE', key, Math.ceil(RATE_WINDOW_MS / 1000)],
      ]),
    });
    if (!r.ok) return checkRateLimitInstance(ip);
    const out = (await r.json()) as Array<{ result?: number }>;
    const count = Number(out?.[0]?.result ?? 0);
    if (count > RATE_MAX_REQUESTS) {
      const retryAfterSec = Math.max(1, Math.ceil((RATE_WINDOW_MS - (Date.now() % RATE_WINDOW_MS)) / 1000));
      return { allowed: false, retryAfterSec, scope: 'distributed' };
    }
    return { allowed: true, retryAfterSec: 0, scope: 'distributed' };
  } catch {
    return checkRateLimitInstance(ip);
  }
}

function formatUpstreamError(status: number, label: string): string {
  if (status === 401 || status === 403) return `${label} rejected the API key (HTTP ${status}). Check your key in Settings → AI Providers.`;
  if (status === 404) return `${label} model or endpoint not found (HTTP 404). Verify the model name.`;
  if (status === 429) return `${label} rate limit or quota exceeded (HTTP 429). Wait a moment and retry.`;
  if (status >= 500) return `${label} is temporarily unavailable (HTTP ${status}). Please retry.`;
  return `${label} request failed (HTTP ${status}). Check your key, model, and prompt.`;
}

function isBlockedHostname(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    h === 'localhost' ||
    h === '0.0.0.0' ||
    h === '::1' ||
    h.endsWith('.local') ||
    h.endsWith('.internal') ||
    h.endsWith('.localhost')
  ) {
    return true;
  }
  // IPv4 private / loopback / link-local / metadata ranges
  const ipv4 = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true; // cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  }
  return false;
}

function validateCustomEndpoint(rawUrl: string): { url?: string; error?: string } {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') {
      return { error: 'Custom endpoints routed via /api/chat must use HTTPS.' };
    }
    if (parsed.username || parsed.password) {
      return { error: 'Custom endpoint URLs must not include embedded credentials.' };
    }
    if (isBlockedHostname(parsed.hostname)) {
      return { error: 'Custom endpoint host is not permitted (private/loopback/metadata blocked).' };
    }
    return { url: parsed.toString() };
  } catch {
    return { error: 'Custom endpoint must be a valid HTTPS URL.' };
  }
}

function parseDataUrl(dataUrl?: string | null): { mimeType: string; base64: string } | null {
  if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) return null;
  if (dataUrl.length > MAX_IMAGE_CHARS) return null;
  const match = dataUrl.match(/^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;
  return { mimeType: match[1], base64: match[2] };
}

function writeSse(res: VercelRes, payload: Record<string, unknown>) {
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

function initSseHeaders(res: VercelRes) {
  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();
}

async function readUpstreamSse(
  upstream: Response,
  extractDelta: (parsed: Record<string, unknown>) => string,
  res: VercelRes,
  t0: number,
  providerLabel: string,
  model: string
) {
  initSseHeaders(res);
  const reader = upstream.body?.getReader();
  if (!reader) {
    writeSse(res, { error: `${providerLabel} did not return a readable stream.` });
    res.end();
    return;
  }

  const decoder = new TextDecoder();
  let buffer = '';
  let ttftMs: number | null = null;
  let totalChars = 0;

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? '';

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line.startsWith('data:')) continue;
        const dataStr = line.slice(5).trim();
        if (!dataStr || dataStr === '[DONE]') continue;
        try {
          const parsed = JSON.parse(dataStr) as Record<string, unknown>;
          const delta = extractDelta(parsed);
          if (delta) {
            if (ttftMs === null) ttftMs = Date.now() - t0;
            totalChars += delta.length;
            writeSse(res, { delta });
          }
        } catch {
          // ignore non-JSON keepalive lines
        }
      }
    }

    const totalMs = Date.now() - t0;
    writeSse(res, {
      done: true,
      provider: providerLabel,
      model,
      ttftMs: ttftMs ?? totalMs,
      totalMs,
      estTokens: Math.max(1, Math.round(totalChars / 4)),
      streamed: true,
    });
  } finally {
    res.end();
  }
}

export default async function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  // Enforce per-IP rate limit (distributed via Upstash Redis when configured, else per-instance fallback)
  const ip = getClientIp(req);
  const limit = await checkRateLimit(ip);
  res.setHeader('X-RateLimit-Scope', limit.scope);
  if (!limit.allowed) {
    res.setHeader('Retry-After', String(limit.retryAfterSec));
    return res.status(429).json({
      error: `Rate limit reached (${RATE_MAX_REQUESTS} requests/minute). Please retry in ${limit.retryAfterSec}s.`,
    });
  }

  const body = req.body ?? {};
  const provider = String(body.provider || '').toLowerCase();
  const systemPrompt = String(body.systemPrompt || 'You are InSync, a concise real-time AI meeting copilot.').slice(0, MAX_SYSTEM_CHARS);
  const prompt = String(body.prompt || '').trim();
  const wantStream = Boolean(body.stream);
  const temperature = typeof body.temperature === 'number' ? Math.max(0, Math.min(2, body.temperature)) : 0.35;

  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required.' });
  }
  if (prompt.length > MAX_PROMPT_CHARS) {
    return res.status(413).json({ error: `Prompt exceeds maximum length (${MAX_PROMPT_CHARS} characters).` });
  }
  if (body.imageDataUrl && body.imageDataUrl.length > MAX_IMAGE_CHARS) {
    return res.status(413).json({ error: 'Attached image exceeds 3.5 MB limit.' });
  }

  const image = parseDataUrl(body.imageDataUrl);
  if (body.imageDataUrl && !image) {
    return res.status(400).json({ error: 'Invalid image format. Only base64 PNG/JPEG/WEBP/GIF data URLs are supported.' });
  }

  const t0 = Date.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  let clientClosed = false;
  req.on?.('close', () => {
    clientClosed = true;
    controller.abort();
  });

  try {
    // Google Gemini
    if (provider === 'gemini') {
      const apiKey = String(body.apiKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
      if (!apiKey) return res.status(400).json({ error: 'Missing Gemini API key. Add one in Settings → AI Providers.' });
      const model = String(body.model || 'gemini-2.5-flash').trim().slice(0, 100);

      const parts: Array<Record<string, unknown>> = [{ text: prompt }];
      if (image) {
        parts.push({ inlineData: { mimeType: image.mimeType, data: image.base64 } });
      }

      const action = wantStream ? 'streamGenerateContent?alt=sse&' : 'generateContent?';
      const upstream = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:${action}key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts }],
            generationConfig: { temperature },
          }),
        }
      );

      if (!upstream.ok) {
        return res.status(upstream.status).json({
          error: formatUpstreamError(upstream.status, 'Gemini'),
        });
      }

      if (wantStream) {
        await readUpstreamSse(
          upstream,
          (parsed) => {
            const cands = parsed.candidates as Array<{ content?: { parts?: Array<{ text?: string }> } }> | undefined;
            return cands?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
          },
          res,
          t0,
          'Gemini',
          model
        );
        return;
      }

      const data = (await upstream.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        usageMetadata?: { totalTokenCount?: number };
      };
      const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('').trim();
      if (!text) return res.status(502).json({ error: 'Gemini returned an empty response.' });

      return res.status(200).json({
        text,
        provider: 'Gemini',
        model,
        totalMs: Date.now() - t0,
        tokens: data?.usageMetadata?.totalTokenCount ?? undefined,
        streamed: false,
      });
    }

    // Anthropic Claude
    if (provider === 'anthropic') {
      const apiKey = String(body.apiKey || process.env.ANTHROPIC_API_KEY || '').trim();
      if (!apiKey) return res.status(400).json({ error: 'Missing Anthropic API key. Add one in Settings → AI Providers.' });
      const model = String(body.model || 'claude-3-5-sonnet-latest').trim().slice(0, 100);

      const content: Array<Record<string, unknown>> = [];
      if (image) {
        content.push({
          type: 'image',
          source: { type: 'base64', media_type: image.mimeType, data: image.base64 },
        });
      }
      content.push({ type: 'text', text: prompt });

      const upstream = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model,
          max_tokens: 1400,
          system: systemPrompt,
          messages: [{ role: 'user', content }],
          temperature,
          stream: wantStream,
        }),
      });

      if (!upstream.ok) {
        return res.status(upstream.status).json({
          error: formatUpstreamError(upstream.status, 'Anthropic'),
        });
      }

      if (wantStream) {
        await readUpstreamSse(
          upstream,
          (parsed) => {
            if (parsed.type === 'content_block_delta') {
              const delta = parsed.delta as { text?: string } | undefined;
              return delta?.text ?? '';
            }
            return '';
          },
          res,
          t0,
          'Anthropic',
          model
        );
        return;
      }

      const data = (await upstream.json()) as {
        content?: Array<{ type?: string; text?: string }>;
        usage?: { input_tokens?: number; output_tokens?: number };
      };
      const text = data?.content?.filter((c) => c.type === 'text').map((c) => c.text ?? '').join('').trim();
      if (!text) return res.status(502).json({ error: 'Anthropic returned an empty response.' });

      return res.status(200).json({
        text,
        provider: 'Anthropic',
        model,
        totalMs: Date.now() - t0,
        tokens: (data?.usage?.input_tokens ?? 0) + (data?.usage?.output_tokens ?? 0) || undefined,
        streamed: false,
      });
    }

    // OpenAI / Groq / Custom OpenAI-Compatible
    if (provider === 'openai' || provider === 'groq' || provider === 'custom') {
      const apiKey = String(
        body.apiKey ||
          (provider === 'openai' ? process.env.OPENAI_API_KEY : provider === 'groq' ? process.env.GROQ_API_KEY : '') ||
          ''
      ).trim();

      let endpoint = '';
      if (provider === 'groq') {
        endpoint = 'https://api.groq.com/openai/v1/chat/completions';
      } else if (provider === 'openai') {
        endpoint = 'https://api.openai.com/v1/chat/completions';
      } else {
        const checked = validateCustomEndpoint(String(body.endpoint || '').trim());
        if (checked.error || !checked.url) {
          return res.status(400).json({ error: checked.error || 'Invalid custom endpoint.' });
        }
        endpoint = checked.url;
      }

      if (!apiKey && provider !== 'custom') {
        return res.status(400).json({ error: `Missing ${provider.toUpperCase()} API key. Add one in Settings → AI Providers.` });
      }

      const model = String(
        body.model ||
          (provider === 'groq' ? 'llama-3.3-70b-versatile' : 'gpt-4o-mini')
      ).trim().slice(0, 120);

      const userContent: string | Array<Record<string, unknown>> = image
        ? [
            { type: 'text', text: prompt },
            { type: 'image_url', image_url: { url: body.imageDataUrl } },
          ]
        : prompt;

      const label = provider === 'groq' ? 'Groq' : provider === 'openai' ? 'OpenAI' : 'Custom API';

      const upstream = await fetch(endpoint, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userContent },
          ],
          temperature,
          stream: wantStream,
        }),
      });

      if (!upstream.ok) {
        return res.status(upstream.status).json({
          error: formatUpstreamError(upstream.status, label),
        });
      }

      if (wantStream) {
        await readUpstreamSse(
          upstream,
          (parsed) => {
            const choices = parsed.choices as Array<{ delta?: { content?: string } }> | undefined;
            return choices?.[0]?.delta?.content ?? '';
          },
          res,
          t0,
          label,
          model
        );
        return;
      }

      const data = (await upstream.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
        usage?: { total_tokens?: number };
      };
      const text = data?.choices?.[0]?.message?.content?.trim();
      if (!text) return res.status(502).json({ error: `${label} returned an empty response.` });

      return res.status(200).json({
        text,
        provider: label,
        model,
        totalMs: Date.now() - t0,
        tokens: data?.usage?.total_tokens ?? undefined,
        streamed: false,
      });
    }

    return res.status(400).json({ error: `Unsupported provider "${provider}".` });
  } catch (err) {
    if (clientClosed) {
      return;
    }
    if (err instanceof Error && err.name === 'AbortError') {
      return res.status(504).json({ error: `Upstream provider timed out after ${UPSTREAM_TIMEOUT_MS / 1000}s.` });
    }
    return res.status(502).json({
      error: 'Upstream provider request failed. Verify your endpoint URL, API key, and network status.',
    });
  } finally {
    clearTimeout(timeoutId);
  }
}
