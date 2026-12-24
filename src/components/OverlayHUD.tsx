import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  ExternalLink,
  EyeOff,
  GripHorizontal,
  Maximize2,
  Minimize2,
  Send,
  Sparkles,
  X,
  Zap,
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
  providerLabel = 'Preview Demo',
  isLiveProvider = false,
  onOpenProviders,
}: OverlayHUDProps) {
  const [pos, setPos] = useState({ x: 28, y: 24 });
  const [compact, setCompact] = useState(false);
  const [input, setInput] = useState('');
  const [showSkills, setShowSkills] = useState(false);
  const [pipNote, setPipNote] = useState<string | null>(null);
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      setPos({
        x: Math.max(12, Math.min(window.innerWidth - 360, dragRef.current.origX + dx)),
        y: Math.max(12, Math.min(window.innerHeight - 100, dragRef.current.origY - dy)),
      });
    };
    const onUp = () => {
      dragRef.current = null;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  if (!visible) return null;

  const latestAssistant = [...messages].reverse().find((m) => m.role === 'assistant');
  const enabledActions = actions.filter((a) => a.enabled).slice(0, 5);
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
    const pipApi = (window as unknown as { documentPictureInPicture?: { requestWindow: (o: { width: number; height: number }) => Promise<Window> } }).documentPictureInPicture;
    if (!pipApi) {
      setPipNote('Floating pop-out uses Chromium Document PiP. Drag HUD anywhere in this tab instead.');
      setTimeout(() => setPipNote(null), 3500);
      return;
    }
    try {
      const pipWin = await pipApi.requestWindow({ width: 420, height: 500 });
      pipWin.document.body.style.cssText =
        'margin:0;padding:16px;background:#0b0e14;color:#f1f5f9;font-family:Inter,system-ui,sans-serif;line-height:1.5;';
      const content = latestAssistant?.content || 'Start a live session or ask a question in InSync to mirror answers here.';
      pipWin.document.body.innerHTML = `<div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;font-size:12px;color:#818cf8;font-weight:600;">● InSync Floating HUD · ${mode.name}</div><div style="white-space:pre-wrap;font-size:13px;color:#e2e8f0;">${content.replace(/</g, '&lt;')}</div>`;
    } catch {
      setPipNote('Pop-out window was blocked or dismissed.');
      setTimeout(() => setPipNote(null), 2500);
    }
  };

  return (
    <aside
      aria-label="InSync Floating Copilot Overlay"
      className={`fixed z-50 rounded-2xl glass-panel animate-float-in flex flex-col overflow-hidden ${
        stealthMode ? 'stealth-ring' : ''
      }`}
      style={{
        right: `${pos.x}px`,
        bottom: `${pos.y}px`,
        width: compact ? '340px' : 'min(500px, calc(100vw - 24px))',
        maxHeight: compact ? '120px' : 'min(580px, calc(100vh - 48px))',
        opacity,
      }}
    >
      {/* Drag Header */}
      <div
        onPointerDown={(e) => {
          dragRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            origX: pos.x,
            origY: pos.y,
          };
        }}
        className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b cursor-grab active:cursor-grabbing select-none"
        style={{ borderColor: 'var(--border-subtle)', background: 'rgba(255,255,255,0.02)' }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <GripHorizontal className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${sessionActive ? 'animate-live-dot' : ''}`}
            style={{ background: sessionActive ? 'var(--accent-emerald)' : 'var(--accent-indigo)' }}
          />
          <span className="text-xs font-semibold truncate">InSync Overlay</span>
          <span
            className="text-[10px] font-mono px-1.5 py-0.5 rounded-md shrink-0"
            style={{ background: 'var(--bg-input)', color: mode.color, border: '1px solid var(--border-subtle)' }}
          >
            {mode.badge}
          </span>
          {sessionActive && (
            <span className="text-[10px] font-mono shrink-0" style={{ color: 'var(--text-muted)' }}>
              {formatClock(sessionMs)}
            </span>
          )}
          {stealthMode && (
            <span
              className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-md shrink-0"
              style={{ background: 'rgba(52,211,153,0.12)', color: 'var(--accent-emerald)' }}
              title="In-app visual indicator only on web (OS screen-share exclusion requires a desktop app)"
            >
              <EyeOff className="w-2.5 h-2.5" />
              Stealth (UI)
            </span>
          )}
          {onOpenProviders && (
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onOpenProviders}
              title={isLiveProvider ? `Connected to ${providerLabel}` : 'Click to connect a live AI key'}
              className="hidden sm:inline-flex items-center gap-1 text-[9.5px] font-mono px-1.5 py-0.5 rounded-md border shrink-0 cursor-pointer hover:bg-white/10"
              style={{
                borderColor: isLiveProvider ? 'rgba(52,211,153,0.35)' : 'rgba(245,158,11,0.35)',
                color: isLiveProvider ? 'var(--accent-emerald)' : '#FBBF24',
                background: isLiveProvider ? 'rgba(52,211,153,0.08)' : 'rgba(245,158,11,0.08)',
              }}
            >
              {isLiveProvider ? providerLabel : 'Connect Key'}
            </button>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0" onPointerDown={(e) => e.stopPropagation()}>
          <input
            type="range"
            min={0.55}
            max={1}
            step={0.05}
            value={opacity}
            onChange={(e) => onOpacityChange(Number(e.target.value))}
            title="Overlay opacity"
            aria-label="Overlay opacity"
            className="w-12 accent-indigo-400 cursor-pointer hidden sm:block"
          />
          <button
            type="button"
            onClick={handlePopoutPiP}
            title="Pop out floating window (Document PiP)"
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setCompact((v) => !v)}
            title={compact ? 'Expand overlay' : 'Collapse overlay'}
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            {compact ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Hide overlay (Ctrl/Cmd + B)"
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {pipNote && (
        <div className="px-3.5 py-1.5 text-[11px] bg-indigo-500/15 text-indigo-300 border-b border-indigo-400/20">
          {pipNote}
        </div>
      )}

      {/* Quick Actions Row */}
      <div className="flex items-center gap-1.5 px-3 py-2 overflow-x-auto custom-scroll border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <button
          type="button"
          onClick={onCaptureScreen}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium shrink-0 border transition-colors cursor-pointer hover:bg-white/10"
          style={{ borderColor: 'var(--border-strong)', color: 'var(--accent-cyan)', background: 'var(--bg-input)' }}
        >
          <Camera className="w-3 h-3" />
          Snap
        </button>
        {enabledActions.map((act) => (
          <button
            key={act.id}
            type="button"
            disabled={isGenerating}
            onClick={() => onAsk(act.instruction, act.label)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium shrink-0 border transition-colors cursor-pointer hover:bg-white/10 disabled:opacity-50"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)', background: 'var(--bg-input)' }}
          >
            <Sparkles className="w-2.5 h-2.5" style={{ color: 'var(--accent-indigo)' }} />
            {act.label}
          </button>
        ))}
      </div>

      {!compact && (
        <>
          {/* Response Stream Area */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto custom-scroll p-3.5 space-y-3 min-h-[160px]">
            {messages.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <div
                  className="w-10 h-10 rounded-xl mx-auto flex items-center justify-center"
                  style={{ background: 'var(--bg-active)', color: 'var(--accent-indigo)' }}
                >
                  <Sparkles className="w-5 h-5" />
                </div>
                <p className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                  Floating HUD ready
                </p>
                <p className="text-[11px] max-w-[260px] mx-auto" style={{ color: 'var(--text-muted)' }}>
                  Tap a quick action above, press <span className="kbd-pill">Ctrl+H</span> to analyze your screen, or type <span className="kbd-pill">/</span> for skills.
                </p>
              </div>
            ) : (
              messages.slice(-4).map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-xl p-3 text-xs border ${msg.role === 'user' ? 'ml-6' : ''}`}
                  style={{
                    background: msg.role === 'user' ? 'var(--bg-active)' : 'var(--bg-elevated)',
                    borderColor: msg.role === 'user' ? 'var(--border-accent)' : 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: msg.role === 'user' ? 'var(--accent-indigo)' : 'var(--accent-cyan)' }}>
                        {msg.role === 'user' ? msg.promptLabel || 'You' : msg.autoTriggered ? 'Auto Answer' : 'InSync'}
                      </span>
                      {msg.source && (
                        <span
                          className="text-[10px] px-1.5 py-0.5 rounded font-medium"
                          style={{ background: 'var(--bg-input)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}
                        >
                          {msg.source}
                        </span>
                      )}
                    </div>
                    {(() => {
                      const isSim = Boolean(msg.isSimulated || msg.latency?.isSimulated);
                      if (msg.role === 'assistant' && isSim) {
                        return (
                          <span className="inline-flex items-center gap-1 text-[9.5px] font-mono px-1.5 py-0.5 rounded border border-amber-400/30 bg-amber-500/10 text-amber-300">
                            Simulated Preview
                          </span>
                        );
                      }
                      if (msg.latency && !isSim) {
                        const metric =
                          msg.latency.streamed && typeof msg.latency.ttftMs === 'number'
                            ? `TTFT ${msg.latency.ttftMs}ms`
                            : `Response ${msg.latency.totalMs}ms`;
                        return (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono" style={{ color: 'var(--accent-emerald)' }}>
                            <Zap className="w-2.5 h-2.5" />
                            {metric}
                          </span>
                        );
                      }
                      return null;
                    })()}
                  </div>
                  {msg.role === 'assistant' ? (
                    <RichContent content={msg.content} />
                  ) : (
                    <p className="m-0 text-xs" style={{ color: 'var(--text-primary)' }}>
                      {msg.content}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Skill Autocomplete Dropdown */}
          {showSkills && matchingSkills.length > 0 && (
            <div
              className="mx-3 mb-1 rounded-xl border p-1.5 space-y-0.5"
              style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-strong)' }}
            >
              {matchingSkills.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setInput(`/${s.command} `);
                    setShowSkills(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer flex items-center justify-between gap-2"
                >
                  <span className="text-xs font-mono" style={{ color: 'var(--accent-cyan)' }}>
                    /{s.command}
                  </span>
                  <span className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                    {s.description}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Prompt Bar */}
          <div className="p-2.5 border-t flex items-center gap-2" style={{ borderColor: 'var(--border-subtle)' }}>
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
              placeholder="Ask anything or type / for skills…"
              className="flex-1 bg-transparent text-xs px-2.5 py-2 rounded-xl border focus:outline-none"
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
