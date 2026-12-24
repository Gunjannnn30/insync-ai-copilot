import type {
  AnswerLength,
  LatencyTrace,
  MeetingRecord,
  PersonaMode,
  ProfileIntel,
  ProviderId,
  ProviderSettings,
  ReferenceFile,
  SourceBadge,
  TranscriptEntry,
} from '../types';
import { searchLocalRAG } from './rag';

export interface ServerCapabilities {
  proxyAvailable: boolean;
  defaultProvider: ProviderId | null;
  serverProviders: Partial<Record<ProviderId, boolean>>;
}

export interface GenerateOptions {
  prompt: string;
  mode: PersonaMode;
  answerLength: AnswerLength;
  transcript: TranscriptEntry[];
  profile: ProfileIntel;
  meetings: MeetingRecord[];
  files: ReferenceFile[];
  providers: ProviderSettings;
  language: string;
  imageDataUrl?: string | null;
  serverCaps?: ServerCapabilities | null;
  onToken: (fullText: string) => void;
}

export interface GenerateResult {
  content: string;
  source: SourceBadge;
  latency: LatencyTrace;
  estimatedTokens: number;
  isLive: boolean;
  isSimulated: boolean;
  errorMessage?: string;
  citations: { title: string; type: 'meeting' | 'file' | 'resume'; score: number }[];
}

export interface ConnectionTestResult {
  ok: boolean;
  latencyMs: number;
  message: string;
}

export async function fetchServerCapabilities(): Promise<ServerCapabilities> {
  try {
    const res = await fetch('/api/health', { cache: 'no-store' });
    if (!res.ok) return { proxyAvailable: false, defaultProvider: null, serverProviders: {} };
    const data = (await res.json()) as ServerCapabilities;
    return {
      proxyAvailable: Boolean(data.proxyAvailable),
      defaultProvider: data.defaultProvider ?? null,
      serverProviders: data.serverProviders ?? {},
    };
  } catch {
    return { proxyAvailable: false, defaultProvider: null, serverProviders: {} };
  }
}

export function isQuestionForUser(text: string): boolean {
  const cleaned = text.trim().toLowerCase();
  if (cleaned.split(/\s+/).length < 4) return false;
  if (/^(yeah|okay|ok|makes sense|got it|cool|right|sounds good|thanks|thank you)/.test(cleaned) && !cleaned.includes('?')) {
    return false;
  }
  const hasQuestionMark = cleaned.includes('?');
  const hasPromptVerb =
    /\b(how would you|can you|could you|walk me through|tell me about|why would|what is|what are|design a|implement|sketch|explain|difference between|write a|solve|debug|compare|what trade-offs|how do you)\b/i.test(
      cleaned
    );
  return hasQuestionMark || hasPromptVerb;
}

export function resolveEffectiveProvider(
  providers: ProviderSettings,
  serverCaps?: ServerCapabilities | null
): { id: ProviderId; label: string; model: string; usingServerKey: boolean; hasKey: boolean } {
  const active = providers.activeProvider;
  const serverMap = serverCaps?.serverProviders ?? {};

  const build = (id: ProviderId, usingServerKey = false) => {
    switch (id) {
      case 'gemini':
        return { id, label: 'Gemini', model: providers.geminiModel || 'gemini-2.5-flash', usingServerKey, hasKey: Boolean(providers.geminiKey.trim() || serverMap.gemini) };
      case 'openai':
        return { id, label: 'OpenAI', model: providers.openaiModel || 'gpt-4o-mini', usingServerKey, hasKey: Boolean(providers.openaiKey.trim() || serverMap.openai) };
      case 'anthropic':
        return { id, label: 'Anthropic', model: providers.anthropicModel || 'claude-3-5-sonnet-latest', usingServerKey, hasKey: Boolean(providers.anthropicKey.trim() || serverMap.anthropic) };
      case 'groq':
        return { id, label: 'Groq', model: providers.groqModel || 'llama-3.3-70b-versatile', usingServerKey, hasKey: Boolean(providers.groqKey.trim() || serverMap.groq) };
      case 'ollama':
        return { id, label: 'Ollama', model: providers.ollamaModel || 'llama3.2', usingServerKey: false, hasKey: Boolean(providers.ollamaUrl.trim()) };
      case 'custom':
        return { id, label: 'Custom API', model: providers.customModel || 'gpt-4o-mini', usingServerKey: false, hasKey: Boolean(providers.customUrl.trim()) };
      default:
        return { id: 'simulation' as ProviderId, label: 'Preview', model: 'preview-mode', usingServerKey: false, hasKey: false };
    }
  };

  if (active !== 'simulation') {
    const chosen = build(active, !getClientKey(providers, active) && Boolean(serverMap[active]));
    if (chosen.hasKey) return chosen;
  }

  if (serverCaps?.defaultProvider) {
    return build(serverCaps.defaultProvider, true);
  }

  return build('simulation', false);
}

function getClientKey(providers: ProviderSettings, id: ProviderId): string {
  switch (id) {
    case 'gemini': return providers.geminiKey.trim();
    case 'openai': return providers.openaiKey.trim();
    case 'anthropic': return providers.anthropicKey.trim();
    case 'groq': return providers.groqKey.trim();
    case 'custom': return providers.customKey.trim();
    default: return '';
  }
}

function getModelName(providers: ProviderSettings, id: ProviderId): string {
  switch (id) {
    case 'gemini': return providers.geminiModel || 'gemini-2.5-flash';
    case 'openai': return providers.openaiModel || 'gpt-4o-mini';
    case 'anthropic': return providers.anthropicModel || 'claude-3-5-sonnet-latest';
    case 'groq': return providers.groqModel || 'llama-3.3-70b-versatile';
    case 'ollama': return providers.ollamaModel || 'llama3.2';
    default: return providers.customModel || 'gpt-4o-mini';
  }
}

function buildSystemPrompt(opts: GenerateOptions, ragContext: string): string {
  const lengthRule =
    opts.answerLength === 'shorter'
      ? 'Keep the answer under 60 words. Ultra-crisp bullets only.'
      : opts.answerLength === 'longer'
        ? 'Provide a thorough, detailed answer with concrete examples, trade-offs, and edge cases.'
        : 'Lead with a concise, directly speakable answer (2-3 short sentences, 60-110 words). Only expand or add diagrams when explicitly asked.';

  const recentTranscript = opts.transcript
    .slice(-10)
    .map((t) => `[${t.speaker}]: ${t.text}`)
    .join('\n');

  return [
    opts.mode.systemPrompt,
    'Only include a ```mermaid block when the user explicitly asks for a diagram, sketch, or flow. When emitting Mermaid, use simple flowchart LR/TD or sequenceDiagram syntax, quote labels containing punctuation or parentheses, and avoid HTML tags like <br/> or `&` edge shorthand.',
    `Response language: ${opts.language}.`,
    lengthRule,
    opts.profile.companyName ? `Target company: ${opts.profile.companyName}.` : '',
    opts.profile.resumeText ? `Candidate Resume Summary:\n${opts.profile.resumeText.slice(0, 1400)}` : '',
    opts.profile.customNotes ? `Custom Context Notes:\n${opts.profile.customNotes.slice(0, 800)}` : '',
    ragContext ? `Matched Local Notes (cite titles when helpful):\n${ragContext}` : '',
    recentTranscript ? `Live Transcript Window:\n${recentTranscript}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');
}

function pickSourceBadge(opts: GenerateOptions, ragHitsCount: number): SourceBadge {
  if (opts.imageDataUrl) return 'Screen';
  const q = opts.prompt.toLowerCase();
  if (/resume|experience|project|tell me about a time|background|incident/.test(q) && opts.profile.resumeText.trim()) {
    return 'Resume';
  }
  if (/jd|requirement|role|fit|company/.test(q)) return 'JD Match';
  if (ragHitsCount > 0) return 'Knowledge';
  if (opts.transcript.length > 0) return 'Transcript';
  return 'General';
}

interface StreamResult {
  text: string;
  provider: string;
  model: string;
  ttftMs?: number;
  totalMs: number;
  tokens?: number;
  streamed: boolean;
}

/**
 * Calls live providers with true SSE / NDJSON token streaming whenever supported,
 * reporting genuinely measured TTFT (only when streamed) or totalMs (non-streamed).
 */
async function callLiveProvider(
  providerId: ProviderId,
  providers: ProviderSettings,
  systemPrompt: string,
  prompt: string,
  imageDataUrl: string | null | undefined,
  serverCaps: ServerCapabilities | null | undefined,
  onToken?: (fullText: string) => void,
  preferStream = true
): Promise<StreamResult> {
  const apiKey = getClientKey(providers, providerId);
  const model = getModelName(providers, providerId);
  const t0 = performance.now();

  // Ollama supports true local NDJSON streaming at localhost:11434
  if (providerId === 'ollama') {
    const base = (providers.ollamaUrl || 'http://localhost:11434').replace(/\/$/, '');
    const res = await fetch(`${base}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        stream: preferStream && Boolean(onToken),
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt },
        ],
      }),
    });
    if (!res.ok) throw new Error(`Ollama HTTP ${res.status}. Ensure Ollama is running with OLLAMA_ORIGINS allowed.`);

    if (preferStream && onToken && res.body) {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = '';
      let full = '';
      let ttftMs: number | undefined;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split('\n');
        buf = lines.pop() ?? '';
        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const parsed = JSON.parse(line) as { message?: { content?: string } };
            const delta = parsed?.message?.content ?? '';
            if (delta) {
              if (ttftMs === undefined) ttftMs = Math.round(performance.now() - t0);
              full += delta;
              onToken(full);
            }
          } catch {
            // skip partial line
          }
        }
      }
      if (!full.trim()) throw new Error('Ollama returned an empty response.');
      return { text: full, provider: 'Ollama', model, ttftMs, totalMs: Math.round(performance.now() - t0), streamed: true };
    }

    const data = await res.json();
    const text: string = data?.message?.content?.trim() || '';
    if (!text) throw new Error('Ollama returned an empty response.');
    onToken?.(text);
    return { text, provider: 'Ollama', model, totalMs: Math.round(performance.now() - t0), streamed: false };
  }

  // Prefer hardened Vercel /api/chat proxy with true SSE streaming
  if (serverCaps?.proxyAvailable) {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: providerId,
        apiKey: apiKey || undefined,
        model,
        endpoint: providerId === 'custom' ? providers.customUrl.trim() : undefined,
        systemPrompt,
        prompt,
        imageDataUrl: imageDataUrl || null,
        stream: preferStream && Boolean(onToken),
      }),
    });

    const contentType = res.headers.get('content-type') || '';
    if (!res.ok) {
      const errData = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(errData?.error || `Server proxy returned HTTP ${res.status}.`);
    }

    if (preferStream && onToken && contentType.includes('text/event-stream') && res.body) {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = '';
      let full = '';
      let ttftMs: number | undefined;
      let meta: { provider?: string; model?: string; ttftMs?: number; totalMs?: number; estTokens?: number } = {};

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split(/\r?\n/);
        buf = lines.pop() ?? '';
        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) continue;
          try {
            const payload = JSON.parse(line.slice(5).trim()) as {
              delta?: string;
              done?: boolean;
              error?: string;
              provider?: string;
              model?: string;
              ttftMs?: number;
              totalMs?: number;
              estTokens?: number;
            };
            if (payload.error) throw new Error(payload.error);
            if (payload.delta) {
              if (ttftMs === undefined) ttftMs = Math.round(performance.now() - t0);
              full += payload.delta;
              onToken(full);
            }
            if (payload.done) {
              meta = payload;
            }
          } catch (e) {
            if (e instanceof Error && e.message && !e.message.includes('JSON')) throw e;
          }
        }
      }

      if (!full.trim()) throw new Error('Provider returned an empty stream.');
      return {
        text: full,
        provider: meta.provider || providerId,
        model: meta.model || model,
        ttftMs: ttftMs ?? meta.ttftMs,
        totalMs: Math.round(performance.now() - t0),
        tokens: meta.estTokens,
        streamed: true,
      };
    }

    const data = (await res.json()) as {
      text?: string;
      provider?: string;
      model?: string;
      totalMs?: number;
      tokens?: number;
      error?: string;
    };
    if (!data?.text) throw new Error(data?.error || 'Provider returned an empty response.');
    onToken?.(data.text);
    return {
      text: data.text,
      provider: data.provider || providerId,
      model: data.model || model,
      totalMs: Math.round(performance.now() - t0),
      tokens: data.tokens,
      streamed: false,
    };
  }

  // Direct browser fallback for local `npm run dev` without Vercel functions
  if (providerId === 'gemini') {
    if (!apiKey) throw new Error('Missing Gemini API key.');
    const parts: Array<Record<string, unknown>> = [{ text: prompt }];
    if (imageDataUrl?.startsWith('data:image/')) {
      const m = imageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (m) parts.push({ inlineData: { mimeType: m[1], data: m[2] } });
    }
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts }],
        }),
      }
    );
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || `Gemini HTTP ${res.status}`);
    const text: string = data?.candidates?.[0]?.content?.parts?.map((pt: { text?: string }) => pt.text ?? '').join('').trim() || '';
    if (!text) throw new Error('Gemini returned empty response.');
    onToken?.(text);
    return { text, provider: 'Gemini', model, totalMs: Math.round(performance.now() - t0), streamed: false };
  }

  if (providerId === 'openai' || providerId === 'groq' || providerId === 'custom') {
    const endpoint =
      providerId === 'groq'
        ? 'https://api.groq.com/openai/v1/chat/completions'
        : providerId === 'custom'
          ? providers.customUrl.trim()
          : 'https://api.openai.com/v1/chat/completions';
    if (!endpoint) throw new Error('Custom endpoint URL is required.');
    if (!apiKey && providerId !== 'custom') throw new Error(`Missing ${providerId.toUpperCase()} API key.`);
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt },
        ],
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || `${providerId.toUpperCase()} HTTP ${res.status}`);
    const text: string = data?.choices?.[0]?.message?.content?.trim() || '';
    if (!text) throw new Error(`${providerId.toUpperCase()} returned empty response.`);
    onToken?.(text);
    return {
      text,
      provider: providerId === 'groq' ? 'Groq' : providerId === 'openai' ? 'OpenAI' : 'Custom API',
      model,
      totalMs: Math.round(performance.now() - t0),
      streamed: false,
    };
  }

  throw new Error('Anthropic Claude requires the Vercel /api/chat proxy (deploy to Vercel or run `vercel dev`).');
}

export async function testProviderConnection(
  providerId: ProviderId,
  providers: ProviderSettings,
  serverCaps?: ServerCapabilities | null
): Promise<ConnectionTestResult> {
  if (providerId === 'simulation') {
    return { ok: true, latencyMs: 0, message: 'Preview Mode runs locally with sample responses — no live API call made.' };
  }
  const t0 = performance.now();
  try {
    const res = await callLiveProvider(
      providerId,
      providers,
      'You are a connectivity check. Reply concisely with "OK".',
      'Ping. Reply with OK.',
      null,
      serverCaps,
      undefined,
      false
    );
    const ms = Math.round(performance.now() - t0);
    return {
      ok: true,
      latencyMs: ms,
      message: `Connected to ${res.provider} (${res.model}) — round-trip ${ms}ms. Reply: "${res.text.slice(0, 40)}"`,
    };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Math.round(performance.now() - t0),
      message: err instanceof Error ? err.message : 'Connection failed.',
    };
  }
}

function generatePreviewFallback(opts: GenerateOptions, ragContext: string): string {
  const q = `${opts.prompt} ${opts.transcript.slice(-2).map((t) => t.text).join(' ')}`.toLowerCase();

  if (/diagram|draw|sketch|visual|architecture|chart|flow/.test(q) || (opts.mode.id === 'system-design' && /copilot|latency|notification|pipeline/.test(q))) {
    return `> **Simulated Preview** — Connect a live AI key in **Settings → AI Providers** for live answers.\n\n\`\`\`mermaid\nflowchart LR\n  A["Mic STT and Tab Levels"] --> B["Keyword Search"]\n  B --> C["SSE Proxy /api/chat"]\n  C --> D["Cloud LLM Provider"]\n  B --> E["Ollama Local"]\n  D --> F["Streaming Copilot UI"]\n  E --> F\n\`\`\`\n\n- **Preview fixture:** Static sample diagram, not generated by a live model.`;
  }

  if (/interval|meeting room|sweep|overlap/.test(q)) {
    return `> **Simulated Preview** — Static sample solution (connect an AI key for live reasoning).\n\n\`\`\`ts\nfunction minMeetingRooms(intervals: [number, number][]): number {\n  const starts = intervals.map(([s]) => s).sort((a, b) => a - b);\n  const ends = intervals.map(([, e]) => e).sort((a, b) => a - b);\n  let rooms = 0, max = 0, e = 0;\n  for (let s = 0; s < starts.length; s++) {\n    if (starts[s] < ends[e]) max = Math.max(max, ++rooms);\n    else e++;\n  }\n  return max;\n}\n\`\`\`\n\n- **Time:** \`O(n log n)\` · **Space:** \`O(n)\``;
  }

  if (/recap|summary|what did i miss|tldr/.test(q) && opts.transcript.length > 0) {
    return `> **Simulated Preview Recap** (last ${Math.min(4, opts.transcript.length)} turns — connect an AI key for LLM summarization)\n\n${opts.transcript
      .slice(-4)
      .map((t) => `- **${t.speaker}:** ${t.text}`)
      .join('\n')}`;
  }

  return `> **Preview Mode — No Live AI Key Connected**\n> Connect a free **Google Gemini** or **Groq** key (or local **Ollama**) in **Settings → AI Providers** to generate a real answer to **“${opts.prompt.slice(0, 90)}”**.\n\n${
    ragContext ? `**Keyword-matched from your local notes:**\n- ${ragContext.split('\n')[0].slice(0, 220)}…` : '- No live inference request was sent.\n- Once connected, responses stream directly over SSE with real measured latency.'
  }`;
}

export async function generateCopilotAnswer(opts: GenerateOptions): Promise<GenerateResult> {
  const start = performance.now();
  const ragHits = searchLocalRAG(
    `${opts.prompt} ${opts.transcript.slice(-2).map((t) => t.text).join(' ')}`,
    opts.meetings,
    opts.files,
    opts.profile,
    3
  );
  const routingMs = Math.max(0, Math.round(performance.now() - start));
  const ragContext = ragHits.map((h) => `[${h.sourceTitle}]: ${h.snippet}`).join('\n');
  const citations = ragHits.map((h) => ({ title: h.sourceTitle, type: h.sourceType, score: h.score }));
  const source = pickSourceBadge(opts, ragHits.length);
  const resolved = resolveEffectiveProvider(opts.providers, opts.serverCaps);

  if (resolved.id !== 'simulation' && resolved.hasKey) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      const errorMessage = 'You appear to be offline. Check your connection and click Retry.';
      const errorText = `> **Offline:** ${errorMessage}`;
      opts.onToken(errorText);
      return {
        content: errorText,
        source: 'General',
        isLive: false,
        isSimulated: false,
        errorMessage,
        citations: [],
        estimatedTokens: 0,
        latency: { routingMs, totalMs: 0, provider: `${resolved.label} (Offline)`, model: resolved.model, isSimulated: false, streamed: false },
      };
    }

    try {
      const sysPrompt = buildSystemPrompt(opts, ragContext);
      const live = await callLiveProvider(
        resolved.id,
        opts.providers,
        sysPrompt,
        opts.prompt,
        opts.imageDataUrl,
        opts.serverCaps,
        opts.onToken,
        true
      );
      const totalMs = Math.round(performance.now() - start);
      const estTokens = live.tokens ?? Math.max(1, Math.round(live.text.split(/\s+/).length * 1.33));
      const genWindowMs = live.streamed && live.ttftMs !== undefined ? Math.max(120, totalMs - live.ttftMs) : Math.max(1, totalMs);
      return {
        content: live.text,
        source,
        isLive: true,
        isSimulated: false,
        citations,
        estimatedTokens: estTokens,
        latency: {
          routingMs,
          ttftMs: live.streamed ? live.ttftMs : undefined,
          totalMs,
          tokensPerSec: live.streamed ? Math.round((estTokens / genWindowMs) * 1000) : undefined,
          provider: resolved.usingServerKey ? `${live.provider} (Server)` : `${live.provider} (Live)`,
          model: live.model,
          isSimulated: false,
          streamed: live.streamed,
        },
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error';
      const errorText = `> **Live Provider Error (${resolved.label}):** ${message}\n\nVerify your key, endpoint, quota, or model name in **Settings → AI Providers**, then click **Test Connection**.`;
      opts.onToken(errorText);
      const totalMs = Math.round(performance.now() - start);
      return {
        content: errorText,
        source: 'General',
        isLive: false,
        isSimulated: false,
        errorMessage: message,
        citations: [],
        estimatedTokens: 0,
        latency: {
          routingMs,
          totalMs,
          provider: `${resolved.label} (Error)`,
          model: resolved.model,
          isSimulated: false,
          streamed: false,
        },
      };
    }
  }

  // Honest simulated preview — zero fabricated latency or throughput numbers
  const fullText = generatePreviewFallback(opts, ragContext);
  opts.onToken(fullText);

  return {
    content: fullText,
    source,
    isLive: false,
    isSimulated: true,
    citations,
    estimatedTokens: 0,
    latency: {
      routingMs,
      totalMs: 0,
      provider: 'Preview Data',
      model: 'simulated-preview',
      isSimulated: true,
      streamed: false,
    },
  };
}
