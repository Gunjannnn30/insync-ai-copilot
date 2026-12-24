import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  ExternalLink,
  Eye,
  GripHorizontal,
  Maximize2,
  Minimize2,
  PanelLeft,
  PanelRight,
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
  preferLeftDock?: boolean;
  floatingWindowOpen?: boolean;
  floatingStatusNote?: string | null;
  onOpenFloatingOverlay?: () => void;
}

const EXPANDED_W = 372;
const COMPACT_W = 240;
const MARGIN = 16;

function getClampedWidth(compact: boolean) {
  return Math.min(compact ? COMPACT_W : EXPANDED_W, Math.max(250, window.innerWidth - MARGIN * 2));
}

function getClampedHeight(compact: boolean) {
  return compact ? 52 : Math.min(410, Math.max(260, window.innerHeight - 96));
}

function clampLeft(left: number, width: number) {
  return Math.max(MARGIN, Math.min(Math.max(MARGIN, window.innerWidth - width - MARGIN), left));
}

function clampBottom(bottom: number, height: number) {
  return Math.max(MARGIN, Math.min(Math.max(MARGIN, window.innerHeight - height - MARGIN), bottom));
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
  preferLeftDock = false,
  floatingWindowOpen = false,
  floatingStatusNote = null,
  onOpenFloatingOverlay,
}: OverlayHUDProps) {
  const [compact, setCompact] = useState(true);
  const [dockSide, setDockSide] = useState<'left' | 'right'>(preferLeftDock ? 'left' : 'right');
  const [pos, setPos] = useState<{ left: number; bottom: number }>(() => {
    const w = getClampedWidth(true);
    return {
      left: preferLeftDock ? MARGIN : Math.max(MARGIN, window.innerWidth - w - MARGIN),
      bottom: MARGIN,
    };
  });
  const [input, setInput] = useState('');
  const [showSkills, setShowSkills] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const dragRef = useRef<{ startX: number; startY: number; origLeft: number; origBottom: number } | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const panelW = getClampedWidth(compact);
  const panelH = getClampedHeight(compact);

  // Snap smoothly to left dock on Studio so expanded HUD never blocks right-side answer pane/composer
  const snapToDock = useCallback((side: 'left' | 'right', nextCompact = compact) => {
    const w = getClampedWidth(nextCompact);
    const h = getClampedHeight(nextCompact);
    setDockSide(side);
    setPos({
      left: side === 'left' ? MARGIN : Math.max(MARGIN, window.innerWidth - w - MARGIN),
      bottom: clampBottom(preferLeftDock && !nextCompact ? 20 : MARGIN, h),
    });
  }, [compact, preferLeftDock]);

  useEffect(() => {
    if (preferLeftDock && !compact) {
      snapToDock('left', false);
    }
  }, [preferLeftDock, compact, snapToDock]);

  useEffect(() => {
    const onResize = () => {
      const w = getClampedWidth(compact);
      const h = getClampedHeight(compact);
      setPos((cur) => ({
        left: clampLeft(cur.left, w),
        bottom: clampBottom(cur.bottom, h),
      }));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [compact]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, compact]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = dragRef.current.startY - e.clientY;
      setPos({
        left: clampLeft(dragRef.current.origLeft + dx, panelW),
        bottom: clampBottom(dragRef.current.origBottom + dy, panelH),
      });
    };
    const onUp = () => { dragRef.current = null; };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [panelW, panelH]);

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

  const effectiveOpacity = Math.max(0.88, opacity);

  return (
    <aside
      aria-label="InSync In-Page Overlay"
      className={`fixed z-50 rounded-2xl animate-float-in flex flex-col overflow-hidden border ${
        stealthMode ? 'stealth-ring' : ''
      }`}
      style={{
        left: `${pos.left}px`,
        bottom: `${pos.bottom}px`,
        width: `${panelW}px`,
        maxHeight: compact ? '52px' : `${panelH}px`,
        background: 'var(--bg-overlay-solid)',
        borderColor: 'var(--border-strong)',
        boxShadow: '0 22px 54px rgba(0,0,0,0.62)',
        opacity: effectiveOpacity,
      }}
    >
      {/* Header */}
      <div
        onPointerDown={(e) => {
          dragRef.current = { startX: e.clientX, startY: e.clientY, origLeft: pos.left, origBottom: pos.bottom };
        }}
        className="flex items-center justify-between gap-2 px-3 py-2.5 cursor-grab active:cursor-grabbing select-none shrink-0"
        style={{ borderBottom: compact ? 'none' : '1px solid var(--border-subtle)' }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <GripHorizontal className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${sessionActive || isGenerating ? 'animate-live-dot' : ''}`}
            style={{ background: isGenerating ? 'var(--accent-cyan)' : sessionActive ? 'var(--accent-emerald)' : 'var(--text-muted)' }}
          />
          <span className="text-xs font-semibold truncate">{compact ? 'In-page' : `${mode.name} (in-page)`}</span>
          {sessionActive && (
            <span className="text-[11px] font-mono tabular-nums shrink-0" style={{ color: 'var(--text-muted)' }}>
              {formatClock(sessionMs)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-0.5 shrink-0" onPointerDown={(e) => e.stopPropagation()}>
          {!compact && (
            <button
              type="button"
              onClick={() => snapToDock(dockSide === 'left' ? 'right' : 'left', false)}
              title={dockSide === 'left' ? 'Dock to right side' : 'Dock to left side'}
              aria-label={dockSide === 'left' ? 'Dock overlay right' : 'Dock overlay left'}
              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              {dockSide === 'left' ? <PanelRight className="w-3.5 h-3.5" /> : <PanelLeft className="w-3.5 h-3.5" />}
            </button>
          )}
          {onOpenFloatingOverlay && (
            <button
              type="button"
              onClick={onOpenFloatingOverlay}
              title={floatingWindowOpen ? 'Floating overlay window open' : 'Open floating overlay window beside other apps'}
              aria-label="Open floating overlay"
              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              style={{ color: floatingWindowOpen ? 'var(--accent-emerald)' : 'var(--text-secondary)' }}
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              const next = !compact;
              setCompact(next);
              snapToDock(preferLeftDock && !next ? 'left' : dockSide, next);
            }}
            title={compact ? 'Expand overlay' : 'Collapse to launcher'}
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
          <div
            className="px-3 py-1.5 flex items-center justify-between gap-2 text-[11px] border-b shrink-0"
            style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-input)', color: 'var(--text-muted)' }}
          >
            <span className="inline-flex items-center gap-1.5 truncate" title="In-page browser panel only. Visible if you share this tab or window.">
              <Eye className="w-3 h-3 shrink-0" />
              Visible in tab shares
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <input
                type="range"
                min={0.88}
                max={1}
                step={0.02}
                value={effectiveOpacity}
                onChange={(e) => onOpacityChange(Number(e.target.value))}
                title="Overlay opacity"
                aria-label="Overlay opacity"
                className="w-11 accent-sky-400 cursor-pointer shrink-0"
              />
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
          </div>

          {floatingStatusNote && (
            <div className="px-3 py-1.5 text-[11px] bg-sky-500/12 text-sky-300 border-b border-sky-400/20">
              {floatingStatusNote}
            </div>
          )}

          <div ref={scrollRef} className="flex-1 overflow-y-auto custom-scroll p-3 space-y-2.5 min-h-[140px]">
            {messages.length === 0 ? (
              <div className="py-8 text-center space-y-1.5">
                <p className="text-xs font-medium m-0" style={{ color: 'var(--text-secondary)' }}>
                  Ask or snap your screen.
                </p>
                <p className="text-[11px] m-0" style={{ color: 'var(--text-muted)' }}>
                  In-page only · Use pop-out for Chromium PiP snapshot.
                </p>
              </div>
            ) : (
              messages.slice(-2).map((msg) => {
                const isSim = Boolean(msg.isSimulated || msg.latency?.isSimulated);
                const isLong = msg.role === 'assistant' && (msg.content.length > 260 || /```mermaid/i.test(msg.content));
                const showFull = Boolean(expandedIds[msg.id]) || msg.streaming;
                const display =
                  isLong && !showFull
                    ? `${msg.content.replace(/```[\s\S]*?```/g, '').trim().slice(0, 200).trim()}…`
                    : msg.content;
                return (
                  <div
                    key={msg.id}
                    className="rounded-xl p-2.5 text-xs border space-y-1.5"
                    style={{
                      background: msg.role === 'user' ? 'var(--bg-active)' : 'var(--bg-elevated)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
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
                      <>
                        <RichContent content={display} compactDiagrams={!showFull} />
                        {isLong && !msg.streaming && (
                          <button
                            type="button"
                            onClick={() => setExpandedIds((prev) => ({ ...prev, [msg.id]: !showFull }))}
                            className="text-[11px] font-medium cursor-pointer hover:underline"
                            style={{ color: 'var(--accent-cyan)' }}
                          >
                            {showFull ? 'Collapse' : 'Show full'}
                          </button>
                        )}
                      </>
                    ) : (
                      <p className="m-0 text-xs">{msg.content}</p>
                    )}
                  </div>
                );
              })
            )}
          </div>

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

          <div className="px-3 py-1.5 border-t flex items-center gap-1.5 overflow-x-auto custom-scroll shrink-0" style={{ borderColor: 'var(--border-subtle)' }}>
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
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] shrink-0 whitespace-nowrap hover:bg-white/10 cursor-pointer disabled:opacity-40"
                style={{ color: 'var(--text-secondary)' }}
              >
                <Sparkles className="w-3 h-3 text-sky-400" />
                {act.label}
              </button>
            ))}
          </div>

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
              placeholder="Ask or /skill…"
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
