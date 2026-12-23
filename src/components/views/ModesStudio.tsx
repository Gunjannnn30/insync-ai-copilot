import { useState } from 'react';
import {
  Check,
  Layers,
  Plus,
  ShieldCheck,
  Sparkles,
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

  return (
    <div className="space-y-5 animate-float-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold m-0">Modes, Buttons & Skills</h1>
          <p className="text-xs sm:text-sm mt-1 m-0" style={{ color: 'var(--text-secondary)' }}>
            Switch between 9 built-in personas, craft custom overlay action buttons, or install `/` slash skills.
          </p>
        </div>
        <div role="tablist" aria-label="Modes tabs" className="flex items-center gap-1 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          {[
            { id: 'modes', label: `Persona Modes (${modes.length})` },
            { id: 'actions', label: 'Overlay Buttons' },
            { id: 'skills', label: `Slash Skills (${skills.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id as 'modes' | 'actions' | 'skills')}
              className="insync-tab px-3.5 py-2 text-xs font-semibold cursor-pointer"
              style={{ color: tab === t.id ? 'var(--text-primary)' : 'var(--text-muted)' }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'modes' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {modes.map((m) => {
              const active = m.id === activeModeId;
              return (
                <div
                  key={m.id}
                  className="glass-card glass-card-hover rounded-2xl p-4 flex flex-col justify-between gap-3"
                  style={{ borderColor: active ? 'var(--border-accent)' : 'var(--border-subtle)' }}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: m.color }} />
                        <h3 className="text-sm font-semibold m-0 truncate">{m.name}</h3>
                      </div>
                      <span
                        className="text-[10px] font-mono px-2 py-0.5 rounded-full border shrink-0"
                        style={{ color: m.color, borderColor: 'var(--border-subtle)', background: 'var(--bg-input)' }}
                      >
                        {m.badge}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed m-0" style={{ color: 'var(--text-secondary)' }}>
                      {m.description}
                    </p>
                    {m.strictRAG && (
                      <div className="inline-flex items-center gap-1 text-[10px] text-rose-300">
                        <ShieldCheck className="w-3 h-3" /> Strict file-grounded Q&A
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                    <button
                      type="button"
                      onClick={() => onSelectMode(m.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                        active ? 'brand-btn' : 'border hover:bg-white/10'
                      }`}
                      style={active ? undefined : { background: 'var(--bg-input)', borderColor: 'var(--border-strong)' }}
                    >
                      {active ? <Check className="w-3.5 h-3.5" /> : <Layers className="w-3.5 h-3.5" />}
                      {active ? 'Active' : 'Activate'}
                    </button>
                    {!m.builtIn && (
                      <button
                        type="button"
                        onClick={() => onDeleteMode(m.id)}
                        className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                        aria-label="Delete custom mode"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-semibold m-0 flex items-center gap-2">
              <Plus className="w-4 h-4" style={{ color: 'var(--accent-cyan)' }} />
              Create Custom Persona Mode
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="text"
                value={modeName}
                onChange={(e) => setModeName(e.target.value)}
                placeholder="Mode name (e.g., Medical Rounds, Legal Review)"
                className="text-xs px-3 py-2.5 rounded-xl border focus:outline-none"
                style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <input
                type="text"
                value={modeDesc}
                onChange={(e) => setModeDesc(e.target.value)}
                placeholder="Short description"
                className="text-xs px-3 py-2.5 rounded-xl border focus:outline-none"
                style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>
            <textarea
              rows={3}
              value={modePrompt}
              onChange={(e) => setModePrompt(e.target.value)}
              placeholder="System prompt instructions for how InSync should reason, format, and speak…"
              className="w-full text-xs px-3 py-2.5 rounded-xl border resize-none focus:outline-none"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
            <button type="button" onClick={createMode} className="brand-btn px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer">
              Add Mode
            </button>
          </div>
        </div>
      )}

      {tab === 'actions' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {actions.map((act) => (
              <div key={act.id} className="glass-card rounded-2xl p-4 flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Wand2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-indigo)' }} />
                    <span className="text-sm font-semibold">{act.label}</span>
                  </div>
                  <p className="text-xs m-0 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {act.instruction}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleAction(act.id)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-medium border cursor-pointer"
                    style={{
                      background: act.enabled ? 'rgba(52,211,153,0.14)' : 'var(--bg-input)',
                      borderColor: act.enabled ? 'rgba(52,211,153,0.4)' : 'var(--border-subtle)',
                      color: act.enabled ? 'var(--accent-emerald)' : 'var(--text-muted)',
                    }}
                  >
                    {act.enabled ? 'Shown' : 'Hidden'}
                  </button>
                  {!act.builtIn && (
                    <button
                      type="button"
                      onClick={() => onDeleteAction(act.id)}
                      className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-semibold m-0">Describe Your Own Overlay Button</h2>
            <input
              type="text"
              value={actionLabel}
              onChange={(e) => setActionLabel(e.target.value)}
              placeholder="Button label (e.g., Objection Counter, Pitch Tightener)"
              className="w-full text-xs px-3 py-2.5 rounded-xl border focus:outline-none"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
            <textarea
              rows={2}
              value={actionInstr}
              onChange={(e) => setActionInstr(e.target.value)}
              placeholder="Plain-English instruction: what should this button read and produce?"
              className="w-full text-xs px-3 py-2.5 rounded-xl border resize-none focus:outline-none"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
            <button type="button" onClick={createAction} className="brand-btn px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer">
              Add Overlay Button
            </button>
          </div>
        </div>
      )}

      {tab === 'skills' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {skills.map((s) => (
              <div key={s.id} className="glass-card rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--accent-cyan)' }} />
                    <span className="font-mono text-xs font-semibold" style={{ color: 'var(--accent-cyan)' }}>
                      /{s.command}
                    </span>
                    <span className="text-xs font-semibold">{s.name}</span>
                  </div>
                  {!s.builtIn && (
                    <button
                      type="button"
                      onClick={() => onDeleteSkill(s.id)}
                      className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <p className="text-xs m-0" style={{ color: 'var(--text-secondary)' }}>
                  {s.description}
                </p>
                <p className="text-[11px] m-0 font-mono line-clamp-2" style={{ color: 'var(--text-muted)' }}>
                  {s.prompt}
                </p>
              </div>
            ))}
          </div>

          <div className="glass-card rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-semibold m-0">Create Slash Skill</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="text"
                value={skillCmd}
                onChange={(e) => setSkillCmd(e.target.value)}
                placeholder="Command name (e.g., concise)"
                className="text-xs px-3 py-2.5 rounded-xl border focus:outline-none font-mono"
                style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
              <input
                type="text"
                value={skillName}
                onChange={(e) => setSkillName(e.target.value)}
                placeholder="Display title"
                className="text-xs px-3 py-2.5 rounded-xl border focus:outline-none"
                style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              />
            </div>
            <textarea
              rows={2}
              value={skillPrompt}
              onChange={(e) => setSkillPrompt(e.target.value)}
              placeholder="Skill instruction executed whenever you type /command…"
              className="w-full text-xs px-3 py-2.5 rounded-xl border resize-none focus:outline-none"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
            <button type="button" onClick={createSkill} className="brand-btn px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer">
              Install Skill
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
