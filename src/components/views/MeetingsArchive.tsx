import { useMemo, useState } from 'react';
import {
  Check,
  CheckSquare,
  ChevronDown,
  Copy,
  Download,
  Mail,
  MoreHorizontal,
  Search,
  Square,
  Trash2,
  Users,
} from 'lucide-react';
import type { MeetingRecord, PersonaMode } from '../../types';
import { draftFollowUpEmail, formatClock, formatDuration, meetingToMarkdown, meetingToText } from '../../lib/export';
import { downloadTextFile } from '../../lib/storage';
import { RichContent } from '../RichContent';

interface MeetingsArchiveProps {
  meetings: MeetingRecord[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onToggleTask: (meetingId: string, taskId: string) => void;
  onDeleteMeeting: (meetingId: string) => void;
  modes: PersonaMode[];
  userName: string;
}

export function MeetingsArchive({
  meetings,
  selectedId,
  onSelect,
  onToggleTask,
  onDeleteMeeting,
  modes,
  userName,
}: MeetingsArchiveProps) {
  const [search, setSearch] = useState('');
  const [detailTab, setDetailTab] = useState<'summary' | 'transcript' | 'email'>('summary');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return meetings;
    return meetings.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.summary.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q)) ||
        m.transcript.some((t) => t.text.toLowerCase().includes(q))
    );
  }, [meetings, search]);

  const active = filtered.find((m) => m.id === selectedId) ?? filtered[0] ?? null;
  const activeMode = modes.find((m) => m.id === active?.modeId);

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 animate-float-in">
      {/* Left List */}
      <aside className="xl:col-span-4 glass-card rounded-2xl p-4 space-y-3 h-fit xl:max-h-[calc(100vh-140px)] flex flex-col">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl border" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}>
          <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search meetings, tags, transcripts…"
            className="flex-1 bg-transparent text-xs focus:outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
        </div>
        <div className="space-y-2 overflow-y-auto custom-scroll pr-1">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              No matching meetings found.
            </div>
          ) : (
            filtered.map((mtg) => {
              const mode = modes.find((m) => m.id === mtg.modeId);
              const isSelected = active?.id === mtg.id;
              return (
                <button
                  key={mtg.id}
                  type="button"
                  onClick={() => onSelect(mtg.id)}
                  className="w-full text-left rounded-xl p-3.5 border transition-colors cursor-pointer space-y-1.5"
                  style={{
                    background: isSelected ? 'var(--bg-active)' : 'var(--bg-elevated)',
                    borderColor: isSelected ? 'var(--border-accent)' : 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[13px] font-semibold leading-snug truncate">{mtg.title}</div>
                    {mtg.isSample && (
                      <span
                        className="text-[10px] font-medium px-1.5 py-0.5 rounded shrink-0"
                        style={{ background: 'rgba(243,201,105,0.14)', color: 'var(--accent-amber)' }}
                      >
                        Sample
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    <span>{new Date(mtg.date).toLocaleDateString()}</span>
                    <span className="font-mono">{formatDuration(mtg.durationSec)}</span>
                    {mode && <span style={{ color: mode.color }}>{mode.badge}</span>}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Right Detail Pane */}
      <section className="xl:col-span-8 glass-card rounded-2xl p-5 sm:p-6 space-y-5">
        {!active ? (
          <div className="py-20 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
            Select a meeting to inspect notes, decisions, transcript, and exports.
          </div>
        ) : (
          <>
            <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {activeMode && (
                    <span
                      className="text-[11px] font-medium px-2 py-0.5 rounded-md"
                      style={{ color: activeMode.color, background: 'var(--bg-input)' }}
                    >
                      {activeMode.name}
                    </span>
                  )}
                  {active.isSample && (
                    <span
                      className="text-[11px] font-medium px-2 py-0.5 rounded-md"
                      style={{ background: 'rgba(243,201,105,0.14)', color: 'var(--accent-amber)' }}
                    >
                      Sample record
                    </span>
                  )}
                  <span className="text-xs font-mono tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {new Date(active.date).toLocaleDateString()} · {formatDuration(active.durationSec)}
                  </span>
                </div>
                <h2 className="text-xl font-bold m-0">{active.title}</h2>
                <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  <Users className="w-3.5 h-3.5" />
                  {active.participants.join(', ')}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 relative">
                {/* Grouped Export Menu */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => { setExportOpen((v) => !v); setMenuOpen(false); setConfirmDelete(false); }}
                    className="brand-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                  {exportOpen && (
                    <div
                      className="absolute right-0 mt-1.5 w-36 rounded-xl border p-1 z-20 shadow-xl"
                      style={{ background: 'var(--bg-overlay-solid)', borderColor: 'var(--border-strong)' }}
                    >
                      <button
                        type="button"
                        onClick={() => { downloadTextFile(`${active.id}.md`, meetingToMarkdown(active, activeMode), 'text/markdown'); setExportOpen(false); }}
                        className="w-full text-left px-3 py-1.5 rounded-lg text-xs hover:bg-white/10 cursor-pointer"
                      >
                        Markdown (.md)
                      </button>
                      <button
                        type="button"
                        onClick={() => { downloadTextFile(`${active.id}.json`, JSON.stringify(active, null, 2), 'application/json'); setExportOpen(false); }}
                        className="w-full text-left px-3 py-1.5 rounded-lg text-xs hover:bg-white/10 cursor-pointer"
                      >
                        JSON (.json)
                      </button>
                      <button
                        type="button"
                        onClick={() => { downloadTextFile(`${active.id}.txt`, meetingToText(active)); setExportOpen(false); }}
                        className="w-full text-left px-3 py-1.5 rounded-lg text-xs hover:bg-white/10 cursor-pointer"
                      >
                        Plain text (.txt)
                      </button>
                    </div>
                  )}
                </div>

                {/* Overflow Menu with Safe Delete Confirmation */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => { setMenuOpen((v) => !v); setExportOpen(false); setConfirmDelete(false); }}
                    aria-label="More meeting actions"
                    title="More actions"
                    className="p-1.5 rounded-lg border cursor-pointer hover:bg-white/10"
                    style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                  {menuOpen && (
                    <div
                      className="absolute right-0 mt-1.5 w-48 rounded-xl border p-1.5 z-20 shadow-xl space-y-1"
                      style={{ background: 'var(--bg-overlay-solid)', borderColor: 'var(--border-strong)' }}
                    >
                      {!confirmDelete ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(true)}
                          className="w-full text-left inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete meeting…
                        </button>
                      ) : (
                        <div className="p-2 space-y-2">
                          <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                            Remove permanently from localStorage?
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteMeeting(active.id);
                                setMenuOpen(false);
                                setConfirmDelete(false);
                              }}
                              className="flex-1 py-1 rounded-lg text-[11px] font-semibold bg-rose-500 text-white cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(false)}
                              className="flex-1 py-1 rounded-lg text-[11px] border cursor-pointer"
                              style={{ borderColor: 'var(--border-subtle)' }}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </header>

            <div role="tablist" aria-label="Meeting detail views" className="flex items-center gap-2 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              {[
                { id: 'summary', label: 'Summary & Actions' },
                { id: 'transcript', label: `Transcript (${active.transcript.length})` },
                { id: 'email', label: 'Follow-Up Email' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={detailTab === t.id}
                  onClick={() => setDetailTab(t.id as 'summary' | 'transcript' | 'email')}
                  className="insync-tab px-3 py-2.5 text-xs font-semibold cursor-pointer"
                  style={{ color: detailTab === t.id ? 'var(--text-primary)' : 'var(--text-muted)' }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {detailTab === 'summary' && (
              <div className="space-y-5">
                <div className="rounded-xl p-4 border space-y-2" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
                  <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-cyan)' }}>
                    Executive Summary
                  </div>
                  <p className="text-sm leading-relaxed m-0">{active.summary}</p>
                </div>

                {active.decisions.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider m-0" style={{ color: 'var(--text-muted)' }}>
                      Key Decisions
                    </h3>
                    <ul className="space-y-1.5 m-0 pl-0 list-none">
                      {active.decisions.map((d, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-sm rounded-xl p-3 border" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}>
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: 'var(--accent-indigo)' }} />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(['you', 'them'] as const).map((owner) => {
                    const list = active.actionItems.filter((a) => a.owner === owner);
                    return (
                      <div key={owner} className="rounded-xl p-4 border space-y-2.5" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
                        <h3 className="text-xs font-semibold uppercase tracking-wider m-0" style={{ color: owner === 'you' ? 'var(--accent-emerald)' : 'var(--accent-amber)' }}>
                          {owner === 'you' ? 'Your Action Items' : 'Their Action Items'}
                        </h3>
                        {list.length === 0 ? (
                          <p className="text-xs m-0" style={{ color: 'var(--text-muted)' }}>None recorded.</p>
                        ) : (
                          list.map((task) => (
                            <button
                              key={task.id}
                              type="button"
                              onClick={() => onToggleTask(active.id, task.id)}
                              className="w-full text-left flex items-start gap-2 text-xs cursor-pointer hover:opacity-90"
                            >
                              {task.done ? (
                                <CheckSquare className="w-4 h-4 shrink-0 text-emerald-400" />
                              ) : (
                                <Square className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
                              )}
                              <span className={task.done ? 'line-through opacity-60' : ''}>{task.text}</span>
                            </button>
                          ))
                        )}
                      </div>
                    );
                  })}
                </div>

                {(active.signals?.length || active.concerns?.length) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {active.signals && active.signals.length > 0 && (
                      <div className="rounded-xl p-4 border space-y-2" style={{ background: 'rgba(52,211,153,0.06)', borderColor: 'rgba(52,211,153,0.22)' }}>
                        <h3 className="text-xs font-semibold m-0 text-emerald-400">Positive Signals</h3>
                        {active.signals.map((s, i) => (
                          <p key={i} className="text-xs m-0 leading-relaxed">• {s}</p>
                        ))}
                      </div>
                    )}
                    {active.concerns && active.concerns.length > 0 && (
                      <div className="rounded-xl p-4 border space-y-2" style={{ background: 'rgba(251,191,36,0.06)', borderColor: 'rgba(251,191,36,0.22)' }}>
                        <h3 className="text-xs font-semibold m-0 text-amber-400">Concerns / Gaps</h3>
                        {active.concerns.map((c, i) => (
                          <p key={i} className="text-xs m-0 leading-relaxed">• {c}</p>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {active.copilotHistory.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider m-0" style={{ color: 'var(--text-muted)' }}>
                      Saved Copilot Visual Answers
                    </h3>
                    {active.copilotHistory.map((msg) => (
                      <div key={msg.id} className="rounded-xl p-4 border" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
                        <RichContent content={msg.content} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {detailTab === 'transcript' && (
              <div className="space-y-2.5 max-h-[520px] overflow-y-auto custom-scroll pr-1">
                {active.transcript.length === 0 ? (
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>No transcript lines saved.</p>
                ) : (
                  active.transcript.map((entry) => (
                    <div key={entry.id} className="rounded-xl p-3.5 border space-y-1" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold" style={{ color: entry.channel === 'mic' ? 'var(--accent-emerald)' : 'var(--accent-cyan)' }}>
                          {entry.speaker} ({entry.channel === 'mic' ? 'Mic' : 'System'})
                        </span>
                        <span className="font-mono" style={{ color: 'var(--text-muted)' }}>
                          {formatClock(entry.timestamp)}
                        </span>
                      </div>
                      <p className="text-sm m-0 leading-relaxed">{entry.text}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            {detailTab === 'email' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    <Mail className="w-3.5 h-3.5" style={{ color: 'var(--accent-indigo)' }} />
                    Tone: {activeMode?.emailTone ?? 'Clear and professional'}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText('email', draftFollowUpEmail(active, activeMode?.emailTone ?? 'professional', userName))}
                    className="brand-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    {copiedKey === 'email' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === 'email' ? 'Copied Draft' : 'Copy Email'}
                  </button>
                </div>
                <pre
                  className="p-4 rounded-xl border text-xs sm:text-[13px] whitespace-pre-wrap leading-relaxed font-sans m-0"
                  style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
                >
                  {draftFollowUpEmail(active, activeMode?.emailTone ?? 'professional', userName)}
                </pre>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
