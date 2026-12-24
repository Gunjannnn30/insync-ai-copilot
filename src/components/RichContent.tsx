import { Fragment, useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import { MermaidBlock } from './MermaidBlock';

function CodeFence({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div
      className="my-2.5 rounded-xl overflow-hidden border"
      style={{ background: 'rgba(6, 9, 15, 0.85)', borderColor: 'var(--border-strong)' }}
    >
      <div
        className="flex items-center justify-between px-3 py-1.5 text-[11px] font-mono border-b"
        style={{ borderColor: 'rgba(255,255,255,0.08)', color: '#94a3b8' }}
      >
        <span className="inline-flex items-center gap-1.5">
          <Terminal className="w-3 h-3 text-sky-400" />
          {lang || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded hover:bg-white/10 transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="p-3 text-[12px] leading-relaxed font-mono overflow-x-auto custom-scroll m-0 text-slate-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold" style={{ color: 'var(--text-primary)' }}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded text-[0.88em] font-mono"
          style={{
            background: 'var(--bg-input)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--accent-cyan)',
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={i} className="italic" style={{ color: 'var(--text-secondary)' }}>
          {part.slice(1, -1)}
        </em>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export function RichContent({ content, compactDiagrams = false }: { content: string; compactDiagrams?: boolean }) {
  const blocks = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-1.5 text-[13.5px] leading-relaxed" style={{ color: 'var(--text-primary)' }}>
      {blocks.map((block, idx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const inner = block.slice(3, -3);
          const firstNl = inner.indexOf('\n');
          const lang = (firstNl === -1 ? '' : inner.slice(0, firstNl)).trim().toLowerCase();
          const code = (firstNl === -1 ? inner : inner.slice(firstNl + 1)).replace(/\n$/, '');
          if (lang === 'mermaid') {
            return <MermaidBlock key={idx} chart={code} defaultCollapsed={compactDiagrams} />;
          }
          return <CodeFence key={idx} lang={lang} code={code} />;
        }

        const lines = block.split('\n');
        return (
          <div key={idx} className="space-y-1">
            {lines.map((line, li) => {
              const trimmed = line.trim();
              if (!trimmed) return null;
              if (trimmed.startsWith('> ')) {
                return (
                  <blockquote
                    key={li}
                    className="pl-3 py-1 my-1 border-l-2 text-[12.5px] rounded-r"
                    style={{
                      borderColor: 'var(--accent-indigo)',
                      background: 'var(--bg-input)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {renderInline(trimmed.slice(2))}
                  </blockquote>
                );
              }
              if (/^[-•]\s+/.test(trimmed)) {
                return (
                  <div key={li} className="flex gap-2 items-start pl-1">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: 'var(--accent-cyan)' }} />
                    <span>{renderInline(trimmed.replace(/^[-•]\s+/, ''))}</span>
                  </div>
                );
              }
              if (/^\d+\.\s+/.test(trimmed)) {
                const num = trimmed.match(/^(\d+)\.\s+/)?.[1];
                return (
                  <div key={li} className="flex gap-2 items-start pl-1">
                    <span className="font-mono text-[11px] font-semibold mt-0.5 shrink-0" style={{ color: 'var(--accent-indigo)' }}>
                      {num}.
                    </span>
                    <span>{renderInline(trimmed.replace(/^\d+\.\s+/, ''))}</span>
                  </div>
                );
              }
              return (
                <p key={li} className="m-0">
                  {renderInline(trimmed)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
