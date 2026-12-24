import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  ExternalLink,
  Eye,
  GripHorizontal,
  Maximize2,
  Minimize2,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  CopilotMessage,
  OverlayAction,
  PersonaMode,
  SlashSkill,
} from '../types';
import { RichContent } from './RichContent';
import { formatClock } from '../lib/export';

interface OverlayHUDProps {
  visible: boolean;
  onClose: () => void;
  sessionActive: boolean;
  sessionMs: number;
  mode: PersonaMode;
  actions: OverlayAction[];
  skills: SlashSkill[];
  messages: CopilotMessage[];
  opacity: number;
  onOpacityChange: (val: number) => void;
  stealthMode: boolean;
  isGenerating: boolean;
  onAsk: (prompt: string, label?: string, screenshot?: boolean) => void;
  onCaptureScreen: () => void;
  providerLabel?: string;
  isLiveProvider?: boolean;
  onOpenProviders?: () => void;
}

const EXPANDED_W = 400;
const COMPACT_W = 290;
const MARGIN = 16;

function clampPos(x: number, y: number, width: number, height: number) {
  const maxX = Math.max(MARGIN, window.innerWidth - width - MARGIN);
  const maxY = Math.max(MARGIN, window.innerHeight - height - MARGIN);
  return {
    x: Math.max(MARGIN, Math.min(maxX, x)),
    y: Math.max(MARGIN, Math.min(maxY, y)),
  };
}

export function OverlayHUD({
  visible,
  onClose,
  sessionActive,
  sessionMs,
  mode,
  actions,
  skills,
  messages,
  opacity,
  onOpacityChange,
  stealthMode,
  isGenerating,
  onAsk,
  onCaptureScreen,
  providerLabel = 'Preview',
  isLiveProvider = false,
  onOpenProviders,
}: OverlayHUDProps) {
  const [compact, setCompact] = useState(true);
  const [pos, setPos] = useState(() => ({ x: 24, y: 24 }));
  const [input, setInput] = useState('');
  const [showSkills, setShowSkills] = useState(false);
  const [pipNote, setPipNote] = useState<string | null>(null);
  const [pipOpen, setPipOpen] = useState(false);

  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const pipWinRef = useRef<Window | null>(null);

  const panelW = Math.min(compact ? COMPACT_W : EXPANDED_W, Math.max(260, window.innerWidth - MARGIN * 2));
  const panelH = compact ? 54 : Math.min(480, window.innerHeight - 80);

  // Keep inside viewport on resize or compact/expand toggle
  const reclamp = useCallback(
    (nextCompact = compact) => {
      const w = Math.min(nextCompact ? COMPACT_W : EXPANDED_W, Math.max(260, window.innerWidth - MARGIN * 2));
      const h = nextCompact ? 54 : Math.min(480, window.innerHeight - 80);
      setPos((cur) => clampPos(cur.x, cur.y, w, h));
    },
    [compact]
  );

  useEffect(() => {
    const onResize = () => reclamp();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [reclamp]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, compact]);

  // Dragging anchored to bottom-right coordinates, clamped inside viewport
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      const dx = dragRef.current.startX - e.clientX;
      const dy = dragRef.current.startY - e.clientY;
      setPos(clampPos(dragRef.current.origX + dx, dragRef.current.origY + dy, panelW, panelH));
    };
    const onUp = () => { dragRef.current = null; };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [panelW, panelH]);

  const latestAssistant = [...messages].reverse().find((m) => m.role === 'assistant');

  // Keep Document PiP snapshot synced while open
  useEffect(() => {
    const pipWin = pipWinRef.current;
    if (!pipWin || pipWin.closed) {
      if (pipOpen) setPipOpen(false);
      return;
    }
    const statusText = isGenerating ? 'Answering' : sessionActive ? 'Live sync' : 'Paused';
    const dotColor = isGenerating ? '#38bdf8' : sessionActive ? '#34d399' : '#f3c969';
    const escaped = (latestAssistant?.content || 'Waiting for an answer in InSync…')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    const simBadge =
      latestAssistant?.isSimulated || latestAssistant?.latency?.isSimulated
        ? '<span style="background:rgba(243,201,105,0.16);color:#f3c969;padding:2px 6px;border-radius:4px;font-size:10px;">Simulated</span>'
        : '';
    pipWin.document.body.innerHTML = `
      <div style="font-family:Inter,system-ui,sans-serif;padding:14px;background:#0e1016;color:#f5f7fb;min-height:100vh;box-sizing:border-box;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,0.09);margin-bottom:12px;">
          <div style="display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;">
            <span style="width:7px;height:7px;border-radius:999px;background:${dotColor};display:inline-block;"></span>
            ${statusText} · ${mode.badge}
          </div>
          ${simBadge}
        </div>
        <div style="white-space:pre-wrap;font-size:13px;line-height:1.55;color:#e2e8f0;">${escaped}</div>
        <div style="margin-top:16px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.08);font-size:11px;color:#858d9e;">
          Read-only answer snapshot. May appear in screen shares.
        </div>
      </div>`;
  }, [latestAssistant, isGenerating, sessionActive, mode.badge, pipOpen]);

  if (!visible) return null;

  const enabledActions = actions.filter((a) => a.enabled).slice(0, 3);
  const matchingSkills = input.startsWith('/')
    ? skills.filter((s) => s.command.toLowerCase().includes(input.slice(1).toLowerCase()))
    : [];

  const handleSubmit = () => {
    const q = input.trim();
    if (!q || isGenerating) return;
    if (q.startsWith('/')) {
      const cmd = q.slice(1).split(' ')[0].toLowerCase();
      const skill = skills.find((s) => s.command.toLowerCase() === cmd);
      if (skill) {
        onAsk(`${skill.prompt} ${q.slice(cmd.length + 1).trim()}`, `/${skill.command}`);
        setInput('');
        setShowSkills(false);
        return;
      }
    }
    onAsk(q);
    setInput('');
    setShowSkills(false);
  };

  const handlePopoutPiP = async () => {
    const pipApi = (window as unknown as {
      documentPictureInPicture?: { requestWindow: (o: { width: number; height: number }) => Promise<Window> };
    }).documentPictureInPicture;
    if (!pipApi) {
      setPipNote('Answer pop-out requires Chromium Document PiP (Chrome/Edge).');
      setTimeout(() => setPipNote(null), 3500);
      return;
    }
    try {
      const pipWin = await pipApi.requestWindow({ width: 360, height: 380 });
      pipWin.document.body.style.margin = '0';
      pipWin.addEventListener('pagehide', () => {
        pipWinRef.current = null;
        setPipOpen(false);
      });
      pipWinRef.current = pipWin;
      setPipOpen(true);
    } catch {
      setPipNote('Pop-out window was blocked or closed.');
      setTimeout(() => setPipNote(null), 2500);
    }
  };

  // Higher opacity by default so page content never bleeds through
  const effectiveOpacity = Math.max(0.86, opacity);

  return (
    <aside
      aria-label="InSync In-Page Overlay"
      className={`fixed z-50 rounded-2xl animate-float-in flex flex-col overflow-hidden border ${
        stealthMode ? 'stealth-ring' : ''
      }`}
      style={{
        right: `${pos.x}px`,
        bottom: `${pos.y}px`,
        width: `${panelW}px`,
        maxHeight: compact ? '56px' : `${panelH}px`,
        background: 'var(--bg-overlay-solid)',
        borderColor: 'var(--border-strong)',
        boxShadow: '0 22px 54px rgba(0,0,0,0.62)',
        opacity: effectiveOpacity,
      }}
    >
      {/* Drag Header — Compact Launcher State */}
      <div
        onPointerDown={(e) => {
          dragRef.current = { startX: e.clientX, startY: e.clientY, origX: pos.x, origY: pos.y };
        }}
        className="flex items-center justify-between gap-2 px-3 py-2.5 cursor-grab active:cursor-grabbing select-none shrink-0"
        style={{
          borderBottom: compact ? 'none' : '1px solid var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <GripHorizontal className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${sessionActive || isGenerating ? 'animate-live-dot' : ''}`}
            style={{ background: isGenerating ? 'var(--accent-cyan)' : sessionActive ? 'var(--accent-emerald)' : 'var(--text-muted)' }}
          />
          <span className="text-xs font-semibold truncate">
            {compact ? 'InSync' : mode.name}
          </span>
          {sessionActive && (
            <span className="text-[11px] font-mono tabular-nums shrink-0" style={{ color: 'var(--text-muted)' }}>
              {formatClock(sessionMs)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-0.5 shrink-0" onPointerDown={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={handlePopoutPiP}
            title={pipOpen ? 'Answer pop-out open (may appear in shares)' : 'Open floating answer snapshot (Chromium PiP)'}
            aria-label="Open floating answer snapshot"
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            style={{ color: pipOpen ? 'var(--accent-emerald)' : 'var(--text-secondary)' }}
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              const next = !compact;
              setCompact(next);
              reclamp(next);
            }}
            title={compact ? 'Expand overlay panel' : 'Collapse to launcher'}
            aria-label={compact ? 'Expand overlay panel' : 'Collapse overlay panel'}
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            {compact ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Hide overlay"
            aria-label="Hide overlay"
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {!compact && (
        <>
          {/* Honest Visibility & Provider Bar */}
          <div
            className="px-3 py-1.5 flex items-center justify-between gap-2 text-[11px] border-b shrink-0"
            style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-input)', color: 'var(--text-muted)' }}
          >
            <span className="inline-flex items-center gap-1.5 truncate" title="This panel is part of the browser page and is visible if you share this tab or window.">
              <Eye className="w-3 h-3 shrink-0" />
              Visible in tab shares
            </span>
            {onOpenProviders && (
              <button
                type="button"
                onClick={onOpenProviders}
                className="font-medium shrink-0 hover:underline cursor-pointer"
                style={{ color: isLiveProvider ? 'var(--accent-emerald)' : 'var(--accent-amber)' }}
              >
                {isLiveProvider ? providerLabel : 'Connect key'}
              </button>
            )}
          </div>

          {pipNote && (
            <div className="px-3 py-1.5 text-[11px] bg-sky-500/12 text-sky-300 border-b border-sky-400/20">
              {pipNote}
            </div>
          )}

          {/* Answer Area */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto custom-scroll p-3 space-y-2.5 min-h-[180px]">
            {messages.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <p className="text-xs font-medium m-0" style={{ color: 'var(--text-secondary)' }}>
                  Ask a question or snap your screen.
                </p>
                <p className="text-[11px] m-0" style={{ color: 'var(--text-muted)' }}>
                  In-page panel only. Use pop-out for a Chromium answer window.
                </p>
              </div>
            ) : (
              messages.slice(-3).map((msg) => {
                const isSim = Boolean(msg.isSimulated || msg.latency?.isSimulated);
                return (
                  <div
                    key={msg.id}
                    className="rounded-xl p-3 text-xs border"
                    style={{
                      background: msg.role === 'user' ? 'var(--bg-active)' : 'var(--bg-elevated)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[11px] font-medium" style={{ color: msg.role === 'user' ? 'var(--accent-cyan)' : 'var(--text-secondary)' }}>
                        {msg.role === 'user' ? msg.promptLabel || 'You' : 'Answer'}
                      </span>
                      {msg.role === 'assistant' && isSim ? (
                        <span className="text-[10px] font-medium text-amber-300">Simulated</span>
                      ) : msg.latency && !isSim ? (
                        <span className="text-[10px] font-mono" style={{ color: 'var(--accent-emerald)' }}>
                          {msg.latency.streamed && typeof msg.latency.ttftMs === 'number'
                            ? `${msg.latency.ttftMs}ms TTFT`
                            : `${msg.latency.totalMs}ms`}
                        </span>
                      ) : null}
                    </div>
                    {msg.role === 'assistant' ? (
                      <RichContent content={msg.content} />
                    ) : (
                      <p className="m-0 text-xs">{msg.content}</p>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Skill Autocomplete */}
          {showSkills && matchingSkills.length > 0 && (
            <div
              className="mx-3 mb-1.5 rounded-xl border p-1 space-y-0.5"
              style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-strong)' }}
            >
              {matchingSkills.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => { setInput(`/${s.command} `); setShowSkills(false); }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white/10 cursor-pointer flex items-center justify-between gap-2"
                >
                  <span className="text-xs font-mono" style={{ color: 'var(--accent-cyan)' }}>/{s.command}</span>
                  <span className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>{s.description}</span>
                </button>
              ))}
            </div>
          )}

          {/* Compact Action Icons + Opacity */}
          <div className="px-3 py-1.5 border-t flex items-center justify-between gap-2 shrink-0" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex items-center gap-1 overflow-x-auto custom-scroll">
              <button
                type="button"
                onClick={onCaptureScreen}
                title="Capture screen snapshot"
                aria-label="Capture screen snapshot"
                className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer shrink-0"
                style={{ color: 'var(--accent-cyan)' }}
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
              {enabledActions.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => onAsk(act.instruction, act.label)}
                  title={act.instruction}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] shrink-0 hover:bg-white/10 cursor-pointer disabled:opacity-40"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <Sparkles className="w-3 h-3 text-sky-400" />
                  {act.label}
                </button>
              ))}
            </div>
            <input
              type="range"
              min={0.86}
              max={1}
              step={0.02}
              value={effectiveOpacity}
              onChange={(e) => onOpacityChange(Number(e.target.value))}
              title="Overlay opacity"
              aria-label="Overlay opacity"
              className="w-12 accent-sky-400 cursor-pointer shrink-0"
            />
          </div>

          {/* Input */}
          <div className="p-2.5 border-t flex items-center gap-2 shrink-0" style={{ borderColor: 'var(--border-subtle)' }}>
            <input
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setShowSkills(e.target.value.startsWith('/'));
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder="Ask or type /skill…"
              className="flex-1 bg-transparent text-xs px-3 py-2 rounded-xl border focus:outline-none"
              style={{
                background: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!input.trim() || isGenerating}
              className="brand-btn p-2 rounded-xl cursor-pointer disabled:opacity-40"
              aria-label="Send prompt"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </>
      )}
    </aside>
  );
}
