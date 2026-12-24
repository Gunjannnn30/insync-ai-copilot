import { useEffect, useRef, useState } from 'react';
import { Calendar, Plus, Trash2, Upload, X } from 'lucide-react';
import type { CalendarEvent, PersonaMode } from '../types';

interface CalendarModalProps {
  open: boolean;
  onClose: () => void;
  connected: boolean;
  onToggleConnect: (val: boolean) => void;
  events: CalendarEvent[];
  modes: PersonaMode[];
  onAddEvent: (event: CalendarEvent) => void;
  onDeleteEvent: (id: string) => void;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatShortDate(isoDate: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function formatShortTime(hhmm: string): string {
  if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return hhmm;
  const [h, m] = hhmm.split(':').map(Number);
  const dt = new Date();
  dt.setHours(h, m, 0, 0);
  return dt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function CalendarModal({
  open,
  onClose,
  onToggleConnect,
  events,
  modes,
  onAddEvent,
  onDeleteEvent,
}: CalendarModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [title, setTitle] = useState('');
  const [dateVal, setDateVal] = useState(getTodayIso);
  const [timeVal, setTimeVal] = useState('17:00');
  const [platform, setPlatform] = useState<CalendarEvent['platform']>('Google Meet');
  const [modeId, setModeId] = useState(modes[0]?.id ?? 'system-design');
  const [error, setError] = useState<string | null>(null);

  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Enter an event title.');
      return;
    }
    if (!dateVal || !timeVal) {
      setError('Choose a valid date and time.');
      return;
    }
    setError(null);
    onAddEvent({
      id: `cal-${Date.now()}`,
      title: title.trim(),
      dateLabel: formatShortDate(dateVal),
      startTime: formatShortTime(timeVal),
      endTime: '',
      platform,
      participants: ['You'],
      modeId,
      status: dateVal === getTodayIso() ? 'live' : 'upcoming',
    });
    onToggleConnect(true);
    setTitle('');
  };

  const handleICS = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const blocks = text.split('BEGIN:VEVENT').slice(1, 16);
    if (blocks.length === 0) {
      setError('No calendar events found in that .ics file.');
      e.target.value = '';
      return;
    }
    setError(null);
    blocks.forEach((blk, idx) => {
      const summary = blk.match(/SUMMARY[^:]*:(.+)/)?.[1]?.trim();
      if (!summary) return;
      const dtStart = blk.match(/DTSTART[^:]*:(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/);
      const dateStr = dtStart ? `${dtStart[1]}-${dtStart[2]}-${dtStart[3]}` : '';
      const timeStr = dtStart?.[4] && dtStart?.[5] ? `${dtStart[4]}:${dtStart[5]}` : '';
      onAddEvent({
        id: `ics-${Date.now()}-${idx}`,
        title: summary.replace(/\\,/g, ','),
        dateLabel: dateStr ? formatShortDate(dateStr) : 'Imported',
        startTime: timeStr ? formatShortTime(timeStr) : 'All day',
        endTime: '',
        platform: 'Google Meet',
        participants: ['You'],
        modeId: modes[0]?.id ?? 'general',
        status: 'upcoming',
      });
    });
    onToggleConnect(true);
    e.target.value = '';
  };

  return (
    <dialog
      ref={dialogRef}
      className="insync-dialog"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === dialogRef.current) onClose(); }}
      aria-label="Local Schedule & .ics Import"
    >
      <div className="rounded-2xl glass-panel overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-sky-400" />
            <h2 className="text-sm font-semibold m-0">Schedule (Local only)</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close schedule"
            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto custom-scroll">
          {/* Primary integration: .ics import */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl p-4 border" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
            <div className="space-y-0.5">
              <div className="text-xs font-semibold">Import .ics file</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Stored in this browser only ({tz}). Direct Google/Outlook sync is not connected.
              </div>
            </div>
            <div>
              <input ref={fileRef} type="file" accept=".ics" className="hidden" onChange={handleICS} />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="brand-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Import .ics
              </button>
            </div>
          </div>

          <form onSubmit={handleAdd} className="space-y-3">
            <div className="text-xs font-semibold flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
              <Plus className="w-3.5 h-3.5 text-sky-400" />
              Add event
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Event title (e.g., System Design — Stripe)"
              className="w-full px-3 py-2 rounded-xl border text-xs focus:outline-none"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <input
                type="date"
                value={dateVal}
                onChange={(e) => setDateVal(e.target.value)}
                aria-label="Event date"
                className="px-2.5 py-2 rounded-xl border text-xs focus:outline-none"
                style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <input
                type="time"
                value={timeVal}
                onChange={(e) => setTimeVal(e.target.value)}
                aria-label="Event time"
                className="px-2.5 py-2 rounded-xl border text-xs focus:outline-none"
                style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as CalendarEvent['platform'])}
                aria-label="Meeting platform"
                className="px-2 py-2 rounded-xl border text-xs focus:outline-none"
                style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                <option>Google Meet</option>
                <option>Zoom</option>
                <option>Microsoft Teams</option>
              </select>
              <select
                value={modeId}
                onChange={(e) => setModeId(e.target.value)}
                aria-label="Default mode"
                className="px-2 py-2 rounded-xl border text-xs focus:outline-none"
                style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                {modes.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
            {error && <p className="text-xs text-rose-400 m-0">{error}</p>}
            <button
              type="submit"
              className="px-4 py-2 rounded-full text-xs font-medium border cursor-pointer hover:bg-white/10"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
            >
              Add event
            </button>
          </form>

          {events.length > 0 && (
            <div className="divide-y rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-elevated)' }}>
              {events.map((evt) => (
                <div key={evt.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{evt.title}</div>
                    <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {evt.dateLabel} · {evt.startTime} · {evt.platform}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteEvent(evt.id)}
                    aria-label={`Remove ${evt.title}`}
                    className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
