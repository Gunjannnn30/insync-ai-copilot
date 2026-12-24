import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  ChevronRight,
  Eye,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react';
import type { CalendarEvent, MeetingRecord, PersonaMode, SettingsTab } from '../types';

interface HomeLauncherProps {
  meetings: MeetingRecord[];
  calendar: CalendarEvent[];
  calendarConnected: boolean;
  stealthMode: boolean;
  activeMode: PersonaMode;
  onToggleStealth: () => void;
  onStartLive: (modeId?: string, title?: string) => void;
  onChooseCapture?: () => void;
  onOpenMeeting: (id: string) => void;
  onOpenCalendar: () => void;
  onOpenSettings: (tab?: SettingsTab) => void;
  onToggleOverlay: () => void;
  onOpenFloatingOverlay?: () => void;
  floatingWindowOpen?: boolean;
  onRefresh: () => void;
  isLiveProvider?: boolean;
  isGuest?: boolean;
}

function formatDurationBadge(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function formatTimeOfDay(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function getDateBucket(iso: string): 'Today' | 'Yesterday' | 'Earlier' {
  const d = new Date(iso);
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startYesterday = startToday - 86400000;
  const t = d.getTime();
  if (t >= startToday) return 'Today';
  if (t >= startYesterday) return 'Yesterday';
  return 'Earlier';
}

export function HomeLauncher({
  meetings,
  calendar,
  calendarConnected,
  stealthMode,
  activeMode,
  onToggleStealth,
  onStartLive,
  onChooseCapture,
  onOpenMeeting,
  onOpenCalendar,
  onOpenSettings,
  onToggleOverlay,
  onOpenFloatingOverlay,
  floatingWindowOpen = false,
  onRefresh,
  isLiveProvider = false,
  isGuest = false,
}: HomeLauncherProps) {
  const [filter, setFilter] = useState<'all' | 'system-design' | 'tech-interview' | 'sales'>('all');
  const [showChecklist, setShowChecklist] = useState(true);
  const [showMoreInfo, setShowMoreInfo] = useState(false);

  const filteredMeetings = useMemo(() => {
    if (filter === 'all') return meetings;
    return meetings.filter((m) => m.modeId === filter);
  }, [meetings, filter]);

  const grouped = (['Today', 'Yesterday', 'Earlier'] as const)
    .map((bucket) => ({
      bucket,
      items: filteredMeetings.filter((m) => getDateBucket(m.date) === bucket),
    }))
    .filter((g) => g.items.length > 0);

  const nextEvent = calendar[0];
  const sampleCount = meetings.filter((m) => m.isSample).length;

  return (
    <div className="animate-float-in">
      {/* Focused Upper Deck */}
      <section
        className="border-b px-4 sm:px-10 pt-6 sm:pt-8 pb-8 sm:pb-10"
        style={{ background: 'var(--bg-header)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="max-w-[1060px] mx-auto space-y-7">
          {/* Title & Primary Action */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight m-0 leading-none">
                My InSync
              </h1>
              <button
                type="button"
                onClick={onRefresh}
                title="Refresh local meetings"
                aria-label="Refresh meetings"
                className="p-1.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onOpenSettings('providers')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border cursor-pointer hover:bg-white/8 transition-colors"
                style={{
                  background: 'var(--bg-input)',
                  borderColor: isLiveProvider ? 'rgba(52,211,153,0.3)' : 'var(--border-subtle)',
                  color: isLiveProvider ? 'var(--accent-emerald)' : 'var(--text-secondary)',
                }}
                title="Configure AI provider"
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: isLiveProvider ? 'var(--accent-emerald)' : 'var(--accent-amber)' }}
                />
                {isLiveProvider ? 'AI connected' : 'Preview mode'}
              </button>

              <button
                type="button"
                onClick={onToggleStealth}
                role="switch"
                aria-checked={stealthMode}
                title="Web browsers cannot hide tabs from OS screen sharing. This toggles the in-app stealth indicator only."
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border cursor-pointer hover:bg-white/8 transition-colors"
                style={{
                  background: 'var(--bg-input)',
                  borderColor: stealthMode ? 'rgba(52,211,153,0.35)' : 'var(--border-subtle)',
                  color: stealthMode ? 'var(--accent-emerald)' : 'var(--text-muted)',
                }}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{stealthMode ? 'Stealth indicator' : 'Visible in share'}</span>
              </button>
            </div>

            {/* One Clear Primary Action */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onToggleOverlay}
                title="In-page panel (visible inside this browser tab only)"
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium border cursor-pointer hover:bg-white/8 transition-colors"
                style={{ background: 'transparent', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
              >
                In-page panel
              </button>
              {onOpenFloatingOverlay && (
                <button
                  type="button"
                  onClick={onOpenFloatingOverlay}
                  title="Open separate Chromium PiP (or Electron) floating window beside other apps"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border cursor-pointer hover:bg-white/8 transition-colors"
                  style={{
                    background: floatingWindowOpen ? 'rgba(52,211,153,0.12)' : 'transparent',
                    borderColor: floatingWindowOpen ? 'rgba(52,211,153,0.35)' : 'var(--border-strong)',
                    color: floatingWindowOpen ? 'var(--accent-emerald)' : 'var(--text-primary)',
                  }}
                >
                  {floatingWindowOpen ? 'Floating open' : 'Open floating overlay'}
                </button>
              )}
              <button
                type="button"
                onClick={() => onStartLive(activeMode.id)}
                className="start-pill-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Start session
              </button>
            </div>
          </div>

          {/* Quiet Dual Hero */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Primary Spotlight Card — One Sentence, One Action */}
            <div className="lg:col-span-8 hero-cobalt-banner rounded-2xl p-6 sm:p-10 min-h-[188px] flex flex-col items-start justify-center relative overflow-hidden">
              <h2 className="text-2xl sm:text-[28px] font-semibold tracking-tight m-0 text-white">
                Ready for your next call.
              </h2>
              <p className="text-sm text-blue-100/80 mt-2 mb-6 max-w-md leading-relaxed">
                Live notes and answers in <strong className="text-white font-medium">{activeMode.name}</strong> mode — no bots in the meeting.
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onStartLive(activeMode.id)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer transition-transform hover:-translate-y-0.5 bg-white text-slate-950"
                >
                  Start session
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenSettings('providers')}
                  className="px-4 py-2.5 rounded-full text-sm font-medium text-white/90 hover:text-white cursor-pointer transition-colors"
                >
                  {isLiveProvider ? 'AI settings' : 'Connect AI key'}
                </button>
              </div>
            </div>

            {/* Secondary Schedule Card */}
            <div className="lg:col-span-4 rounded-2xl p-6 min-h-[196px] flex flex-col justify-between border" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold m-0">Schedule</h2>
                  <p className="text-xs mt-1 m-0" style={{ color: 'var(--text-muted)' }}>
                    {calendarConnected ? 'Local .ics events' : 'Import an .ics file'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenCalendar}
                  className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border cursor-pointer hover:bg-white/8"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  Manage
                </button>
              </div>

              {nextEvent ? (
                <button
                  type="button"
                  onClick={() => onStartLive(nextEvent.modeId, nextEvent.title)}
                  className="w-full text-left mt-5 pt-4 border-t cursor-pointer group"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div className="text-sm font-medium truncate group-hover:text-sky-400 transition-colors">
                    {nextEvent.title}
                  </div>
                  <div className="text-xs mt-1 flex items-center justify-between" style={{ color: 'var(--text-muted)' }}>
                    <span>{nextEvent.dateLabel} · {nextEvent.startTime}</span>
                    <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </button>
              ) : (
                <p className="text-xs m-0 pt-4 border-t" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
                  No upcoming events added.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Lower Meeting Archive Feed */}
      <section className="px-4 sm:px-10 py-7 pb-24">
        <div className="max-w-[1060px] mx-auto space-y-6">
          {/* Dismissible 3-Step First-Run Checklist */}
          {showChecklist && (
            <div
              className="rounded-xl px-4 py-3.5 border flex flex-col gap-2.5"
              style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
                  <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>Quick setup</span>
                  <button
                    type="button"
                    onClick={() => onOpenSettings('providers')}
                    className="inline-flex items-center gap-1.5 cursor-pointer hover:underline"
                    style={{ color: isLiveProvider ? 'var(--accent-emerald)' : 'var(--text-secondary)' }}
                  >
                    <span className="font-mono text-[11px] opacity-70">1.</span>
                    {isLiveProvider ? 'Provider connected' : 'Choose AI provider'}
                  </button>
                  <button
                    type="button"
                    onClick={() => (onChooseCapture ? onChooseCapture() : onStartLive(activeMode.id))}
                    className="inline-flex items-center gap-1.5 cursor-pointer hover:underline"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <span className="font-mono text-[11px] opacity-70">2.</span>
                    Choose capture method
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartLive(activeMode.id)}
                    className="inline-flex items-center gap-1.5 cursor-pointer hover:underline"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <span className="font-mono text-[11px] opacity-70">3.</span>
                    Start session
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowMoreInfo((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs cursor-pointer hover:underline"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Learn more
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showMoreInfo ? 'rotate-180' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowChecklist(false)}
                    aria-label="Dismiss quick setup"
                    className="p-1 rounded hover:bg-white/10 cursor-pointer"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              {showMoreInfo && (
                <div
                  className="pt-2.5 border-t grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
                >
                  <div><strong style={{ color: 'var(--text-secondary)' }}>Works immediately:</strong> Sample meetings, preview simulator, notes, `.ics` import, and keyword search.</div>
                  <div><strong style={{ color: 'var(--text-secondary)' }}>Browser permissions:</strong> Speech recognition (microphone only), tab audio level meter, and screen snap.</div>
                  <div><strong style={{ color: 'var(--text-secondary)' }}>Privacy note:</strong> Data is stored unencrypted in `localStorage`. BYOK requests route through `/api/chat`; Ollama stays local.</div>
                </div>
              )}
            </div>
          )}

          {/* Feed Filter Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1">
              {[
                { id: 'all', label: 'All' },
                { id: 'system-design', label: 'System Design' },
                { id: 'tech-interview', label: 'Coding' },
                { id: 'sales', label: 'Sales' },
              ].map((f) => {
                const active = filter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id as typeof filter)}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors"
                    style={{
                      background: active ? 'var(--bg-active)' : 'transparent',
                      color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                    }}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {isGuest ? 'Guest workspace · ' : ''}
              {meetings.length} total{sampleCount > 0 ? ` (${sampleCount} sample)` : ''}
            </span>
          </div>

          {/* Chronological Feed */}
          {grouped.length === 0 ? (
            <div className="text-center py-16 text-sm" style={{ color: 'var(--text-muted)' }}>
              No meetings in this view yet.
            </div>
          ) : (
            <div className="space-y-7">
              {grouped.map(({ bucket, items }) => (
                <div key={bucket} className="space-y-1.5">
                  <div className="px-2 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    {bucket}
                  </div>
                  <div className="divide-y rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-card)' }}>
                    {items.map((mtg) => (
                      <button
                        key={mtg.id}
                        type="button"
                        onClick={() => onOpenMeeting(mtg.id)}
                        className="w-full text-left px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-white/[0.04] transition-colors cursor-pointer group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-sm font-medium truncate group-hover:text-sky-400 transition-colors">
                            {mtg.title}
                          </span>
                          {mtg.isSample && (
                            <span
                              className="text-[11px] font-medium px-2 py-0.5 rounded-md shrink-0"
                              style={{ background: 'rgba(243,201,105,0.12)', color: 'var(--accent-amber)' }}
                            >
                              Sample
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4 shrink-0 text-xs" style={{ color: 'var(--text-muted)' }}>
                          <span className="font-mono tabular-nums">{formatDurationBadge(mtg.durationSec)}</span>
                          <span className="hidden sm:inline w-16 text-right tabular-nums">{formatTimeOfDay(mtg.date)}</span>
                          <ChevronRight className="w-4 h-4 opacity-40 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Minimal Footer */}
          <footer className="pt-8 border-t flex flex-wrap items-center justify-between gap-4 text-xs" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
            <span>InSync · Local browser storage (unencrypted)</span>
            <div className="flex items-center gap-5">
              <button type="button" onClick={() => onOpenSettings('knowledge')} className="hover:underline cursor-pointer">
                Keyword Search
              </button>
              <button type="button" onClick={() => onOpenSettings('modes')} className="hover:underline cursor-pointer">
                Modes
              </button>
              <button type="button" onClick={() => onOpenSettings('providers')} className="hover:underline cursor-pointer">
                Providers
              </button>
              <button type="button" onClick={() => onOpenSettings('about')} className="hover:underline cursor-pointer">
                About
              </button>
            </div>
          </footer>
        </div>
      </section>
    </div>
  );
}
