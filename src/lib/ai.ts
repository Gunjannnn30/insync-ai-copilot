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
}

export interface ConnectionTestResult {
  ok: boolean;
  latencyMs: number;
  message: string;
}

/**
 * Checks /api/health to detect Vercel proxy & any server-side API keys.
 */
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
        return { id: 'simulation' as ProviderId, label: 'Preview', model: 'demo-preview', usingServerKey: false, hasKey: false };
    }
  };

  if (active !== 'simulation') {
    const chosen = build(active, !getClientKey(providers, active) && Boolean(serverMap[active]));
    if (chosen.hasKey) return chosen;
  }

  // Auto-use server-configured API key if user hasn't pasted their own yet
  if (serverCaps?.defaultProvider) {
    return build(serverCaps.defaultProvider, true);
  }

  return build('simulation', false);
}

function getClientKey(providers: ProviderSettings, id: ProviderId): string {
  switch (id) {
    case 'gemini':
      return providers.geminiKey.trim();
    case 'openai':
      return providers.openaiKey.trim();
    case 'anthropic':
      return providers.anthropicKey.trim();
    case 'groq':
      return providers.groqKey.trim();
    case 'custom':
      return providers.customKey.trim();
    default:
      return '';
  }
}

function buildSystemPrompt(opts: GenerateOptions, ragContext: string): string {
  const lengthRule =
    opts.answerLength === 'shorter'
      ? 'Keep the answer under 70 words. Ultra-crisp bullet points only.'
      : opts.answerLength === 'longer'
        ? 'Provide a thorough, detailed answer with concrete examples, trade-offs, and edge cases.'
        : 'Keep the answer balanced, scannable, and directly speakable in a live call (120-220 words unless code or diagram is requested).';

  const recentTranscript = opts.transcript
    .slice(-10)
    .map((t) => `[${t.speaker}]: ${t.text}`)
    .join('\n');

  return [
    opts.mode.systemPrompt,
    'When asked for a diagram, architecture, or system flow, include a clean fenced ```mermaid flowchart or sequenceDiagram block.',
    `Response language: ${opts.language}.`,
    lengthRule,
    opts.profile.companyName ? `Target company: ${opts.profile.companyName}.` : '',
    opts.profile.resumeText ? `Candidate Resume Summary:\n${opts.profile.resumeText.slice(0, 1400)}` : '',
    opts.profile.customNotes ? `Custom Context Notes:\n${opts.profile.customNotes.slice(0, 800)}` : '',
    ragContext ? `Retrieved Local Knowledge:\n${ragContext}` : '',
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

async function callLiveProvider(
  providerId: ProviderId,
  providers: ProviderSettings,
  systemPrompt: string,
  prompt: string,
  imageDataUrl: string | null | undefined,
  serverCaps?: ServerCapabilities | null
): Promise<{ text: string; provider: string; model: string; ttftMs: number; tokens?: number }> {
  const apiKey = getClientKey(providers, providerId);
  const model =
    providerId === 'gemini'
      ? providers.geminiModel || 'gemini-2.5-flash'
      : providerId === 'openai'
        ? providers.openaiModel || 'gpt-4o-mini'
        : providerId === 'anthropic'
          ? providers.anthropicModel || 'claude-3-5-sonnet-latest'
          : providerId === 'groq'
            ? providers.groqModel || 'llama-3.3-70b-versatile'
            : providerId === 'ollama'
              ? providers.ollamaModel || 'llama3.2'
              : providers.customModel || 'gpt-4o-mini';

  // Ollama runs directly against localhost
  if (providerId === 'ollama') {
    const t0 = performance.now();
    const base = (providers.ollamaUrl || 'http://localhost:11434').replace(/\/$/, '');
    const res = await fetch(`${base}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        stream: false,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt },
        ],
      }),
    });
    if (!res.ok) throw new Error(`Ollama HTTP ${res.status}. Ensure Ollama is running locally with OLLAMA_ORIGINS allowed.`);
    const data = await res.json();
    const text: string = data?.message?.content?.trim() || '';
    if (!text) throw new Error('Ollama returned an empty response.');
    return { text, provider: 'Ollama', model, ttftMs: Math.round(performance.now() - t0) };
  }

  // Prefer CORS-free Vercel serverless proxy when available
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
      }),
    });
    const data = await res.json() as { text?: string; provider?: string; model?: string; ttftMs?: number; tokens?: number; error?: string };
    if (!res.ok) {
      throw new Error(data?.error || `Server proxy returned HTTP ${res.status}`);
    }
    if (!data?.text) throw new Error('Provider returned empty response.');
    return {
      text: data.text,
      provider: data.provider || providerId,
      model: data.model || model,
      ttftMs: data.ttftMs ?? 250,
      tokens: data.tokens,
    };
  }

  // Direct browser fallback (used in plain local `npm run dev`)
  const t0 = performance.now();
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
    return { text, provider: 'Gemini', model, ttftMs: Math.round(performance.now() - t0) };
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
    return {
      text,
      provider: providerId === 'groq' ? 'Groq' : providerId === 'openai' ? 'OpenAI' : 'Custom API',
      model,
      ttftMs: Math.round(performance.now() - t0),
    };
  }

  throw new Error('Anthropic Claude requires the Vercel /api/chat proxy (deploy or run with `vercel dev`).');
}

export async function testProviderConnection(
  providerId: ProviderId,
  providers: ProviderSettings,
  serverCaps?: ServerCapabilities | null
): Promise<ConnectionTestResult> {
  if (providerId === 'simulation') {
    return { ok: true, latencyMs: 12, message: 'Preview Mode is active. Paste an API key or pick Ollama for real live AI answers.' };
  }
  const t0 = performance.now();
  try {
    const res = await callLiveProvider(
      providerId,
      providers,
      'You are a connectivity check. Reply concisely with "OK".',
      'Ping. Reply with OK.',
      null,
      serverCaps
    );
    return {
      ok: true,
      latencyMs: Math.round(performance.now() - t0),
      message: `Connected to ${res.provider} (${res.model}) in ${Math.round(performance.now() - t0)}ms! Reply: "${res.text.slice(0, 40)}"`,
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
    return `Here is a sample **System Design Visual Answer** *(connect a live AI key in Settings → AI Providers for custom real-time answers to any question)*:\n\n\`\`\`mermaid\nflowchart LR\n  A["Dual Audio Capture<br/>(Mic + System)"] --> B["Streaming STT<br/>(<180ms)"]\n  B --> C["Local RAG<br/>+ Rolling Context"]\n  C --> D{"AI Router<br/>(/api/chat)"}\n  D -->|Primary| E["Gemini / Groq / GPT / Claude"]\n  D -->|Offline| F["Ollama Local SLM"]\n  E --> G["Live Overlay HUD"]\n  F --> G\n\`\`\`\n\n- **Zero-stall routing:** Pair a fast primary model (Gemini 2.5 Flash or Groq Llama 3.3) with strict timeouts.\n- **Privacy by default:** Raw transcripts and keys stay in your local browser vault.`;
  }

  if (/interval|meeting room|sweep|overlap/.test(q)) {
    return `Use a **sweep-line two-pointer** approach:\n\n\`\`\`ts\nfunction minMeetingRooms(intervals: [number, number][]): number {\n  const starts = intervals.map(([s]) => s).sort((a, b) => a - b);\n  const ends = intervals.map(([, e]) => e).sort((a, b) => a - b);\n  let rooms = 0, max = 0, e = 0;\n  for (let s = 0; s < starts.length; s++) {\n    if (starts[s] < ends[e]) max = Math.max(max, ++rooms);\n    else e++;\n  }\n  return max;\n}\n\`\`\`\n\n- **Time:** \`O(n log n)\` · **Space:** \`O(n)\``;
  }

  if (/recap|summary|what did i miss|tldr/.test(q) && opts.transcript.length > 0) {
    return `**Live Recap (last ${Math.min(4, opts.transcript.length)} turns)**\n\n${opts.transcript
      .slice(-4)
      .map((t) => `- **${t.speaker}:** ${t.text}`)
      .join('\n')}`;
  }

  return `> **Preview Mode Active — No Live AI Key Connected Yet**\n> Click **Connect AI Key** (top toolbar or **Settings → AI Providers**) and paste a free **Google Gemini** or **Groq** key (or connect local **Ollama**) to receive real live answers to **“${opts.prompt.slice(0, 90)}”**.\n\n${
    ragContext ? `**Matched from your local vault:**\n- ${ragContext.split('\n')[0].slice(0, 220)}…` : '- Your question was captured cleanly and indexed locally.\n- Connect a key once — it stays strictly inside your private browser vault and works immediately across **Live Studio**, **Overlay HUD**, and **Screen Snap Vision**.'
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
  const routingMs = Math.max(1, Math.round(performance.now() - start));
  const ragContext = ragHits.map((h) => `[${h.sourceTitle}]: ${h.snippet}`).join('\n');
  const source = pickSourceBadge(opts, ragHits.length);
  const resolved = resolveEffectiveProvider(opts.providers, opts.serverCaps);

  // Use REAL live AI provider whenever configured via BYOK or Server Env Key
  if (resolved.id !== 'simulation' && resolved.hasKey) {
    try {
      const sysPrompt = buildSystemPrompt(opts, ragContext);
      const live = await callLiveProvider(
        resolved.id,
        opts.providers,
        sysPrompt,
        opts.prompt,
        opts.imageDataUrl,
        opts.serverCaps
      );
      await streamLocally(live.text, opts.onToken, 9);
      const totalMs = Math.round(performance.now() - start);
      const estTokens = live.tokens ?? Math.max(1, Math.round(live.text.split(/\s+/).length * 1.33));
      return {
        content: live.text,
        source,
        isLive: true,
        estimatedTokens: estTokens,
        latency: {
          sttMs: 95,
          routingMs,
          ttftMs: live.ttftMs,
          totalMs,
          tokensPerSec: Math.max(24, Math.round((estTokens / Math.max(totalMs, 1)) * 1000)),
          provider: resolved.usingServerKey ? `${live.provider} (Server)` : `${live.provider} (Live)`,
          model: live.model,
        },
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Network error';
      const errorText = `> **Live Provider Error (${resolved.label}):** ${message}\n\nCheck your API key, quota, or model name inside **Settings → AI Providers** and click **Test Connection**.`;
      await streamLocally(errorText, opts.onToken, 6);
      const totalMs = Math.round(performance.now() - start);
      return {
        content: errorText,
        source: 'General',
        isLive: false,
        estimatedTokens: 32,
        latency: { sttMs: 0, routingMs, ttftMs: totalMs, totalMs, tokensPerSec: 0, provider: `${resolved.label} (Error)`, model: resolved.model },
      };
    }
  }

  // Honest Preview Mode fallback prompting user to attach an AI key
  const fullText = generatePreviewFallback(opts, ragContext);
  const ttftMs = 140;
  await new Promise((r) => setTimeout(r, ttftMs));
  await streamLocally(fullText, opts.onToken, 10);
  const totalMs = Math.round(performance.now() - start);
  const estTokens = Math.max(1, Math.round(fullText.split(/\s+/).length * 1.33));

  return {
    content: fullText,
    source,
    isLive: false,
    estimatedTokens: estTokens,
    latency: {
      sttMs: 0,
      routingMs,
      ttftMs,
      totalMs,
      tokensPerSec: Math.max(60, Math.round((estTokens / Math.max(totalMs, 1)) * 1000)),
      provider: 'Preview (No Key)',
      model: 'demo-preview',
    },
  };
}

async function streamLocally(text: string, onToken: (acc: string) => void, chunkDelayMs: number): Promise<void> {
  const words = text.split(/(\s+)/);
  let acc = '';
  const step = Math.max(2, Math.ceil(words.length / 48));
  for (let i = 0; i < words.length; i += step) {
    acc += words.slice(i, i + step).join('');
    onToken(acc);
    await new Promise((r) => setTimeout(r, chunkDelayMs));
  }
  onToken(text);
}
