import { useEffect, useRef, useState } from 'react';
import { Copy, Check, Mic, MicOff, Pin, Send, Square, Camera } from 'lucide-react';
import {
  buildAnswerPreviewText,
  createOverlayChannel,
  formatMsClock,
  getDesktopBridge,
  type OverlaySyncSnapshot,
} from '../lib/floatingOverlay';

/**
 * Standalone view loaded inside Electron's separate always-on-top overlay BrowserWindow
 * (`?overlayWindow=1`). Syncs live with the main window via BroadcastChannel.
 */
export function OverlayWindowView() {
  const [snap, setSnap] = useState<OverlaySyncSnapshot | null>(null);
  const [input, setInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [pinned, setPinned] = useState(true);
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    const ch = createOverlayChannel();
    channelRef.current = ch;
    if (!ch) return;
    ch.onmessage = (evt) => {
      const data = evt.data as { type?: string; snapshot?: OverlaySyncSnapshot };
      if (data?.type === 'snapshot' && data.snapshot) {
        setSnap(data.snapshot);
        document.documentElement.setAttribute('data-theme', data.snapshot.theme);
      }
    };
    ch.postMessage({ type: 'request-snapshot' });
    return () => {
      ch.close();
      channelRef.current = null;
    };
  }, []);

  const sendCommand = (cmd: Record<string, unknown>) => {
    channelRef.current?.postMessage({ type: 'command', ...cmd });
  };

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q) return;
    sendCommand({ action: 'ask', prompt: q, label: 'Desktop Overlay' });
    setInput('');
  };

  const handleTogglePin = async () => {
    const next = await getDesktopBridge()?.toggleAlwaysOnTop?.();
    if (typeof next === 'boolean') setPinned(next);
  };

  const statusColor =
    snap?.status === 'Listening'
      ? 'var(--accent-emerald)'
      : snap?.status === 'Answering'
        ? 'var(--accent-cyan)'
        : snap?.status === 'Muted'
          ? 'var(--accent-amber)'
          : 'var(--text-muted)';

  return (
    <div className="h-screen flex flex-col" style={{ background: 'var(--bg-overlay-solid)', color: 'var(--text-primary)' }}>
      <header className="px-3 py-2.5 border-b flex items-center justify-between gap-2 shrink-0" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-elevated)' }}>
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ background: statusColor }} />
          <span className="text-xs font-semibold truncate">
            {snap ? `${snap.status} · ${snap.modeBadge}` : 'Waiting for main window…'}
          </span>
          {snap && (
            <span className="text-[11px] font-mono tabular-nums" style={{ color: 'var(--text-muted)' }}>
              {formatMsClock(snap.sessionMs)}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => void handleTogglePin()}
          title={pinned ? 'Pinned always-on-top' : 'Unpinned'}
          aria-label="Toggle always on top"
          className="p-1.5 rounded-lg border cursor-pointer hover:bg-white/10"
          style={{ borderColor: 'var(--border-subtle)', color: pinned ? 'var(--accent-cyan)' : 'var(--text-muted)' }}
        >
          <Pin className="w-3.5 h-3.5" />
        </button>
      </header>

      <div className="px-3 py-1.5 text-[10.5px] border-b flex items-center justify-between shrink-0" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
        <span>Desktop window · Content protection is best-effort</span>
        <span>{snap?.isLiveProvider ? snap.providerLabel : 'Preview'}</span>
      </div>

      <div className="px-3 py-2 border-b flex flex-wrap gap-1.5 shrink-0" style={{ borderColor: 'var(--border-subtle)' }}>
        <button
          type="button"
          onClick={() => sendCommand({ action: 'toggle-mic' })}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer"
          style={{
            borderColor: snap?.micActive ? 'rgba(251,113,133,0.4)' : 'rgba(56,189,248,0.45)',
            color: snap?.micActive ? 'var(--accent-rose)' : 'var(--accent-cyan)',
          }}
        >
          {snap?.micActive ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
          {snap?.micActive ? 'Stop mic' : 'Start mic'}
        </button>
        {(snap?.micActive || snap?.tabActive) && (
          <button
            type="button"
            onClick={() => sendCommand({ action: 'stop-all' })}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] border cursor-pointer text-rose-300"
            style={{ borderColor: 'rgba(251,113,133,0.35)' }}
          >
            <Square className="w-3 h-3 fill-current" />
            Stop all
          </button>
        )}
        <button
          type="button"
          onClick={() => sendCommand({ action: 'ask', prompt: 'Draft a concise natural response to the latest question.', label: 'What to Answer' })}
          className="px-2.5 py-1 rounded-full text-[11px] border cursor-pointer hover:bg-white/10"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
        >
          What to Answer
        </button>
        <button
          type="button"
          onClick={() => sendCommand({ action: 'snap' })}
          aria-label="Capture screen"
          className="p-1.5 rounded-full border cursor-pointer hover:bg-white/10"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent-cyan)' }}
        >
          <Camera className="w-3 h-3" />
        </button>
      </div>

      <main className="flex-1 overflow-y-auto custom-scroll p-3 space-y-2">
        <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--text-muted)' }}>
          <span>
            {snap?.answerText
              ? snap.answerIsSimulated
                ? 'Simulated preview'
                : snap.answerLatencyLabel || 'Live answer'
              : 'Latest answer'}
          </span>
          {snap?.answerText && (
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(snap.answerText).catch(() => {});
                setCopied(true);
                setTimeout(() => setCopied(false), 1400);
              }}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded border cursor-pointer hover:bg-white/10"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          )}
        </div>
        <div className="rounded-xl p-3 border text-xs leading-relaxed whitespace-pre-wrap" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
          {snap?.answerText
            ? buildAnswerPreviewText(snap.answerText)
            : 'Open or reconnect the main InSync window to sync answers here.'}
        </div>
      </main>

      <form onSubmit={handleAsk} className="p-2.5 border-t flex items-center gap-2 shrink-0" style={{ borderColor: 'var(--border-subtle)' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask beside any app…"
          className="flex-1 min-w-0 px-3 py-2 rounded-xl border text-xs focus:outline-none"
          style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
        />
        <button type="submit" disabled={!input.trim() || Boolean(snap?.isGenerating)} className="brand-btn p-2 rounded-xl cursor-pointer disabled:opacity-40" aria-label="Send">
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
