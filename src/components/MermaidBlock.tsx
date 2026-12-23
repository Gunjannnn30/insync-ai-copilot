import { useEffect, useId, useState } from 'react';
import { Code2, Copy, Check, Network } from 'lucide-react';

interface MermaidBlockProps {
  chart: string;
}

let mermaidInitialized = false;

export function MermaidBlock({ chart }: MermaidBlockProps) {
  const rawId = useId();
  const safeId = `mmd-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [showRaw, setShowRaw] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const mermaid = (await import('mermaid')).default;
        const theme = document.documentElement.getAttribute('data-theme') === 'light' ? 'default' : 'dark';
        if (!mermaidInitialized) {
          mermaid.initialize({
            startOnLoad: false,
            theme,
            securityLevel: 'loose',
            fontFamily: 'Inter, sans-serif',
            flowchart: { curve: 'basis', htmlLabels: true },
          });
          mermaidInitialized = true;
        } else {
          mermaid.initialize({
            startOnLoad: false,
            theme,
            securityLevel: 'loose',
            fontFamily: 'Inter, sans-serif',
          });
        }
        const renderKey = `${safeId}-${Math.random().toString(36).slice(2, 7)}`;
        const result = await mermaid.render(renderKey, chart.trim());
        if (active) {
          setSvg(result.svg);
          setError(null);
        }
      } catch (e) {
        if (active) {
          setError(e instanceof Error ? e.message : 'Diagram render error');
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [chart, safeId]);

  const copyCode = () => {
    navigator.clipboard.writeText(chart.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div
      className="my-2.5 rounded-xl overflow-hidden border"
      style={{
        background: 'var(--bg-elevated)',
        borderColor: 'var(--border-strong)',
      }}
    >
      <div
        className="flex items-center justify-between px-3 py-1.5 text-[11px] font-medium border-b"
        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
      >
        <span className="inline-flex items-center gap-1.5">
          <Network className="w-3.5 h-3.5" style={{ color: 'var(--accent-violet)' }} />
          Visual Answer · Mermaid Diagram
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setShowRaw((v) => !v)}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Code2 className="w-3 h-3" />
            {showRaw ? 'Preview' : 'Source'}
          </button>
          <button
            type="button"
            onClick={copyCode}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded hover:bg-white/10 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
      {showRaw || error ? (
        <pre className="p-3 text-xs font-mono overflow-x-auto custom-scroll m-0" style={{ color: 'var(--text-secondary)' }}>
          {chart.trim()}
        </pre>
      ) : svg ? (
        <div
          className="mermaid-host p-3 overflow-x-auto custom-scroll"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="p-4 text-xs text-center" style={{ color: 'var(--text-muted)' }}>
          Rendering architecture diagram…
        </div>
      )}
    </div>
  );
}
