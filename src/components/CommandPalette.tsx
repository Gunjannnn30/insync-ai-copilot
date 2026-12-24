import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  FileText,
  Home,
  Info,
  Layers,
  Mic,
  Search,
  Settings,
  Sparkles,
  SunMoon,
} from 'lucide-react';
import type { MeetingRecord, PersonaMode, SettingsTab, SlashSkill } from '../types';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onGoHome: () => void;
  onStartLive: () => void;
  onOpenSettings: (tab: SettingsTab) => void;
  onSelectMode: (modeId: string) => void;
  onSelectMeeting: (meetingId: string) => void;
  onToggleOverlay: () => void;
  onToggleTheme: () => void;
  meetings: MeetingRecord[];
  modes: PersonaMode[];
  skills: SlashSkill[];
  onRunSkill: (skill: SlashSkill) => void;
}

interface PaletteItem {
  id: string;
  group: string;
  label: string;
  hint: string;
  icon: typeof Home;
  action: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onGoHome,
  onStartLive,
  onOpenSettings,
  onSelectMode,
  onSelectMeeting,
  onToggleOverlay,
  onToggleTheme,
  meetings,
  modes,
  skills,
  onRunSkill,
}: CommandPaletteProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setQuery('');
      dialog.showModal();
      setTimeout(() => inputRef.current?.focus(), 20);
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const navItems: PaletteItem[] = [
      { id: 'n-home', group: 'Navigate', label: 'My InSync (Home Launcher)', hint: 'Meetings feed', icon: Home, action: onGoHome },
      { id: 'n-studio', group: 'Navigate', label: 'Start InSync (Live Studio)', hint: 'Mic STT, Tab Audio & copilot', icon: Mic, action: onStartLive },
      { id: 'n-rag', group: 'Settings & Tools', label: 'Knowledge & Local Search', hint: 'Keyword TF-cosine search', icon: BookOpen, action: () => onOpenSettings('knowledge') },
      { id: 'n-modes', group: 'Settings & Tools', label: 'Modes & Custom Personas', hint: '9 built-in + custom', icon: Layers, action: () => onOpenSettings('modes') },
      { id: 'n-providers', group: 'Settings & Tools', label: 'AI Providers (BYOK / Ollama)', hint: 'Configure keys', icon: Settings, action: () => onOpenSettings('providers') },
      { id: 'n-about', group: 'Settings & Tools', label: 'About & Developer Skills', hint: 'Gunjannnn30', icon: Info, action: () => onOpenSettings('about') },
      { id: 'q-overlay', group: 'Quick Actions', label: 'Toggle Floating Overlay HUD', hint: 'Ctrl/Cmd + B', icon: Sparkles, action: onToggleOverlay },
      { id: 'q-theme', group: 'Quick Actions', label: 'Switch Dark / Light Theme', hint: 'Appearance', icon: SunMoon, action: onToggleTheme },
    ];

    const modeItems: PaletteItem[] = modes.map((m) => ({
      id: `m-${m.id}`,
      group: 'Switch Mode',
      label: m.name,
      hint: m.badge,
      icon: Sparkles,
      action: () => {
        onSelectMode(m.id);
        onStartLive();
      },
    }));

    const skillItems: PaletteItem[] = skills.map((s) => ({
      id: `sk-${s.id}`,
      group: 'Slash Skills',
      label: `/${s.command} — ${s.name}`,
      hint: s.description,
      icon: Sparkles,
      action: () => onRunSkill(s),
    }));

    const mtgItems: PaletteItem[] = meetings.slice(0, 6).map((mtg) => ({
      id: `mtg-${mtg.id}`,
      group: 'Recent Meetings',
      label: mtg.title,
      hint: new Date(mtg.date).toLocaleDateString(),
      icon: FileText,
      action: () => onSelectMeeting(mtg.id),
    }));

    const all = [...navItems, ...modeItems, ...skillItems, ...mtgItems];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [meetings, modes, skills, query, onGoHome, onStartLive, onOpenSettings, onSelectMeeting, onSelectMode, onToggleOverlay, onToggleTheme, onRunSkill]);

  const groups = useMemo(() => {
    const map = new Map<string, PaletteItem[]>();
    for (const item of items) {
      const list = map.get(item.group) ?? [];
      list.push(item);
      map.set(item.group, list);
    }
    return [...map.entries()];
  }, [items]);

  return (
    <dialog
      ref={dialogRef}
      className="insync-dialog"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === dialogRef.current) onClose(); }}
      aria-label="InSync Spotlight Search"
    >
      <div className="rounded-2xl glass-panel overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <Search className="w-4 h-4 shrink-0 text-sky-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search meetings, switch mode, open settings, run a /skill…"
            className="flex-1 bg-transparent text-sm focus:outline-none"
            style={{ color: 'var(--text-primary)' }}
          />
          <button type="button" onClick={onClose} className="kbd-pill cursor-pointer hover:bg-white/10">
            Esc
          </button>
        </div>
        <div className="max-h-[420px] overflow-y-auto custom-scroll p-2 space-y-3">
          {groups.length === 0 ? (
            <div className="py-10 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              No matching results for “{query}”.
            </div>
          ) : (
            groups.map(([group, groupItems]) => (
              <div key={group}>
                <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  {group}
                </div>
                <div className="space-y-0.5">
                  {groupItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => { item.action(); onClose(); }}
                        className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer hover:bg-white/8"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon className="w-4 h-4 shrink-0 text-sky-400" />
                          <span className="text-[13px] font-medium truncate">{item.label}</span>
                        </span>
                        <span className="flex items-center gap-2 shrink-0">
                          <span className="text-[11px] max-w-[160px] truncate hidden sm:inline" style={{ color: 'var(--text-muted)' }}>
                            {item.hint}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </dialog>
  );
}
