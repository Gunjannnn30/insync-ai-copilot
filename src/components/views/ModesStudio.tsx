import { useState } from 'react';
import {
  Check,
  Plus,
  Search,
  Trash2,
  Wand2,
} from 'lucide-react';
import type { OverlayAction, PersonaMode, SlashSkill } from '../../types';

interface ModesStudioProps {
  modes: PersonaMode[];
  activeModeId: string;
  onSelectMode: (id: string) => void;
  onAddMode: (mode: PersonaMode) => void;
  onDeleteMode: (id: string) => void;
  actions: OverlayAction[];
  onToggleAction: (id: string) => void;
  onAddAction: (action: OverlayAction) => void;
  onDeleteAction: (id: string) => void;
  skills: SlashSkill[];
  onAddSkill: (skill: SlashSkill) => void;
  onDeleteSkill: (id: string) => void;
}

export function ModesStudio({
  modes,
  activeModeId,
  onSelectMode,
  onAddMode,
  onDeleteMode,
  actions,
  onToggleAction,
  onAddAction,
  onDeleteAction,
  skills,
  onAddSkill,
  onDeleteSkill,
}: ModesStudioProps) {
  const [tab, setTab] = useState<'modes' | 'actions' | 'skills'>('modes');
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const [modeName, setModeName] = useState('');
  const [modeDesc, setModeDesc] = useState('');
  const [modePrompt, setModePrompt] = useState('');

  const [actionLabel, setActionLabel] = useState('');
  const [actionInstr, setActionInstr] = useState('');

  const [skillCmd, setSkillCmd] = useState('');
  const [skillName, setSkillName] = useState('');
  const [skillPrompt, setSkillPrompt] = useState('');

  const createMode = () => {
    if (!modeName.trim() || !modePrompt.trim()) return;
    onAddMode({
      id: `custom-${Date.now()}`,
      name: modeName.trim(),
      badge: 'Custom',
      icon: 'Sparkles',
      color: '#38BDF8',
      description: modeDesc.trim() || 'Custom user-defined copilot persona.',
      systemPrompt: modePrompt.trim(),
      noteTemplate: 'Summary, Decisions, Action Items',
      emailTone: 'Clear and direct',
      builtIn: false,
    });
    setModeName('');
    setModeDesc('');
    setModePrompt('');
  };

  const createAction = () => {
    if (!actionLabel.trim() || !actionInstr.trim()) return;
    onAddAction({
      id: `act-${Date.now()}`,
      label: actionLabel.trim(),
      instruction: actionInstr.trim(),
      icon: 'Sparkles',
      enabled: true,
      builtIn: false,
    });
    setActionLabel('');
    setActionInstr('');
  };

  const createSkill = () => {
    const clean = skillCmd.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (!clean || !skillPrompt.trim()) return;
    onAddSkill({
      id: `sk-${Date.now()}`,
      command: clean,
      name: skillName.trim() || clean,
      description: 'Custom slash skill persona',
      prompt: skillPrompt.trim(),
      builtIn: false,
    });
    setSkillCmd('');
    setSkillName('');
    setSkillPrompt('');
  };

  const q = search.trim().toLowerCase();
  const filteredModes = q ? modes.filter((m) => m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q)) : modes;
  const filteredSkills = q ? skills.filter((s) => s.command.toLowerCase().includes(q) || s.name.toLowerCase().includes(q)) : skills;

  return (
    <div className="space-y-4 animate-float-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Modes tabs" className="flex items-center gap-1 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          {[
            { id: 'modes', label: `Modes (${modes.length})` },
            { id: 'actions', label: `Buttons (${actions.length})` },
            { id: 'skills', label: `Skills (${skills.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => { setTab(t.id as 'modes' | 'actions' | 'skills'); setShowCreate(false); }}
              className="insync-tab px-3.5 py-2 text-xs font-semibold cursor-pointer"
              style={{ color: tab === t.id ? 'var(--text-primary)' : 'var(--text-muted)' }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {tab !== 'actions' && (
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}>
              <Search className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Filter ${tab}…`}
                className="bg-transparent text-xs w-28 focus:outline-none"
                style={{ color: 'var(--text-primary)' }}
              />
            </div>
          )}
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer hover:bg-white/10"
            style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
          >
            <Plus className="w-3.5 h-3.5" />
            {showCreate ? 'Cancel' : 'New'}
          </button>
        </div>
      </div>

      {tab === 'modes' && (
        <div className="space-y-4">
          {showCreate && (
            <div className="rounded-xl p-4 border space-y-3" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-strong)' }}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={modeName}
                  onChange={(e) => setModeName(e.target.value)}
                  placeholder="Mode name"
                  className="text-xs px-3 py-2 rounded-lg border focus:outline-none"
                  style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                />
                <input
                  type="text"
                  value={modeDesc}
                  onChange={(e) => setModeDesc(e.target.value)}
                  placeholder="Short description"
                  className="text-xs px-3 py-2 rounded-lg border focus:outline-none"
                  style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                />
              </div>
              <textarea
                rows={3}
                value={modePrompt}
                onChange={(e) => setModePrompt(e.target.value)}
                placeholder="System prompt instructions…"
                className="w-full text-xs px-3 py-2 rounded-lg border resize-none focus:outline-none"
                style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <button type="button" onClick={() => { createMode(); setShowCreate(false); }} className="brand-btn px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer">
                Create mode
              </button>
            </div>
          )}

          <div className="divide-y rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-elevated)' }}>
            {filteredModes.map((m) => {
              const active = m.id === activeModeId;
              return (
                <div key={m.id} className="px-4 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: m.color }} />
                      <span className="text-xs font-semibold truncate">{m.name}</span>
                      {m.strictRAG && (
                        <span className="text-[10px] text-rose-300">Strict files</span>
                      )}
                    </div>
                    <p className="text-xs m-0 truncate" style={{ color: 'var(--text-muted)' }}>
                      {m.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSelectMode(m.id)}
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium cursor-pointer ${
                        active ? 'bg-sky-500/20 text-sky-300 border border-sky-400/35' : 'border hover:bg-white/10'
                      }`}
                      style={active ? undefined : { borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                    >
                      {active && <Check className="w-3 h-3" />}
                      {active ? 'Active' : 'Use'}
                    </button>
                    {!m.builtIn && (
                      <button
                        type="button"
                        onClick={() => onDeleteMode(m.id)}
                        className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                        aria-label={`Delete ${m.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'actions' && (
        <div className="space-y-4">
          {showCreate && (
            <div className="rounded-xl p-4 border space-y-2.5" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-strong)' }}>
              <input
                type="text"
                value={actionLabel}
                onChange={(e) => setActionLabel(e.target.value)}
                placeholder="Button label"
                className="w-full text-xs px-3 py-2 rounded-lg border focus:outline-none"
                style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <textarea
                rows={2}
                value={actionInstr}
                onChange={(e) => setActionInstr(e.target.value)}
                placeholder="Instruction for this quick button…"
                className="w-full text-xs px-3 py-2 rounded-lg border resize-none focus:outline-none"
                style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <button type="button" onClick={() => { createAction(); setShowCreate(false); }} className="brand-btn px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer">
                Add button
              </button>
            </div>
          )}

          <div className="divide-y rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-elevated)' }}>
            {actions.map((act) => (
              <div key={act.id} className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Wand2 className="w-3.5 h-3.5 shrink-0 text-sky-400" />
                    <span className="text-xs font-semibold">{act.label}</span>
                  </div>
                  <p className="text-xs m-0 truncate" style={{ color: 'var(--text-muted)' }}>
                    {act.instruction}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleAction(act.id)}
                    className="px-2.5 py-1 rounded-full text-[11px] font-medium border cursor-pointer"
                    style={{
                      background: act.enabled ? 'rgba(52,211,153,0.12)' : 'transparent',
                      borderColor: act.enabled ? 'rgba(52,211,153,0.35)' : 'var(--border-subtle)',
                      color: act.enabled ? 'var(--accent-emerald)' : 'var(--text-muted)',
                    }}
                  >
                    {act.enabled ? 'Shown' : 'Hidden'}
                  </button>
                  {!act.builtIn && (
                    <button
                      type="button"
                      onClick={() => onDeleteAction(act.id)}
                      aria-label={`Delete ${act.label}`}
                      className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'skills' && (
        <div className="space-y-4">
          {showCreate && (
            <div className="rounded-xl p-4 border space-y-2.5" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-strong)' }}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={skillCmd}
                  onChange={(e) => setSkillCmd(e.target.value)}
                  placeholder="Command (e.g., concise)"
                  className="text-xs px-3 py-2 rounded-lg border focus:outline-none font-mono"
                  style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                />
                <input
                  type="text"
                  value={skillName}
                  onChange={(e) => setSkillName(e.target.value)}
                  placeholder="Title"
                  className="text-xs px-3 py-2 rounded-lg border focus:outline-none"
                  style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                />
              </div>
              <textarea
                rows={2}
                value={skillPrompt}
                onChange={(e) => setSkillPrompt(e.target.value)}
                placeholder="Skill prompt…"
                className="w-full text-xs px-3 py-2 rounded-lg border resize-none focus:outline-none"
                style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <button type="button" onClick={() => { createSkill(); setShowCreate(false); }} className="brand-btn px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer">
                Install skill
              </button>
            </div>
          )}

          <div className="divide-y rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-elevated)' }}>
            {filteredSkills.map((s) => (
              <div key={s.id} className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold" style={{ color: 'var(--accent-cyan)' }}>
                      /{s.command}
                    </span>
                    <span className="text-xs font-medium">{s.name}</span>
                  </div>
                  <p className="text-xs m-0 truncate" style={{ color: 'var(--text-muted)' }}>
                    {s.description}
                  </p>
                </div>
                {!s.builtIn && (
                  <button
                    type="button"
                    onClick={() => onDeleteSkill(s.id)}
                    aria-label={`Delete /${s.command}`}
                    className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
