import type {
  AnswerLength,
  LatencyTrace,
  MeetingRecord,
  PersonaMode,
  ProfileIntel,
  ProviderSettings,
  ReferenceFile,
  SourceBadge,
  TranscriptEntry,
} from '../types';
import { searchLocalRAG } from './rag';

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
  screenshotAttached?: boolean;
  onToken: (fullText: string) => void;
}

export interface GenerateResult {
  content: string;
  source: SourceBadge;
  latency: LatencyTrace;
  estimatedTokens: number;
}

/**
 * Smart client-side question decider for Hands-Free Auto Answer.
 * Ignores bare transitions, short acknowledgements, or filler remarks.
 */
export function isQuestionForUser(text: string): boolean {
  const cleaned = text.trim().toLowerCase();
  if (cleaned.split(/\s+/).length < 5) return false;
  if (/^(yeah|okay|ok|makes sense|got it|cool|right|sounds good|thanks|thank you)/.test(cleaned) && !cleaned.includes('?')) {
    return false;
  }
  const hasQuestionMark = cleaned.includes('?');
  const hasPromptVerb =
    /\b(how would you|can you|could you|walk me through|tell me about|why would|what is|what are|design a|implement|sketch|explain|what trade-offs|how do you)\b/i.test(
      cleaned
    );
  return hasQuestionMark || hasPromptVerb;
}

function getProviderMeta(providers: ProviderSettings): { label: string; model: string } {
  switch (providers.activeProvider) {
    case 'gemini':
      return { label: 'Gemini', model: providers.geminiModel || 'gemini-2.5-flash' };
    case 'openai':
      return { label: 'OpenAI', model: providers.openaiModel || 'gpt-4o-mini' };
    case 'anthropic':
      return { label: 'Anthropic', model: providers.anthropicModel || 'claude-3-5-sonnet-latest' };
    case 'groq':
      return { label: 'Groq', model: providers.groqModel || 'llama-3.3-70b-versatile' };
    case 'ollama':
      return { label: 'Ollama', model: providers.ollamaModel || 'llama3.2' };
    case 'custom':
      return { label: 'Custom API', model: providers.customModel || 'custom-model' };
    default:
      return { label: 'InSync Engine', model: 'insync-preview-local' };
  }
}

function buildSystemPrompt(opts: GenerateOptions, ragContext: string): string {
  const lengthRule =
    opts.answerLength === 'shorter'
      ? 'Keep the entire answer under 65 words. Ultra-crisp bullet points only.'
      : opts.answerLength === 'longer'
        ? 'Provide a thorough, detailed explanation with concrete examples, trade-offs, and edge cases.'
        : 'Keep the answer balanced, scannable, and directly speakable in a live call (120-200 words unless code/diagram is requested).';

  const recentTranscript = opts.transcript
    .slice(-10)
    .map((t) => `[${t.speaker}]: ${t.text}`)
    .join('\n');

  return [
    opts.mode.systemPrompt,
    `Response language: ${opts.language}.`,
    lengthRule,
    opts.profile.companyName ? `Target company: ${opts.profile.companyName}.` : '',
    opts.profile.resumeText ? `Candidate Resume Summary:\n${opts.profile.resumeText.slice(0, 1200)}` : '',
    opts.profile.customNotes ? `Custom Context Notes:\n${opts.profile.customNotes.slice(0, 800)}` : '',
    ragContext ? `Retrieved Local Knowledge:\n${ragContext}` : '',
    recentTranscript ? `Live Transcript Window:\n${recentTranscript}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');
}

function pickSourceBadge(opts: GenerateOptions, ragHitsCount: number): SourceBadge {
  if (opts.screenshotAttached) return 'Screen';
  const q = opts.prompt.toLowerCase();
  if (/resume|experience|project|tell me about a time|background|incident/.test(q) && opts.profile.resumeText.trim()) {
    return 'Resume';
  }
  if (/jd|requirement|role|fit|company/.test(q)) return 'JD Match';
  if (ragHitsCount > 0) return 'Knowledge';
  if (opts.transcript.length > 0) return 'Transcript';
  return 'General';
}

function generateSmartSimulatedResponse(opts: GenerateOptions, ragContext: string): string {
  const q = `${opts.prompt} ${opts.transcript.slice(-2).map((t) => t.text).join(' ')}`.toLowerCase();

  // Visual / Mermaid diagram request
  if (/diagram|draw|sketch|visual|architecture|chart|flow/.test(q) || opts.mode.id === 'system-design' && /copilot|latency|stalling|fallback|rag|pipeline/.test(q)) {
    return `Here is a clean architecture you can walk through right away:\n\n\`\`\`mermaid\nflowchart LR\n  A["Dual Audio Capture<br/>(Mic + System)"] --> B["VAD + Streaming STT<br/>(<180ms)"]\n  B --> C["Rolling Context<br/>+ Local RAG"]\n  C --> D{"Provider Router<br/>+ Fallback"}\n  D -->|Primary| E["Gemini / GPT / Claude"]\n  D -->|Offline| F["Ollama Local SLM"]\n  D -->|Timeout| G["Groq Fast Fallback"]\n  E --> H["Streaming Overlay HUD"]\n  F --> H\n  G --> H\n\`\`\`\n\n- **Zero-stall routing:** Set an aggressive TTFT timeout (e.g., 1.8s) and hedge/failover to Groq or local Ollama if the primary provider slows down.\n- **Backpressure & Isolation:** Keep audio chunking outside the UI thread so frame rates stay locked at 60fps while tokens stream.\n- **Privacy by default:** Only the minimal rolling prompt window leaves the device; raw transcripts stay indexed locally.`;
  }

  // Coding / algorithm / screenshot coding request
  if (opts.screenshotAttached || /code|algorithm|interval|meeting room|lru|rate limit|complexity|heap|leetcode|hackerrank|sweep/.test(q)) {
    if (/interval|room|overlap|sweep/.test(q)) {
      return `Use a **sweep-line two-pointer** approach — it is cleaner to explain live than a min-heap and avoids heap overhead.\n\n\`\`\`ts\nfunction minMeetingRooms(intervals: [number, number][]): number {\n  if (!intervals.length) return 0;\n  const starts = intervals.map(([s]) => s).sort((a, b) => a - b);\n  const ends = intervals.map(([, e]) => e).sort((a, b) => a - b);\n\n  let rooms = 0, maxRooms = 0, ePtr = 0;\n  for (let sPtr = 0; sPtr < starts.length; sPtr++) {\n    if (starts[sPtr] < ends[ePtr]) {\n      rooms++;\n      maxRooms = Math.max(maxRooms, rooms);\n    } else {\n      ePtr++; // Reuse freed room when end <= next start\n    }\n  }\n  return maxRooms;\n}\n\`\`\`\n\n- **Time Complexity:** \`O(n log n)\` for sorting both arrays; \`O(n)\` linear sweep.\n- **Space Complexity:** \`O(n)\` for the \`starts\` and \`ends\` arrays.\n- **Tie-breaker edge case:** Using strict \`<\` (\`starts[sPtr] < ends[ePtr]\`) correctly frees a room when a meeting ends at the exact moment another begins.`;
    }
    return `Start by stating the core invariant out loud before typing:\n\n\`\`\`ts\n// Atomic Sliding-Window Token Bucket (simplified)\nexport class TokenBucket {\n  private tokens: number;\n  private lastRefill = Date.now();\n  constructor(private readonly capacity: number, private readonly refillPerSec: number) {\n    this.tokens = capacity;\n  }\n  allow(cost = 1): boolean {\n    const now = Date.now();\n    const elapsed = (now - this.lastRefill) / 1000;\n    this.tokens = Math.min(this.capacity, this.tokens + elapsed * this.refillPerSec);\n    this.lastRefill = now;\n    if (this.tokens >= cost) {\n      this.tokens -= cost;\n      return true;\n    }\n    return false;\n  }\n}\n\`\`\`\n\n- **Complexity:** \`O(1)\` time and \`O(1)\` space per tenant key.\n- **Distributed note:** Wrap the check-and-decrement inside a **Redis Lua script** so concurrent gateway pods stay race-free.\n- **Edge case:** Guard against clock skew by using monotonic time or Redis server \`TIME\`.`;
  }

  // Recap request
  if (/recap|summary|what did i miss|tldr/.test(q)) {
    const recent = opts.transcript.slice(-4);
    if (recent.length > 0) {
      return `**Live Recap (last ${recent.length} turns)**\n\n${recent
        .map((t) => `- **${t.speaker}:** ${t.text.length > 110 ? `${t.text.slice(0, 108)}…` : t.text}`)
        .join('\n')}\n\n- **Suggested pivot:** Confirm alignment on constraints and propose concrete next steps before moving on.`;
    }
    return `**Session Recap**\n\n- No transcript lines captured yet — start the **Live Simulator** or turn on **Browser Mic STT** to populate real-time context.\n- Once speech arrives, InSync builds rolling summaries and extracts owner-assigned action items automatically.`;
  }

  // Follow-up questions request
  if (/follow-up|follow up|question.*ask/.test(q)) {
    return `Here are **3 high-signal follow-up questions** you can ask right now:\n\n1. **Trade-off depth:** *"At your current scale, where do you hit the ceiling first—ingestion fan-out, downstream vendor quotas, or p99 tail latency?"*\n2. **Reliability:** *"How do you currently test failure isolation when a third-party dependency degrades during peak traffic?"*\n3. **Product impact:** *"If this milestone lands in Q1, what is the single metric that tells the team it succeeded?"*`;
  }

  // Sales / objection handling
  if (opts.mode.id === 'sales' || /bot-free|bot|pricing|cost|predictability|switch/.test(q)) {
    return `Lead with **trust, zero-friction adoption, and cost control**:\n\n- **Why bot-free matters:** *"No awkward recording bot joins your customer's Zoom or Meet call, so external champions speak candidly without compliance friction."*\n- **Local-first security:** *"Raw notes and searchable RAG memory stay in local storage—and with BYOK or Ollama, zero vendor data retention occurs."*\n- **Cost predictability:** *"Teams either bring a flat-capped API key or run local models for \$0/seat, avoiding \$50–\$70/mo per-user SaaS lock-in."*`;
  }

  // Behavioral / incident / STAR
  if (opts.mode.id === 'behavioral' || /incident|pressure|production|trade-off|time you|tell me about/.test(q)) {
    return `Anchor to your **real metrics** using crisp STAR framing:\n\n- **Situation:** During peak checkout traffic, p99 latency spiked to \`2.8s\` because naive retries caused a cascading storm against the inventory service.\n- **Task:** Stabilize conversion immediately while ensuring we prevented repeat outages.\n- **Action:** Shipped exponential backoff with full jitter and a 40% error-rate circuit breaker in under 40 minutes, then followed up with a Redis-backed token bucket rate limiter and read-replica failover.\n- **Result:** Cut p99 latency from \`2.8s → 145ms\` and protected **~\$180k** in revenue, turning the playbook into our org standard.`;
  }

  // Grounded RAG / generic smart answer
  const ragLine = ragContext
    ? `\n\n> **Matched from local knowledge:** ${ragContext.split('\n')[0].slice(0, 170)}…`
    : '';

  if (opts.answerLength === 'shorter') {
    return `Lead directly with the core trade-off, quantify the constraint upfront, and close with how you validate it in production.${ragLine}`;
  }

  return `Here is a concise, speakable answer tailored to **${opts.mode.name}**:\n\n- **Direct lead:** Frame the problem around latency, reliability, and clear ownership before diving into implementation details.\n- **Grounded proof:** Tie your explanation back to concrete constraints from the live conversation (${opts.transcript.length ? `${opts.transcript.length} transcript turns indexed` : 'ready for live speech'}) and your resume highlights.\n- **Strong close:** Mention one failure mode you'd monitor (e.g., p99 tail latency or rate-limit bursts) and offer to sketch the trade-off.${ragLine}`;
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
  const routingMs = Math.round(performance.now() - start) + (opts.providers.activeProvider === 'simulation' ? 18 : 12);
  const ragContext = ragHits.map((h) => `[${h.sourceTitle}]: ${h.snippet}`).join('\n');
  const source = pickSourceBadge(opts, ragHits.length);
  const meta = getProviderMeta(opts.providers);

  // Try real provider when configured
  const p = opts.providers;
  try {
    if (p.activeProvider === 'gemini' && p.geminiKey.trim()) {
      const sysPrompt = buildSystemPrompt(opts, ragContext);
      const t0 = performance.now();
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(meta.model)}:generateContent?key=${encodeURIComponent(p.geminiKey.trim())}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: sysPrompt }] },
            contents: [{ role: 'user', parts: [{ text: opts.prompt }] }],
          }),
        }
      );
      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
      const data = await res.json();
      const text: string =
        data?.candidates?.[0]?.content?.parts?.map((pt: { text?: string }) => pt.text ?? '').join('') ||
        'No response text returned from Gemini.';
      const ttftMs = Math.round(performance.now() - t0);
      await streamLocally(text, opts.onToken, 12);
      const totalMs = Math.round(performance.now() - start);
      const estTokens = Math.max(1, Math.round(text.split(/\s+/).length * 1.33));
      return {
        content: text,
        source,
        estimatedTokens: estTokens,
        latency: { sttMs: 115, routingMs, ttftMs, totalMs, tokensPerSec: Math.round((estTokens / Math.max(totalMs, 1)) * 1000), provider: meta.label, model: meta.model },
      };
    }

    if (
      (p.activeProvider === 'openai' && p.openaiKey.trim()) ||
      (p.activeProvider === 'groq' && p.groqKey.trim()) ||
      (p.activeProvider === 'custom' && p.customUrl.trim())
    ) {
      const endpoint =
        p.activeProvider === 'groq'
          ? 'https://api.groq.com/openai/v1/chat/completions'
          : p.activeProvider === 'custom'
            ? p.customUrl.trim()
            : 'https://api.openai.com/v1/chat/completions';
      const key =
        p.activeProvider === 'groq' ? p.groqKey.trim() : p.activeProvider === 'custom' ? p.customKey.trim() : p.openaiKey.trim();

      const t0 = performance.now();
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(key ? { Authorization: `Bearer ${key}` } : {}),
        },
        body: JSON.stringify({
          model: meta.model,
          messages: [
            { role: 'system', content: buildSystemPrompt(opts, ragContext) },
            { role: 'user', content: opts.prompt },
          ],
          temperature: 0.4,
        }),
      });
      if (!res.ok) throw new Error(`${meta.label} HTTP ${res.status}`);
      const data = await res.json();
      const text: string = data?.choices?.[0]?.message?.content || 'No content returned.';
      const ttftMs = Math.round(performance.now() - t0);
      await streamLocally(text, opts.onToken, 10);
      const totalMs = Math.round(performance.now() - start);
      const estTokens = Math.max(1, Math.round(text.split(/\s+/).length * 1.33));
      return {
        content: text,
        source,
        estimatedTokens: estTokens,
        latency: { sttMs: 110, routingMs, ttftMs, totalMs, tokensPerSec: Math.round((estTokens / Math.max(totalMs, 1)) * 1000), provider: meta.label, model: meta.model },
      };
    }

    if (p.activeProvider === 'ollama') {
      const t0 = performance.now();
      const base = (p.ollamaUrl || 'http://localhost:11434').replace(/\/$/, '');
      const res = await fetch(`${base}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: meta.model,
          stream: false,
          messages: [
            { role: 'system', content: buildSystemPrompt(opts, ragContext) },
            { role: 'user', content: opts.prompt },
          ],
        }),
      });
      if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
      const data = await res.json();
      const text: string = data?.message?.content || 'No response from Ollama.';
      const ttftMs = Math.round(performance.now() - t0);
      await streamLocally(text, opts.onToken, 10);
      const totalMs = Math.round(performance.now() - start);
      const estTokens = Math.max(1, Math.round(text.split(/\s+/).length * 1.33));
      return {
        content: text,
        source,
        estimatedTokens: estTokens,
        latency: { sttMs: 95, routingMs, ttftMs, totalMs, tokensPerSec: Math.round((estTokens / Math.max(totalMs, 1)) * 1000), provider: meta.label, model: meta.model },
      };
    }
  } catch (err) {
    // Graceful automatic fallback to InSync Preview Engine with transparent notice
    const fallbackNote = `> *Fallback activated:* Could not reach **${meta.label}** (${err instanceof Error ? err.message : 'CORS or missing key'}). Showing an instant local response so your flow never stalls.\n\n`;
    const body = fallbackNote + generateSmartSimulatedResponse(opts, ragContext);
    const ttftMs = 240;
    await streamLocally(body, opts.onToken, 10);
    const totalMs = Math.round(performance.now() - start);
    const estTokens = Math.max(1, Math.round(body.split(/\s+/).length * 1.33));
    return {
      content: body,
      source,
      estimatedTokens: estTokens,
      latency: { sttMs: 132, routingMs, ttftMs, totalMs, tokensPerSec: Math.round((estTokens / Math.max(totalMs, 1)) * 1000), provider: `${meta.label} → Fallback`, model: 'insync-fallback' },
    };
  }

  // Default Simulation / Zero-Key Preview Engine
  const fullText = generateSmartSimulatedResponse(opts, ragContext);
  const ttftMs = 195 + Math.floor(Math.random() * 140);
  await new Promise((r) => setTimeout(r, ttftMs));
  await streamLocally(fullText, opts.onToken, 14);
  const totalMs = Math.round(performance.now() - start);
  const estTokens = Math.max(1, Math.round(fullText.split(/\s+/).length * 1.33));

  return {
    content: fullText,
    source,
    estimatedTokens: estTokens,
    latency: {
      sttMs: 120 + Math.floor(Math.random() * 45),
      routingMs,
      ttftMs,
      totalMs,
      tokensPerSec: Math.max(68, Math.round((estTokens / Math.max(totalMs - ttftMs, 120)) * 1000)),
      provider: meta.label,
      model: meta.model,
    },
  };
}

async function streamLocally(text: string, onToken: (acc: string) => void, chunkDelayMs: number): Promise<void> {
  const words = text.split(/(\s+)/);
  let acc = '';
  const step = Math.max(2, Math.ceil(words.length / 45));
  for (let i = 0; i < words.length; i += step) {
    acc += words.slice(i, i + step).join('');
    onToken(acc);
    await new Promise((r) => setTimeout(r, chunkDelayMs));
  }
  onToken(text);
}
