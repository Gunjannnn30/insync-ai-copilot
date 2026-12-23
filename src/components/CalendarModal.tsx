import { useEffect, useRef, useState } from 'react';
import { Calendar, Check, Plus, Trash2, Upload, X } from 'lucide-react';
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

export function CalendarModal({
  open,
  onClose,
  connected,
  onToggleConnect,
  events,
  modes,
  onAddEvent,
  onDeleteEvent,
}: CalendarModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [title, setTitle] = useState('');
  const [dateLabel, setDateLabel] = useState('Today');
  const [startTime, setStartTime] = useState('5:00 PM');
  const [platform, setPlatform] = useState<CalendarEvent['platform']>('Google Meet');
  const [modeId, setModeId] = useState(modes[0]?.id ?? 'system-design');

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddEvent({
      id: `cal-${Date.now()}`,
      title: title.trim(),
      dateLabel,
      startTime,
      endTime: '—',
      platform,
      participants: ['You', 'Guest'],
      modeId,
      status: dateLabel.toLowerCase() === 'today' ? 'live' : 'upcoming',
    });
    onToggleConnect(true);
    setTitle('');
  };

  const handleICS = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const summaries = [...text.matchAll(/SUMMARY:(.+)/g)].slice(0, 5);
    summaries.forEach((match, idx) => {
      onAddEvent({
        id: `ics-${Date.now()}-${idx}`,
        title: match[1].trim(),
        dateLabel: 'Imported',
        startTime: 'Scheduled',
        endTime: '',
        platform: 'Google Meet',
        participants: ['You'],
        modeId: 'general',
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
      aria-label="Calendar Sync"
    >
      <div className="rounded-3xl glass-panel overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-center gap-2.5">
            <Calendar className="w-4 h-4 text-violet-300" />
            <h2 className="text-sm font-bold m-0">Calendar Sync & Upcoming Calls</h2>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto custom-scroll">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 border" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
            <div>
              <div className="text-xs font-semibold">
                {connected ? 'Calendar connected locally' : 'Link your schedule'}
              </div>
              <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Import a standard `.ics` calendar export or add upcoming interviews & calls below.
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input ref={fileRef} type="file" accept=".ics" className="hidden" onChange={handleICS} />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer hover:bg-white/10"
                style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)' }}
              >
                <Upload className="w-3.5 h-3.5" /> Import .ics
              </button>
              <button
                type="button"
                onClick={() => onToggleConnect(!connected)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                  connected ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35' : 'start-pill-btn'
                }`}
              >
                {connected && <Check className="w-3.5 h-3.5" />}
                {connected ? 'Connected' : 'Enable Sync'}
              </button>
            </div>
          </div>

          <form onSubmit={handleAdd} className="space-y-3 rounded-2xl p-4 border" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}>
            <div className="text-xs font-semibold flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5 text-sky-400" />
              Add Upcoming Event
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., System Design Panel — Stripe"
              className="w-full px-3 py-2 rounded-xl border text-xs focus:outline-none"
              style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <input
                type="text"
                value={dateLabel}
                onChange={(e) => setDateLabel(e.target.value)}
                placeholder="Today"
                className="px-2.5 py-2 rounded-xl border text-xs focus:outline-none"
                style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <input
                type="text"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                placeholder="4:30 PM"
                className="px-2.5 py-2 rounded-xl border text-xs focus:outline-none"
                style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as CalendarEvent['platform'])}
                className="px-2 py-2 rounded-xl border text-xs focus:outline-none"
                style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                <option>Google Meet</option>
                <option>Zoom</option>
                <option>Microsoft Teams</option>
              </select>
              <select
                value={modeId}
                onChange={(e) => setModeId(e.target.value)}
                className="px-2 py-2 rounded-xl border text-xs focus:outline-none"
                style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                {modes.map((m) => (
                  <option key={m.id} value={m.id}>{m.badge}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="brand-btn px-4 py-2 rounded-full text-xs font-semibold cursor-pointer">
              Add to Calendar
            </button>
          </form>

          <div className="space-y-2">
            {events.map((evt) => (
              <div key={evt.id} className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{evt.title}</div>
                  <div className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {evt.dateLabel} at {evt.startTime} · {evt.platform}
                  </div>
                </div>
                <button type="button" onClick={() => onDeleteEvent(evt.id)} className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400 cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </dialog>
  );
}
