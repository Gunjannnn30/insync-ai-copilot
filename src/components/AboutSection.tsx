import {
  CheckCircle2,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  Github,
  Globe,
  Layers,
  Lock,
  Monitor,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  TestTube2,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

const SKILL_CATEGORIES = [
  {
    title: 'Frontend & Design Systems',
    icon: Layers,
    color: '#38BDF8',
    skills: [
      { name: 'React 19, Hooks & State Architecture', level: 96, tag: 'Expert' },
      { name: 'TypeScript 5.8 (Strict Mode)', level: 95, tag: 'Expert' },
      { name: 'Tailwind CSS v4 & Design Tokens', level: 95, tag: 'Expert' },
      { name: 'Responsive UI/UX & Accessibility', level: 93, tag: 'Expert' },
      { name: 'Component Design & Visual Hierarchy', level: 94, tag: 'Expert' },
    ],
  },
  {
    title: 'AI, Streaming & Retrieval',
    icon: Sparkles,
    color: '#A78BFA',
    skills: [
      { name: 'True SSE & Ollama NDJSON Streaming', level: 94, tag: 'Expert' },
      { name: 'Multi-Provider BYOK Routing', level: 94, tag: 'Expert' },
      { name: 'Keyword Local Search (TF-Cosine)', level: 90, tag: 'Advanced' },
      { name: 'Prompt Engineering & Vision Input', level: 91, tag: 'Advanced' },
      { name: 'Concise Output & LLM Sanitization', level: 92, tag: 'Expert' },
    ],
  },
  {
    title: 'Backend, Serverless & Hardening',
    icon: Server,
    color: '#34D399',
    skills: [
      { name: 'Vercel Serverless API Proxies', level: 92, tag: 'Expert' },
      { name: 'SSRF Guards, MIME & Size Limits', level: 90, tag: 'Advanced' },
      { name: 'Rate Limiting (Upstash + Fallback)', level: 89, tag: 'Advanced' },
      { name: 'AbortController & Offline/Retry UX', level: 93, tag: 'Expert' },
      { name: 'Data Migration & Schema Safety', level: 91, tag: 'Advanced' },
    ],
  },
  {
    title: 'Audio, Media & Cross-Window APIs',
    icon: Cpu,
    color: '#60A5FA',
    skills: [
      { name: 'Web Speech API & Audio Lifecycle', level: 92, tag: 'Expert' },
      { name: 'getUserMedia / getDisplayMedia', level: 91, tag: 'Advanced' },
      { name: 'Document PiP & BroadcastChannel', level: 90, tag: 'Advanced' },
      { name: 'Web Audio Analyser & Mermaid SVG', level: 92, tag: 'Expert' },
      { name: 'Epoch Guards & Async Race Safety', level: 92, tag: 'Expert' },
    ],
  },
  {
    title: 'Security, Auth & Privacy',
    icon: Lock,
    color: '#F3C969',
    skills: [
      { name: 'PBKDF2-HMAC-SHA256 (210k Rounds)', level: 89, tag: 'Advanced' },
      { name: 'Constant-Time Compare & Salting', level: 88, tag: 'Advanced' },
      { name: 'HTML Escaping & XSS Prevention', level: 91, tag: 'Advanced' },
      { name: 'Transparent Privacy Boundaries', level: 94, tag: 'Expert' },
      { name: 'Least-Privilege Electron Sandboxing', level: 88, tag: 'Advanced' },
    ],
  },
  {
    title: 'Desktop, Testing & Shipping',
    icon: Terminal,
    color: '#F472B6',
    skills: [
      { name: 'Electron IPC, Preload & Permissions', level: 88, tag: 'Advanced' },
      { name: 'Node Test Runner (node --test)', level: 89, tag: 'Advanced' },
      { name: 'Vite 6 Bundling & Code Splitting', level: 93, tag: 'Expert' },
      { name: 'Git, Vercel & Technical Writing', level: 95, tag: 'Expert' },
      { name: 'Debugging & Real-World QA Passes', level: 94, tag: 'Expert' },
    ],
  },
];

const CORE_STACK = [
  'React 19',
  'TypeScript 5.8',
  'Tailwind CSS v4',
  'Vite 6',
  'Vercel Serverless',
  'SSE Streaming',
  'Upstash Redis (opt.)',
  'Document PiP',
  'BroadcastChannel',
  'Web Speech API',
  'Web Audio API',
  'Web Crypto PBKDF2',
  'Electron + IPC',
  'Mermaid v11',
  'Ollama Local',
  'node --test',
];

const SHIPPED_HIGHLIGHTS = [
  'Interactive Chromium Document PiP floating overlay window with live BroadcastChannel sync, quick actions, inline Ask, mic/mute/stop controls, and sessionStorage reload reconnect',
  'Separate always-on-top Electron overlay BrowserWindow (Ctrl/Cmd+Shift+O, pin toggle) with contextBridge preload and explicit media / display-capture permission handlers',
  'Centralized useAudioCapture controller: explicit denied/no-device/muted/unsupported states, device switching, monotonic epoch guard, deduplicated STT, zero auto-mic prompt on load, and guaranteed track cleanup',
  'Single managed MediaStream piped into AudioVisualizer (fixed duplicate getUserMedia bug) with clean AudioContext teardown',
  'Hardened /api/chat SSE proxy (SSRF blocklist, HTTPS-only custom URLs, 32k prompt / 3.5MB image limits, optional Upstash Redis rate limiting, client-disconnect abort, 25s timeout)',
  'Single-pass Mermaid sanitizer + suppressErrorRendering fallback (clean code block + Copy on invalid diagrams) with unit tests via node --test',
  'Quiet, focused UI: single primary action per screen, concise collapsible answers with inline Keyword sources, .ics Calendar with real date/time pickers, and grouped Archive export/delete menus',
  'Honest privacy & preview separation: PBKDF2-SHA256 local profiles, unencrypted localStorage disclosure, Remove keys & clear data confirmation, Sample badges + legacy migration, zero fake demo metrics',
];

export function AboutSection() {
  return (
    <div className="space-y-6 pb-4">
      {/* Creator Hero */}
      <div className="hero-cobalt-banner rounded-2xl p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <BrandLogo size={56} />
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold m-0">InSync AI Copilot</h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/15 border border-white/25">
                v2.4.0
              </span>
            </div>
            <p className="text-xs text-sky-100/90 m-0">
              Designed, architected, and solely built by <strong className="text-amber-200">Gunjannnn30</strong>
            </p>
            <p className="text-[11px] text-blue-100/80 m-0">
              Full-Stack Engineer · Applied AI & Local-First Web Systems Builder · MIT Open Source
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <a
            href="https://github.com/Gunjannnn30/insync-ai-copilot"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-white/15 hover:bg-white/25 border border-white/25 text-white no-underline transition-colors"
          >
            <Github className="w-3.5 h-3.5" />
            GitHub
          </a>
          <a
            href="https://insync-ai-copilot.vercel.app"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-amber-300 hover:bg-amber-200 text-slate-900 no-underline transition-colors"
          >
            <Globe className="w-3.5 h-3.5" />
            Live App
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Why I Built This */}
      <div className="rounded-2xl p-5 border space-y-2.5" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
        <h3 className="text-xs font-semibold uppercase tracking-wider m-0 flex items-center gap-2" style={{ color: 'var(--accent-cyan)' }}>
          <ShieldCheck className="w-4 h-4" />
          Why I Built InSync
        </h3>
        <p className="text-xs sm:text-[13px] leading-relaxed m-0" style={{ color: 'var(--text-secondary)' }}>
          Most AI meeting tools either drop an awkward recording bot into your calls, charge steep monthly subscriptions, or hide what is actually happening behind flashy demos and fake speed numbers. I built InSync from scratch to be the opposite: a calm, zero-install workspace where you can bring your own free-tier key (or run Ollama locally), see clearly what is simulated versus live, understand how your browser handles audio and storage, and keep things clean and readable during real conversations.
        </p>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {CORE_STACK.map((tech) => (
            <span
              key={tech}
              className="text-[10.5px] font-mono px-2 py-0.5 rounded-full border"
              style={{
                background: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Proficiency Skills Grid */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider m-0 flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
          <Code2 className="w-4 h-4" />
          Skills & Technical Proficiency Matrix
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {SKILL_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.title}
                className="rounded-2xl p-4 border space-y-3"
                style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <Icon className="w-4 h-4 shrink-0" style={{ color: cat.color }} />
                  {cat.title}
                </div>
                <div className="space-y-2.5">
                  {cat.skills.map((sk) => (
                    <div key={sk.name} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span style={{ color: 'var(--text-primary)' }}>{sk.name}</span>
                        <span className="font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
                          {sk.tag} · {sk.level}%
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-input)' }}>
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${sk.level}%`,
                            background: cat.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Proof of Execution */}
      <div className="rounded-2xl p-5 border space-y-3" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
        <h3 className="text-xs font-semibold uppercase tracking-wider m-0 flex items-center gap-2" style={{ color: 'var(--accent-emerald)' }}>
          <Sparkles className="w-4 h-4" />
          What These Skills Built in InSync v2.4
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {SHIPPED_HIGHLIGHTS.map((item) => (
            <div key={item} className="flex items-start gap-2 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-400" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Facts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
        {[
          { label: 'Sole Author', value: 'Gunjannnn30', icon: Github },
          { label: 'License', value: 'MIT Open', icon: ShieldCheck },
          { label: 'Overlay Modes', value: 'In-Page · PiP · Electron', icon: Monitor },
          { label: 'Verification', value: 'tsc · vite · node --test', icon: TestTube2 },
          { label: 'AI Proxy', value: 'Vercel SSE + Upstash', icon: Database },
          { label: 'Auth KDF', value: 'PBKDF2-SHA256 210k', icon: Lock },
          { label: 'Audio Layer', value: 'useAudioCapture', icon: Cpu },
          { label: 'Release', value: 'InSync v2.4.0', icon: Code2 },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl p-3 border"
            style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              {item.label}
            </div>
            <div className="text-xs font-semibold mt-1">{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
