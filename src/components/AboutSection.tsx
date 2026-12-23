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
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

const SKILL_CATEGORIES = [
  {
    title: 'Frontend & Design Systems',
    icon: Layers,
    color: '#38BDF8',
    skills: [
      { name: 'React 19 & Hooks', level: 96, tag: 'Expert' },
      { name: 'TypeScript (Strict Mode)', level: 94, tag: 'Expert' },
      { name: 'Tailwind CSS v4 & Tokens', level: 95, tag: 'Expert' },
      { name: 'UI/UX & Liquid Glass Motion', level: 92, tag: 'Expert' },
    ],
  },
  {
    title: 'AI, LLMs & Applied RAG',
    icon: Sparkles,
    color: '#A78BFA',
    skills: [
      { name: 'Multi-Provider LLM Routing (BYOK)', level: 94, tag: 'Expert' },
      { name: 'Gemini / OpenAI / Claude / Groq', level: 92, tag: 'Expert' },
      { name: 'Local RAG & Cosine Similarity', level: 89, tag: 'Advanced' },
      { name: 'Vision OCR & Prompt Engineering', level: 90, tag: 'Advanced' },
    ],
  },
  {
    title: 'Backend, APIs & Serverless',
    icon: Server,
    color: '#34D399',
    skills: [
      { name: 'Vercel Serverless Functions', level: 90, tag: 'Advanced' },
      { name: 'CORS-Free API Proxy Design', level: 91, tag: 'Advanced' },
      { name: 'Node.js & REST Architecture', level: 89, tag: 'Advanced' },
      { name: 'Error Handling & Fallback Systems', level: 93, tag: 'Expert' },
    ],
  },
  {
    title: 'Security, Auth & Cryptography',
    icon: Lock,
    color: '#F3C969',
    skills: [
      { name: 'Web Crypto SHA-256 Salted Auth', level: 88, tag: 'Advanced' },
      { name: 'Per-User Isolated Vaults', level: 90, tag: 'Advanced' },
      { name: 'Security Headers & CSP Hardening', level: 86, tag: 'Advanced' },
      { name: 'Electron Sandboxing & Privacy', level: 84, tag: 'Proficient' },
    ],
  },
  {
    title: 'Browser APIs, Audio & Media',
    icon: Cpu,
    color: '#60A5FA',
    skills: [
      { name: 'Web Audio API & Canvas Waveforms', level: 88, tag: 'Advanced' },
      { name: 'Web Speech Recognition STT', level: 87, tag: 'Advanced' },
      { name: 'getDisplayMedia Screen Capture', level: 89, tag: 'Advanced' },
      { name: 'Document PiP & Mermaid v11 SVG', level: 91, tag: 'Advanced' },
    ],
  },
  {
    title: 'DevOps, Desktop & Shipping',
    icon: Terminal,
    color: '#F472B6',
    skills: [
      { name: 'Vite 6 Build & Code Splitting', level: 92, tag: 'Expert' },
      { name: 'Git, GitHub & CI Workflows', level: 93, tag: 'Expert' },
      { name: 'Vercel Edge Deployment', level: 94, tag: 'Expert' },
      { name: 'Technical Docs & Architecture Diagrams', level: 95, tag: 'Expert' },
    ],
  },
];

const SHIPPED_HIGHLIGHTS = [
  'CORS-free /api/chat serverless proxy supporting Gemini, OpenAI, Anthropic Claude, Groq & Custom endpoints',
  'Real Vision screenshot analysis (base64 PNG attached to Gemini, OpenAI & Anthropic multimodal APIs)',
  'Web Crypto SHA-256 salted login, signup, Guest Explorer & isolated per-user local storage vaults',
  'Dual-channel Web Audio waveform visualizers + live Web Speech STT with Auto-Answer question gating',
  'Lazy-loaded Mermaid v11 Visual Answers with themed inline SVG rendering & raw source toggle',
  'Client-side Local RAG (48-word sliding-window chunking, cosine similarity) + Role Insight JD matcher',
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
                v2.1.0 Live
              </span>
            </div>
            <p className="text-xs text-sky-100/90 m-0">
              Designed, architected, and solely built by <strong className="text-amber-200">Gunjannnn30</strong>
            </p>
            <p className="text-[11px] text-blue-100/80 m-0">
              Full-Stack Engineer · Applied AI & Local-First Systems Builder · MIT Open Source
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

      {/* Mission */}
      <div className="rounded-2xl p-5 border space-y-2" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
        <h3 className="text-xs font-semibold uppercase tracking-wider m-0 flex items-center gap-2" style={{ color: 'var(--accent-cyan)' }}>
          <ShieldCheck className="w-4 h-4" />
          Product Mission & Engineering Philosophy
        </h3>
        <p className="text-xs sm:text-[13px] leading-relaxed m-0" style={{ color: 'var(--text-secondary)' }}>
          InSync proves that real-time AI meeting copilots can be fast, private, and beautifully crafted without forced cloud storage or recording bots. Every layer—from salted local accounts and dual-channel speech capture to multimodal Vision screen analysis, RAG retrieval, and CORS-free serverless AI proxying—is engineered for clarity, ownership, and real-world reliability.
        </p>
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
          What These Skills Built in InSync v2.1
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
          { label: 'AI Proxy', value: 'Vercel Edge / API', icon: Database },
          { label: 'Release', value: 'InSync v2.1.0', icon: Code2 },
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
