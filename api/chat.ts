interface VercelReq {
  method?: string;
  body?: {
    provider?: string;
    apiKey?: string;
    model?: string;
    endpoint?: string;
    systemPrompt?: string;
    prompt?: string;
    imageDataUrl?: string | null;
    temperature?: number;
  };
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

function parseDataUrl(dataUrl?: string | null): { mimeType: string; base64: string } | null {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return null;
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], base64: match[2] };
}

export default async function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const body = req.body ?? {};
  const provider = String(body.provider || '').toLowerCase();
  const systemPrompt = String(body.systemPrompt || 'You are InSync, a concise real-time AI meeting copilot.');
  const prompt = String(body.prompt || '').trim();
  const image = parseDataUrl(body.imageDataUrl);
  const temperature = typeof body.temperature === 'number' ? body.temperature : 0.35;

  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required.' });
  }

  const t0 = Date.now();

  try {
    // Google Gemini
    if (provider === 'gemini') {
      const apiKey = String(body.apiKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
      if (!apiKey) return res.status(400).json({ error: 'Missing Gemini API key. Add one in Settings → AI Providers.' });
      const model = String(body.model || 'gemini-2.5-flash').trim();

      const parts: Array<Record<string, unknown>> = [{ text: prompt }];
      if (image) {
        parts.push({
          inlineData: {
            mimeType: image.mimeType,
            data: image.base64,
          },
        });
      }

      const upstream = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts }],
            generationConfig: { temperature },
          }),
        }
      );

      const data = await upstream.json() as {
        error?: { message?: string };
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        usageMetadata?: { totalTokenCount?: number };
      };

      if (!upstream.ok) {
        return res.status(upstream.status).json({
          error: data?.error?.message || `Gemini request failed (HTTP ${upstream.status}).`,
        });
      }

      const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('').trim();
      if (!text) return res.status(502).json({ error: 'Gemini returned an empty response.' });

      return res.status(200).json({
        text,
        provider: 'Gemini',
        model,
        ttftMs: Date.now() - t0,
        tokens: data?.usageMetadata?.totalTokenCount ?? undefined,
      });
    }

    // Anthropic Claude
    if (provider === 'anthropic') {
      const apiKey = String(body.apiKey || process.env.ANTHROPIC_API_KEY || '').trim();
      if (!apiKey) return res.status(400).json({ error: 'Missing Anthropic API key. Add one in Settings → AI Providers.' });
      const model = String(body.model || 'claude-3-5-sonnet-latest').trim();

      const content: Array<Record<string, unknown>> = [];
      if (image) {
        content.push({
          type: 'image',
          source: {
            type: 'base64',
            media_type: image.mimeType,
            data: image.base64,
          },
        });
      }
      content.push({ type: 'text', text: prompt });

      const upstream = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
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
        }),
      });

      const data = await upstream.json() as {
        error?: { message?: string };
        content?: Array<{ type?: string; text?: string }>;
        usage?: { input_tokens?: number; output_tokens?: number };
      };

      if (!upstream.ok) {
        return res.status(upstream.status).json({
          error: data?.error?.message || `Anthropic request failed (HTTP ${upstream.status}).`,
        });
      }

      const text = data?.content?.filter((c) => c.type === 'text').map((c) => c.text ?? '').join('').trim();
      if (!text) return res.status(502).json({ error: 'Anthropic returned an empty response.' });

      return res.status(200).json({
        text,
        provider: 'Anthropic',
        model,
        ttftMs: Date.now() - t0,
        tokens: (data?.usage?.input_tokens ?? 0) + (data?.usage?.output_tokens ?? 0) || undefined,
      });
    }

    // OpenAI / Groq / Custom OpenAI-Compatible
    if (provider === 'openai' || provider === 'groq' || provider === 'custom') {
      const apiKey = String(
        body.apiKey ||
          (provider === 'openai' ? process.env.OPENAI_API_KEY : provider === 'groq' ? process.env.GROQ_API_KEY : '') ||
          ''
      ).trim();

      const endpoint =
        provider === 'groq'
          ? 'https://api.groq.com/openai/v1/chat/completions'
          : provider === 'custom'
            ? String(body.endpoint || '').trim()
            : 'https://api.openai.com/v1/chat/completions';

      if (!endpoint) {
        return res.status(400).json({ error: 'Custom endpoint URL is required.' });
      }
      if (!apiKey && provider !== 'custom') {
        return res.status(400).json({ error: `Missing ${provider.toUpperCase()} API key. Add one in Settings → AI Providers.` });
      }

      const model = String(
        body.model ||
          (provider === 'groq' ? 'llama-3.3-70b-versatile' : provider === 'openai' ? 'gpt-4o-mini' : 'gpt-4o-mini')
      ).trim();

      const userContent: string | Array<Record<string, unknown>> = image
        ? [
            { type: 'text', text: prompt },
            { type: 'image_url', image_url: { url: body.imageDataUrl } },
          ]
        : prompt;

      const upstream = await fetch(endpoint, {
        method: 'POST',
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
        }),
      });

      const data = await upstream.json() as {
        error?: { message?: string };
        choices?: Array<{ message?: { content?: string } }>;
        usage?: { total_tokens?: number };
      };

      if (!upstream.ok) {
        return res.status(upstream.status).json({
          error: data?.error?.message || `${provider.toUpperCase()} request failed (HTTP ${upstream.status}).`,
        });
      }

      const text = data?.choices?.[0]?.message?.content?.trim();
      if (!text) return res.status(502).json({ error: `${provider.toUpperCase()} returned an empty response.` });

      return res.status(200).json({
        text,
        provider: provider === 'groq' ? 'Groq' : provider === 'openai' ? 'OpenAI' : 'Custom API',
        model,
        ttftMs: Date.now() - t0,
        tokens: data?.usage?.total_tokens ?? undefined,
      });
    }

    return res.status(400).json({ error: `Unsupported provider "${provider}".` });
  } catch (err) {
    return res.status(502).json({
      error: err instanceof Error ? err.message : 'Upstream provider request failed.',
    });
  }
}
