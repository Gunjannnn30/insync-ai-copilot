import { useEffect, useId, useState } from 'react';
import { AlertCircle, Check, ChevronDown, Code2, Copy, Network } from 'lucide-react';
import { sanitizeMermaidChart } from '../lib/mermaidSanitize';

interface MermaidBlockProps {
  chart: string;
  defaultCollapsed?: boolean;
}

function removeStrayMermaidError(renderKey: string) {
  if (typeof document === 'undefined') return;
  document.getElementById(renderKey)?.remove();
  document.getElementById(`d${renderKey}`)?.remove();
}

export function MermaidBlock({ chart, defaultCollapsed = false }: MermaidBlockProps) {
  const rawId = useId();
  const safeId = `mmd-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;
  const [svg, setSvg] = useState<string>('');
  const [failed, setFailed] = useState(false);
  const [showRaw, setShowRaw] = useState(false);
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (collapsed) return;
    let active = true;
    (async () => {
      const mermaid = (await import('mermaid')).default;
      const theme = document.documentElement.getAttribute('data-theme') === 'light' ? 'default' : 'dark';
      mermaid.initialize({
        startOnLoad: false,
        suppressErrorRendering: true,
        theme,
        securityLevel: 'strict',
        fontFamily: 'Inter, sans-serif',
        flowchart: { curve: 'basis', htmlLabels: false },
      });

      const candidates = [chart.trim(), sanitizeMermaidChart(chart)];
      for (let i = 0; i < candidates.length; i++) {
        const candidate = candidates[i];
        if (!candidate || (i > 0 && candidate === candidates[0])) continue;
        const renderKey = `${safeId}-${i}-${Math.random().toString(36).slice(2, 7)}`;
        try {
          const parsed = await mermaid.parse(candidate, { suppressErrors: true });
          if (!parsed) {
            removeStrayMermaidError(renderKey);
            continue;
          }
          const result = await mermaid.render(renderKey, candidate);
          removeStrayMermaidError(renderKey);
          if (active && result?.svg && !result.svg.toLowerCase().includes('syntax error in text')) {
            setSvg(result.svg);
            setFailed(false);
            return;
          }
        } catch {
          removeStrayMermaidError(renderKey);
        }
      }

      if (active) {
        setSvg('');
        setFailed(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [chart, safeId, collapsed]);

  const copyCode = () => {
    navigator.clipboard.writeText(chart.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        className="my-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer hover:bg-white/10 transition-colors"
        style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-secondary)' }}
      >
        <Network className="w-3.5 h-3.5" style={{ color: 'var(--accent-violet)' }} />
        View diagram
        <ChevronDown className="w-3.5 h-3.5" />
      </button>
    );
  }

  return (
    <div
      className="my-2.5 rounded-xl overflow-hidden border"
      style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-strong)' }}
    >
      <div
        className="flex items-center justify-between gap-2 px-3 py-1.5 text-[11px] font-medium border-b"
        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
      >
        <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
          {failed ? (
            <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-400" />
          ) : (
            <Network className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-violet)' }} />
          )}
          <span className="truncate">
            {failed ? "Diagram couldn't render" : 'Diagram'}
          </span>
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {!failed && (
            <button
              type="button"
              onClick={() => setShowRaw((v) => !v)}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Code2 className="w-3 h-3" />
              {showRaw ? 'Preview' : 'Source'}
            </button>
          )}
          {defaultCollapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="px-2 py-0.5 rounded hover:bg-white/10 transition-colors cursor-pointer"
            >
              Hide
            </button>
          )}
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

      {showRaw || failed ? (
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
          Rendering diagram…
        </div>
      )}
    </div>
  );
}
