import {
  Code2,
  Cpu,
  Database,
  ExternalLink,
  Github,
  Globe,
  Layers,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

const SKILL_GROUPS = [
  {
    title: 'Frontend & UI Engineering',
    icon: Layers,
    color: '#38BDF8',
    skills: ['React 19', 'TypeScript 5.8', 'Tailwind CSS v4', 'Vite 6', 'CSS Design Tokens', 'Liquid Glass UI', 'Responsive Layouts', 'WCAG Accessibility'],
  },
  {
    title: 'AI, NLP & Retrieval',
    icon: Sparkles,
    color: '#A78BFA',
    skills: ['BYOK LLM Routing', 'Google Gemini API', 'OpenAI / Groq SSE', 'Ollama Offline Inference', 'Local RAG (Cosine Sim)', 'Sliding-Window Chunking', 'Prompt Engineering', 'Auto-Answer Heuristics'],
  },
  {
    title: 'Audio, Visuals & Browser APIs',
    icon: Cpu,
    color: '#34D399',
    skills: ['Web Audio API', 'Web Speech STT', 'getDisplayMedia Capture', 'Document Picture-in-Picture', 'Mermaid v11 SVG', 'Web Crypto SHA-256', 'HTML5 Canvas', 'LocalStorage Vault'],
  },
  {
    title: 'Systems, Desktop & Shipping',
    icon: Terminal,
    color: '#F3C969',
    skills: ['Electron Desktop Shell', 'Content Protection API', 'Git & GitHub', 'Vercel Edge Deploy', 'CSP & Security Headers', 'Performance Profiling', 'Technical Writing', 'System Architecture'],
  },
];

export function AboutSection() {
  return (
    <div className="space-y-5">
      {/* Creator Hero */}
      <div className="hero-cobalt-banner rounded-2xl p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <BrandLogo size={54} />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold m-0">InSync AI Copilot</h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/15 border border-white/25">
                v2.0.0
              </span>
            </div>
            <p className="text-xs text-sky-100/85 m-0">
              Designed, architected, and built from scratch by <strong className="text-amber-200">Gunjannnn30</strong>
            </p>
            <p className="text-[11px] text-blue-100/75 m-0">
              Local-first · Bot-free · Open Source under the MIT License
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
          Product Mission & Engineering Principles
        </h3>
        <p className="text-xs sm:text-[13px] leading-relaxed m-0" style={{ color: 'var(--text-secondary)' }}>
          InSync was engineered to prove that real-time AI meeting copilots do not need predatory monthly fees, intrusive recording bots, or centralized cloud databases holding sensitive transcripts. Every core workflow—from salted account authentication and dual-channel speech capture to RAG indexing, JD requirement matching, and live Mermaid diagramming—runs cleanly right inside your browser with optional direct BYOK or offline Ollama inference.
        </p>
      </div>

      {/* Skills & Technical Stack Grid */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider m-0 flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
          <Code2 className="w-4 h-4" />
          Core Skills & Technology Stack
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {SKILL_GROUPS.map((group) => {
            const Icon = group.icon;
            return (
              <div
                key={group.title}
                className="rounded-2xl p-4 border space-y-3"
                style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <Icon className="w-4 h-4 shrink-0" style={{ color: group.color }} />
                  {group.title}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {group.skills.map((skill) => (
                    <span
                      key={skill}
                      className="text-[11px] font-medium px-2.5 py-1 rounded-full border"
                      style={{
                        background: 'var(--bg-input)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Build & Privacy Facts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
        {[
          { label: 'Sole Author', value: 'Gunjannnn30', icon: Github },
          { label: 'License', value: 'MIT Open', icon: ShieldCheck },
          { label: 'Backend DB', value: 'Zero (Local)', icon: Database },
          { label: 'Built With', value: 'React 19 + TS', icon: Code2 },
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
