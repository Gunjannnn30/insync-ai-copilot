import {
  Activity,
  ArrowUpRight,
  Calendar,
  Clock,
  Layers,
  Mic,
  Play,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { AppSettings, CalendarEvent, MeetingRecord, PersonaMode } from '../../types';
import { formatDuration } from '../../lib/export';

interface CommandHubProps {
  meetings: MeetingRecord[];
  modes: PersonaMode[];
  activeMode: PersonaMode;
  calendar: CalendarEvent[];
  settings: AppSettings;
  usageStats: {
    totalQuestions: number;
    totalTokensEst: number;
    avgTtftMs: number;
    providerCalls: Record<string, number>;
  };
  onStartLive: (modeId?: string, title?: string) => void;
  onOpenMeeting: (meetingId: string) => void;
  onNavigate: (view: 'studio' | 'meetings' | 'knowledge' | 'modes' | 'settings') => void;
  onToggleOverlay: () => void;
}

export function CommandHub({
  meetings,
  modes,
  activeMode,
  calendar,
  settings,
  usageStats,
  onStartLive,
  onOpenMeeting,
  onNavigate,
  onToggleOverlay,
}: CommandHubProps) {
  const providerLabel =
    settings.providers.activeProvider === 'simulation'
      ? 'Instant Preview Engine'
      : settings.providers.activeProvider.toUpperCase();

  return (
    <div className="space-y-6 animate-float-in">
      {/* Hero Launchpad */}
      <section
        className="relative overflow-hidden rounded-3xl glass-panel p-6 sm:p-8"
        style={{ borderColor: 'var(--border-strong)' }}
      >
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full opacity-25 blur-3xl"
          style={{ background: 'var(--gradient-brand)' }}
        />
        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-medium border"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--accent-emerald)' }}
            >
              <span className="w-1.5 h-1.5 rounded-full animate-live-dot" style={{ background: 'var(--accent-emerald)' }} />
              Bot-Free · Local-First · Ready in {providerLabel}
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight m-0 leading-tight">
              Think sharper in every <span className="gradient-text">live conversation.</span>
            </h1>
            <p className="text-sm sm:text-[15px] leading-relaxed m-0" style={{ color: 'var(--text-secondary)' }}>
              Real-time dual-channel transcription, instant Visual Answers with live architecture diagrams, floating overlay HUD, and searchable local RAG memory — zero meeting bots, zero forced cloud retention.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onStartLive(activeMode.id)}
                className="brand-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Start Live Session
              </button>
              <button
                type="button"
                onClick={onToggleOverlay}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-colors cursor-pointer hover:bg-white/10"
                style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
              >
                <Sparkles className="w-4 h-4" style={{ color: 'var(--accent-cyan)' }} />
                Launch Floating HUD
                <span className="kbd-pill hidden sm:inline-flex">Ctrl+B</span>
              </button>
            </div>
          </div>

          {/* Active Profile Mini Card */}
          <div
            className="rounded-2xl p-4 border lg:w-[290px] shrink-0 space-y-3"
            style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Active Copilot Mode
              </span>
              <button
                type="button"
                onClick={() => onNavigate('modes')}
                className="text-[11px] font-medium hover:underline cursor-pointer"
                style={{ color: 'var(--accent-indigo)' }}
              >
                Switch
              </button>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: activeMode.color }} />
                <span className="text-sm font-semibold">{activeMode.name}</span>
              </div>
              <p className="text-xs mt-1 m-0 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {activeMode.description}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
              <div className="rounded-lg px-2.5 py-1.5 border" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}>
                <div style={{ color: 'var(--text-muted)' }}>Auto Answer</div>
                <div className="font-semibold" style={{ color: settings.autoAnswer ? 'var(--accent-emerald)' : 'var(--text-secondary)' }}>
                  {settings.autoAnswer ? 'Armed' : 'Manual'}
                </div>
              </div>
              <div className="rounded-lg px-2.5 py-1.5 border" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}>
                <div style={{ color: 'var(--text-muted)' }}>Length</div>
                <div className="font-semibold capitalize">{settings.answerLength}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Stats Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { label: 'Avg TTFT Latency', value: `${usageStats.avgTtftMs}ms`, sub: 'Sub-500ms target', icon: Zap, color: 'var(--accent-emerald)' },
          { label: 'Meetings Indexed', value: `${meetings.length}`, sub: 'Local RAG searchable', icon: ShieldCheck, color: 'var(--accent-cyan)' },
          { label: 'Copilot Assists', value: `${usageStats.totalQuestions}`, sub: `~${(usageStats.totalTokensEst / 1000).toFixed(1)}k est tokens`, icon: Activity, color: 'var(--accent-indigo)' },
          { label: 'Persona Modes', value: `${modes.length}`, sub: 'Built-in + custom', icon: Layers, color: 'var(--accent-violet)' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="glass-card rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                  {stat.label}
                </span>
                <Icon className="w-4 h-4" style={{ color: stat.color }} />
              </div>
              <div className="text-2xl font-bold font-mono tracking-tight">{stat.value}</div>
              <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                {stat.sub}
              </div>
            </div>
          );
        })}
      </section>

      {/* Main Split Grid: Upcoming Calendar + Recent Meetings */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Upcoming Calendar */}
        <section className="xl:col-span-5 glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold flex items-center gap-2 m-0">
              <Calendar className="w-4 h-4" style={{ color: 'var(--accent-cyan)' }} />
              Upcoming Calendar
            </h2>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full border" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
              Auto-Mode Sync
            </span>
          </div>
          <div className="space-y-2.5">
            {calendar.map((evt) => {
              const mode = modes.find((m) => m.id === evt.modeId) ?? activeMode;
              return (
                <div
                  key={evt.id}
                  className="rounded-xl p-3.5 border transition-colors hover:bg-white/[0.04] flex items-center justify-between gap-3"
                  style={{ background: 'var(--bg-elevated)', borderColor: evt.status === 'live' ? 'var(--border-accent)' : 'var(--border-subtle)' }}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      {evt.status === 'live' && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                          NOW
                        </span>
                      )}
                      <span className="text-[13px] font-semibold truncate">{evt.title}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3" />
                        {evt.startTime}–{evt.endTime}
                      </span>
                      <span>{evt.platform}</span>
                      <span style={{ color: mode.color }}>{mode.badge}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartLive(evt.modeId, evt.title)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium shrink-0 border cursor-pointer transition-colors hover:bg-white/10"
                    style={{
                      background: evt.status === 'live' ? 'var(--bg-active)' : 'var(--bg-input)',
                      borderColor: evt.status === 'live' ? 'var(--border-accent)' : 'var(--border-strong)',
                      color: evt.status === 'live' ? 'var(--accent-indigo)' : 'var(--text-primary)',
                    }}
                  >
                    <Mic className="w-3 h-3" />
                    Prep
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent Meetings */}
        <section className="xl:col-span-7 glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold m-0">Recent Meetings & Notes</h2>
            <button
              type="button"
              onClick={() => onNavigate('meetings')}
              className="inline-flex items-center gap-1 text-xs font-medium cursor-pointer hover:underline"
              style={{ color: 'var(--accent-indigo)' }}
            >
              View archive
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-2.5">
            {meetings.slice(0, 4).map((mtg) => {
              const mode = modes.find((m) => m.id === mtg.modeId);
              const openTasks = mtg.actionItems.filter((a) => !a.done).length;
              return (
                <button
                  key={mtg.id}
                  type="button"
                  onClick={() => onOpenMeeting(mtg.id)}
                  className="w-full text-left rounded-xl p-4 border glass-card-hover cursor-pointer space-y-2"
                  style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold truncate">{mtg.title}</div>
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        <span>{new Date(mtg.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                        <span>·</span>
                        <span className="font-mono">{formatDuration(mtg.durationSec)}</span>
                        {mode && (
                          <>
                            <span>·</span>
                            <span style={{ color: mode.color }}>{mode.name}</span>
                          </>
                        )}
                      </div>
                    </div>
                    {openTasks > 0 && (
                      <span
                        className="text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0"
                        style={{ background: 'rgba(251, 191, 36, 0.14)', color: 'var(--accent-amber)' }}
                      >
                        {openTasks} open
                      </span>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed m-0 line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                    {mtg.summary}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
