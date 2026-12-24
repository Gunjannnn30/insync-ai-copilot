import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  ChevronRight,
  Ghost,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import type { CalendarEvent, MeetingRecord, PersonaMode, SettingsTab } from '../types';
import { BrandLogo } from './BrandLogo';

interface HomeLauncherProps {
  meetings: MeetingRecord[];
  calendar: CalendarEvent[];
  calendarConnected: boolean;
  stealthMode: boolean;
  activeMode: PersonaMode;
  onToggleStealth: () => void;
  onStartLive: (modeId?: string, title?: string) => void;
  onOpenMeeting: (id: string) => void;
  onOpenCalendar: () => void;
  onOpenSettings: (tab?: SettingsTab) => void;
  onToggleOverlay: () => void;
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
  return new Date(iso)
    .toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })
    .toLowerCase();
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
  onOpenMeeting,
  onOpenCalendar,
  onOpenSettings,
  onToggleOverlay,
  onRefresh,
  isLiveProvider = false,
  isGuest = false,
}: HomeLauncherProps) {
  const [filter, setFilter] = useState<'all' | 'system-design' | 'tech-interview' | 'sales'>('all');
  const [showOnboarding, setShowOnboarding] = useState(true);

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

  return (
    <div className="animate-float-in">
      {/* Upper Header Deck (matches Natively's elevated dark top canvas) */}
      <section
        className="border-b px-5 sm:px-10 pt-8 pb-9"
        style={{ background: 'var(--bg-header)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="max-w-[1140px] mx-auto space-y-6">
          {/* Launcher Title Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-3.5">
                <h1 className="text-3xl sm:text-[34px] font-bold tracking-tight m-0 leading-none">
                  My InSync
                </h1>
                <button
                  type="button"
                  onClick={onRefresh}
                  title="Refresh local vault"
                  aria-label="Refresh meetings"
                  className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <RefreshCw className="w-[18px] h-[18px]" />
                </button>

              {/* Ghost Detectable / Undetectable Toggle Pill */}
              <button
                type="button"
                onClick={onToggleStealth}
                role="switch"
                aria-checked={stealthMode}
                title={
                  stealthMode
                    ? 'In-app stealth indicator only on web (OS screen-share hiding requires the optional desktop wrapper)'
                    : 'In-app privacy indicator (web browsers cannot hide tabs from OS screen sharing)'
                }
                className="inline-flex items-center gap-2.5 pl-3 pr-2 py-1.5 rounded-full border text-[13px] font-medium transition-all cursor-pointer"
                style={{
                  background: stealthMode ? 'rgba(52, 211, 153, 0.12)' : 'var(--bg-input)',
                  borderColor: stealthMode ? 'rgba(52, 211, 153, 0.4)' : 'var(--border-strong)',
                  color: stealthMode ? 'var(--accent-emerald)' : 'var(--text-secondary)',
                }}
              >
                <Ghost className="w-4 h-4" />
                <span>{stealthMode ? 'Undetectable' : 'Detectable'}</span>
                <span
                  className="w-9 h-5 rounded-full relative inline-flex items-center transition-colors p-0.5"
                  style={{
                    background: stealthMode ? '#10B981' : 'var(--toggle-off-bg)',
                  }}
                >
                  <span
                    className="w-4 h-4 rounded-full bg-white shadow transition-transform duration-200"
                    style={{
                      transform: stealthMode ? 'translateX(16px)' : 'translateX(0)',
                    }}
                  />
                </span>
              </button>
              </div>
              <p className="text-xs m-0 pl-0.5" style={{ color: 'var(--text-muted)' }}>
                {isGuest ? 'Guest demo workspace · ' : ''}
                {meetings.length} meeting{meetings.length === 1 ? '' : 's'} ({meetings.filter((m) => m.isSample).length} sample) · Browser localStorage (unencrypted) ·{' '}
                {isLiveProvider ? 'Live AI connected' : 'No AI key connected'}
              </p>
            </div>

            {/* Signature Luminous Start CTA */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onToggleOverlay}
                className="hidden md:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-medium border cursor-pointer hover:bg-white/10 transition-colors"
                style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
              >
                <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                Overlay HUD
              </button>
              <button
                type="button"
                onClick={() => onStartLive(activeMode.id)}
                className="start-pill-btn inline-flex items-center gap-2.5 pl-4 pr-6 py-2.5 rounded-full text-[15px] font-semibold cursor-pointer"
              >
                <span className="w-6 h-6 rounded-full bg-white/95 flex items-center justify-center shadow-sm">
                  <BrandLogo size={20} />
                </span>
                Start InSync
              </button>
            </div>
          </div>

          {/* Dual Atmospheric Hero Banners (matches original 2-column proportion) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Cobalt-Beam Banner */}
            <div className="lg:col-span-8 hero-cobalt-banner rounded-[22px] p-7 sm:p-9 min-h-[218px] flex flex-col items-center justify-center text-center relative overflow-hidden">
              <h2
                className="text-2xl sm:text-[32px] font-semibold tracking-tight m-0"
                style={{ color: '#F3D17A' }}
              >
                Real-time AI Copilot
              </h2>
              <p className="text-sm sm:text-[15px] text-white/90 mt-1.5 m-0">
                Built local-first, bot-free, and ready in <strong className="text-white font-semibold">{activeMode.name}</strong> mode
              </p>
              <div className="mt-4 space-y-1 text-xs sm:text-[13px]" style={{ color: 'rgba(243, 209, 122, 0.92)' }}>
                <div>Mic STT (browser SpeechRecognition) · Tab audio level monitor · Mermaid diagrams</div>
                <div>Keyword local search · BYOK via stateless /api/chat proxy or local Ollama</div>
              </div>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onOpenSettings('providers')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold cursor-pointer transition-transform hover:-translate-y-0.5 shadow-lg"
                  style={{ background: '#F3D999', color: '#111827' }}
                >
                  <Sparkles className="w-4 h-4" />
                  {isLiveProvider ? 'Manage AI Provider' : 'Connect AI Key'}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenSettings('about')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-medium text-white border border-white/25 bg-white/10 hover:bg-white/20 cursor-pointer transition-colors"
                >
                  About & Skills
                </button>
              </div>
            </div>

            {/* Right Lavender Calendar Banner */}
            <div className="lg:col-span-4 hero-lavender-banner rounded-[22px] p-6 min-h-[218px] flex flex-col items-center justify-between text-center relative overflow-hidden">
              <div className="space-y-3 pt-1">
                <h2 className="text-[19px] sm:text-[20px] font-semibold leading-snug m-0 text-white">
                  {calendarConnected ? 'Your upcoming' : 'Link your calendar to'}
                  <br />
                  <span className="text-violet-200/80 font-medium">
                    {calendarConnected ? 'synced meetings' : 'see upcoming events'}
                  </span>
                </h2>
                <button
                  type="button"
                  onClick={onOpenCalendar}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs sm:text-[13px] font-medium text-white border cursor-pointer transition-colors hover:bg-white/20"
                  style={{ background: 'rgba(255, 255, 255, 0.14)', borderColor: 'rgba(255, 255, 255, 0.24)' }}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  {calendarConnected ? 'Manage calendar' : 'Connect calendar'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Stacked Event Preview Card */}
              {nextEvent && (
                <button
                  type="button"
                  onClick={() => onStartLive(nextEvent.modeId, nextEvent.title)}
                  className="w-full text-left mt-5 rounded-2xl p-3.5 border transition-transform hover:-translate-y-0.5 cursor-pointer relative"
                  style={{
                    background: 'rgba(18, 22, 42, 0.72)',
                    borderColor: 'rgba(255, 255, 255, 0.16)',
                    backdropFilter: 'blur(12px)',
                  }}
                >
                  <div className="text-[13px] font-semibold text-white truncate">
                    {nextEvent.title}
                  </div>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-[11px] font-medium text-sky-300">
                      {nextEvent.dateLabel} at {nextEvent.startTime}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className="w-5 h-5 rounded-full bg-indigo-400 text-[9px] font-bold text-slate-950 flex items-center justify-center ring-1 ring-slate-900">
                        M
                      </span>
                      <span className="w-5 h-5 rounded-full bg-sky-300 text-[9px] font-bold text-slate-950 flex items-center justify-center ring-1 ring-slate-900">
                        U
                      </span>
                    </div>
                  </div>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Lower Chronological Meeting Feed (clean OLED black-charcoal list) */}
      <section className="px-5 sm:px-10 py-8 pb-16">
        <div className="max-w-[1140px] mx-auto space-y-6">
          {/* Concise First-Time Reality Check Banner */}
          {showOnboarding && (
            <div
              className="rounded-2xl p-4 border grid grid-cols-1 md:grid-cols-3 gap-4 relative text-xs"
              style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
            >
              <div>
                <div className="font-semibold text-emerald-400 mb-1">Works immediately</div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  Sample meetings, Preview demo simulator, Notepad, exports, and keyword search.
                </div>
              </div>
              <div>
                <div className="font-semibold text-sky-400 mb-1">Needs browser permission</div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  Mic STT (Chrome/Edge SpeechRecognition), Tab Audio meter, and Screen Snap.
                </div>
              </div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-amber-300 mb-1">Needs an AI key</div>
                  <div style={{ color: 'var(--text-secondary)' }}>
                    Real live streamed answers & Vision analysis. Add Gemini/Groq/OpenAI/Claude in Settings.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowOnboarding(false)}
                  className="text-[11px] shrink-0 hover:underline cursor-pointer"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* Calm Filter Pill Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all', label: `All (${meetings.length})` },
                { id: 'system-design', label: 'System Design' },
                { id: 'tech-interview', label: 'Coding' },
                { id: 'sales', label: 'Sales' },
              ].map((chip) => {
                const active = filter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setFilter(chip.id as typeof filter)}
                    className="px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer"
                    style={{
                      background: active ? 'var(--bg-active)' : 'transparent',
                      borderColor: active ? 'var(--border-accent)' : 'var(--border-subtle)',
                      color: active ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                    }}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => onOpenSettings('providers')}
              className="text-xs font-medium hover:underline cursor-pointer"
              style={{ color: 'var(--text-muted)' }}
            >
              Configure AI Keys →
            </button>
          </div>

          {grouped.length === 0 ? (
            <div className="text-center py-14 space-y-3">
              <p className="text-sm font-medium m-0" style={{ color: 'var(--text-secondary)' }}>
                No meetings match this filter.
              </p>
              <button
                type="button"
                onClick={() => (filter === 'all' ? onStartLive(activeMode.id) : setFilter('all'))}
                className="start-pill-btn px-5 py-2 rounded-full text-xs font-semibold cursor-pointer"
              >
                {filter === 'all' ? 'Start your first session' : 'Show all meetings'}
              </button>
            </div>
          ) : (
            grouped.map((group) => (
              <div key={group.bucket} className="space-y-1.5">
                <h3
                  className="text-[12.5px] font-medium px-3 pb-1 m-0"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {group.bucket}
                </h3>
                <div className="space-y-0.5">
                  {group.items.map((mtg) => (
                    <button
                      key={mtg.id}
                      type="button"
                      onClick={() => onOpenMeeting(mtg.id)}
                      className="group w-full flex items-center justify-between gap-4 px-3 py-3.5 rounded-xl text-left transition-all cursor-pointer hover:bg-white/[0.045]"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="text-[15px] font-semibold truncate transition-colors group-hover:text-sky-400"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {mtg.title}
                        </span>
                        {mtg.isSample && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/12 text-amber-300 border border-amber-400/25 shrink-0">
                            Sample
                          </span>
                        )}
                        <span
                          className="hidden sm:inline text-[10.5px] px-2 py-0.5 rounded-full border shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
                        >
                          Open notes
                        </span>
                      </span>
                      <span className="flex items-center gap-3.5 shrink-0">
                        <span
                          className="text-[11px] font-mono font-medium px-2.5 py-0.5 rounded-full"
                          style={{
                            background: 'var(--bg-input)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {formatDurationBadge(mtg.durationSec)}
                        </span>
                        <span
                          className="text-[12.5px] font-mono w-[68px] text-right"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {formatTimeOfDay(mtg.date)}
                        </span>
                        <ChevronRight
                          className="w-4 h-4 opacity-0 -translate-x-1 group-hover:opacity-80 group-hover:translate-x-0 transition-all hidden sm:block"
                          style={{ color: 'var(--accent-cyan)' }}
                        />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}

          {/* Clean Subtle Footer linking About & Skills */}
          <footer
            className="pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-xs"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
          >
            <div>
              <strong style={{ color: 'var(--text-secondary)' }}>InSync AI Copilot</strong> · Local-First · Bot-Free · Built by{' '}
              <button
                type="button"
                onClick={() => onOpenSettings('about')}
                className="font-semibold hover:underline cursor-pointer"
                style={{ color: 'var(--accent-cyan)' }}
              >
                Gunjannnn30
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <button type="button" onClick={() => onOpenSettings('knowledge')} className="hover:underline cursor-pointer">
                Local Search
              </button>
              <button type="button" onClick={() => onOpenSettings('profile')} className="hover:underline cursor-pointer">
                Resume & JD Match
              </button>
              <button type="button" onClick={() => onOpenSettings('modes')} className="hover:underline cursor-pointer">
                Modes & Skills
              </button>
              <button type="button" onClick={() => onOpenSettings('about')} className="hover:underline cursor-pointer">
                About & Skills
              </button>
            </div>
          </footer>
        </div>
      </section>
    </div>
  );
}
