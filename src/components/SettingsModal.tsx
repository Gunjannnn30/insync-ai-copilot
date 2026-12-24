import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Cpu,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Info,
  Layers,
  Loader2,
  LogOut,
  Moon,
  Shield,
  Sliders,
  Sparkles,
  Sun,
  Trash2,
  User,
  Wand2,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import type {
  AnswerLength,
  AppSettings,
  AppState,
  OverlayAction,
  PersonaMode,
  ProfileIntel,
  ProviderId,
  ReferenceFile,
  SettingsTab,
  SlashSkill,
  UserAccount,
} from '../types';
import { testProviderConnection, type ConnectionTestResult, type ServerCapabilities } from '../lib/ai';
import { downloadTextFile } from '../lib/storage';
import { KnowledgeHub } from './views/KnowledgeHub';
import { ModesStudio } from './views/ModesStudio';
import { AboutSection } from './AboutSection';

interface SettingsModalProps {
  open: boolean;
  tab: SettingsTab;
  onTabChange: (tab: SettingsTab) => void;
  onClose: () => void;
  account: UserAccount;
  onUpdateAccount: (name: string, roleTitle: string) => void;
  onSignOut: () => void;
  state: AppState;
  serverCaps: ServerCapabilities | null;
  activeModeId: string;
  onSelectMode: (id: string) => void;
  onUpdateSettings: (next: AppSettings) => void;
  onUpdateProfile: (next: ProfileIntel) => void;
  onAddFile: (file: ReferenceFile) => void;
  onDeleteFile: (id: string) => void;
  onAddMode: (mode: PersonaMode) => void;
  onDeleteMode: (id: string) => void;
  onToggleAction: (id: string) => void;
  onAddAction: (action: OverlayAction) => void;
  onDeleteAction: (id: string) => void;
  onAddSkill: (skill: SlashSkill) => void;
  onDeleteSkill: (id: string) => void;
  onOpenMeeting: (id: string) => void;
  onResetAll: () => void;
}

const NAV_TABS: { id: SettingsTab; label: string; icon: typeof Sliders }[] = [
  { id: 'general', label: 'General', icon: Sliders },
  { id: 'providers', label: 'AI Providers', icon: Cpu },
  { id: 'overlay', label: 'Overlay', icon: EyeOff },
  { id: 'profile', label: 'Profile & JD', icon: Sparkles },
  { id: 'knowledge', label: 'Keyword Search', icon: BookOpen },
  { id: 'modes', label: 'Modes', icon: Layers },
  { id: 'actions', label: 'Buttons & Skills', icon: Wand2 },
  { id: 'account', label: 'Account & Data', icon: User },
  { id: 'about', label: 'About & Skills', icon: Info },
];

const PROVIDERS: {
  id: ProviderId;
  name: string;
  desc: string;
  badge: string;
  keyUrl?: string;
  models?: string[];
}[] = [
  {
    id: 'gemini',
    name: 'Google Gemini',
    badge: 'Free Tier · Vision',
    desc: 'Fast, huge context, native screenshot Vision via /api/chat.',
    keyUrl: 'https://aistudio.google.com/apikey',
    models: ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash'],
  },
  {
    id: 'groq',
    name: 'Groq',
    badge: 'Ultra-Fast · Free Tier',
    desc: 'Sub-second LPU inference for live meeting answers.',
    keyUrl: 'https://console.groq.com/keys',
    models: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'meta-llama/llama-4-scout-17b-16e-instruct'],
  },
  {
    id: 'openai',
    name: 'OpenAI',
    badge: 'GPT-4o · Vision',
    desc: 'High reasoning + multimodal screen analysis via /api/chat.',
    keyUrl: 'https://platform.openai.com/api-keys',
    models: ['gpt-4o-mini', 'gpt-4o', 'o3-mini'],
  },
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    badge: 'Coding · Vision',
    desc: 'CORS-free Claude 3.5 / 3.7 routed securely through /api/chat.',
    keyUrl: 'https://console.anthropic.com/settings/keys',
    models: ['claude-3-5-sonnet-latest', 'claude-3-5-haiku-latest', 'claude-3-7-sonnet-latest'],
  },
  {
    id: 'ollama',
    name: 'Ollama (Local)',
    badge: '100% Offline',
    desc: 'Run Llama / Mistral / Gemma locally at localhost:11434.',
    keyUrl: 'https://ollama.com/download',
    models: ['llama3.2', 'mistral', 'gemma2', 'codellama'],
  },
  {
    id: 'custom',
    name: 'Custom Endpoint',
    badge: 'OpenAI-Compatible',
    desc: 'OpenRouter, DeepSeek, LM Studio, vLLM, or LiteLLM.',
  },
  {
    id: 'simulation',
    name: 'Preview Demo Mode',
    badge: 'No Key',
    desc: 'Built-in sample responses when no API key is attached.',
  },
];

export function SettingsModal({
  open,
  tab,
  onTabChange,
  onClose,
  account,
  onUpdateAccount,
  onSignOut,
  state,
  serverCaps,
  activeModeId,
  onSelectMode,
  onUpdateSettings,
  onUpdateProfile,
  onAddFile,
  onDeleteFile,
  onAddMode,
  onDeleteMode,
  onToggleAction,
  onAddAction,
  onDeleteAction,
  onAddSkill,
  onDeleteSkill,
  onOpenMeeting,
  onResetAll,
}: SettingsModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [editName, setEditName] = useState(account.name);
  const [editRole, setEditRole] = useState(account.roleTitle);
  const [savedFlag, setSavedFlag] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<ConnectionTestResult | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  // Auto-hide revealed API keys after 15 seconds
  useEffect(() => {
    if (!showKey) return;
    const t = window.setTimeout(() => setShowKey(false), 15000);
    return () => window.clearTimeout(t);
  }, [showKey]);

  useEffect(() => {
    setEditName(account.name);
    setEditRole(account.roleTitle);
  }, [account]);

  useEffect(() => {
    setTestResult(null);
  }, [state.settings.providers.activeProvider]);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      d.focus();
    }
    if (!open && d.open) d.close();
  }, [open]);

  const s = state.settings;
  const p = s.providers;
  const setProvider = (patch: Partial<AppSettings['providers']>) =>
    onUpdateSettings({ ...s, providers: { ...p, ...patch } });

  const activeMeta = PROVIDERS.find((x) => x.id === p.activeProvider) ?? PROVIDERS[0];
  const hasServerKeyForActive = Boolean(serverCaps?.serverProviders?.[p.activeProvider]);

  const runTest = async () => {
    setTesting(true);
    setTestResult(null);
    const res = await testProviderConnection(p.activeProvider, p, serverCaps);
    setTestResult(res);
    setTesting(false);
  };

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      className="insync-dialog insync-dialog-xl focus:outline-none"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === dialogRef.current) onClose(); }}
      aria-label="InSync Settings"
    >
      <div className="rounded-3xl glass-panel overflow-hidden flex flex-col md:flex-row h-[min(86vh,760px)]">
        {/* Sidebar */}
        <aside
          className="md:w-[232px] shrink-0 border-b md:border-b-0 md:border-r p-3 flex flex-col justify-between gap-2 overflow-x-auto md:overflow-y-auto custom-scroll"
          style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="space-y-1">
            <div className="px-3 pt-2 pb-2 text-[11px] font-semibold uppercase tracking-wider hidden md:block" style={{ color: 'var(--text-muted)' }}>
              Settings
            </div>
            <div className="flex md:flex-col gap-1">
              {NAV_TABS.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onTabChange(item.id)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                    style={{
                      background: active ? 'var(--bg-active)' : 'transparent',
                      color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    }}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" style={{ color: active ? 'var(--accent-cyan)' : 'var(--text-muted)' }} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2.5 px-3 py-2.5 rounded-xl border" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}>
            <span
              className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-slate-950 shrink-0"
              style={{ background: account.avatarColor }}
            >
              {account.name.slice(0, 2).toUpperCase()}
            </span>
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate">{account.name}</div>
              <div className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
                {account.isGuest ? 'Guest Demo' : account.email}
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0" style={{ background: 'var(--bg-header)' }}>
          <div className="flex items-center justify-between px-6 py-4 border-b shrink-0" style={{ borderColor: 'var(--border-subtle)' }}>
            <h2 className="text-sm font-bold m-0">
              {NAV_TABS.find((t) => t.id === tab)?.label}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close settings"
              className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto custom-scroll p-6 space-y-5">
            {tab === 'general' && (
              <div className="space-y-4 max-w-2xl">
                <div className="rounded-2xl p-4 border flex items-center justify-between gap-3" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
                  <div>
                    <div className="text-xs font-semibold">Appearance Theme</div>
                    <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Switch between Obsidian Dark and Porcelain Light.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border cursor-pointer hover:bg-white/10"
                    style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)' }}
                  >
                    {s.theme === 'dark' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                    {s.theme === 'dark' ? 'Dark' : 'Light'}
                  </button>
                </div>

                <div className="rounded-2xl p-4 border space-y-2.5" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
                  <div className="text-xs font-semibold">Answer Length</div>
                  <div className="grid grid-cols-3 gap-2">
                    {(['shorter', 'smart', 'longer'] as AnswerLength[]).map((len) => (
                      <button
                        key={len}
                        type="button"
                        onClick={() => onUpdateSettings({ ...s, answerLength: len })}
                        className="py-2 rounded-xl text-xs font-medium capitalize border cursor-pointer"
                        style={{
                          background: s.answerLength === len ? 'var(--bg-active)' : 'var(--bg-input)',
                          borderColor: s.answerLength === len ? 'var(--border-accent)' : 'var(--border-subtle)',
                        }}
                      >
                        {len}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl p-4 border flex items-center justify-between gap-3" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
                  <div>
                    <div className="text-xs font-semibold">Hands-Free Auto Answer</div>
                    <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Automatically answer questions heard on live audio or Mic STT.</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={s.autoAnswer}
                    onChange={(e) => onUpdateSettings({ ...s, autoAnswer: e.target.checked })}
                    className="accent-sky-400 w-4 h-4 cursor-pointer"
                  />
                </div>

                <div className="rounded-2xl p-4 border flex items-center justify-between gap-3" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
                  <div>
                    <div className="text-xs font-semibold">Show Real-Time Latency Trace</div>
                    <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Display real measured TTFT (when streamed) or total response ms on live answers.</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={s.showLatencyTrace}
                    onChange={(e) => onUpdateSettings({ ...s, showLatencyTrace: e.target.checked })}
                    className="accent-sky-400 w-4 h-4 cursor-pointer"
                  />
                </div>
              </div>
            )}

            {tab === 'providers' && (
              <div className="space-y-4">
                <div className="rounded-xl px-4 py-3 border flex flex-wrap items-center justify-between gap-2 text-xs" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{
                        background:
                          serverCaps?.serverProviders?.[p.activeProvider] ||
                          (p.activeProvider === 'gemini' && p.geminiKey.trim()) ||
                          (p.activeProvider === 'openai' && p.openaiKey.trim()) ||
                          (p.activeProvider === 'anthropic' && p.anthropicKey.trim()) ||
                          (p.activeProvider === 'groq' && p.groqKey.trim()) ||
                          (p.activeProvider === 'ollama' && p.ollamaUrl.trim()) ||
                          (p.activeProvider === 'custom' && p.customUrl.trim())
                            ? 'var(--accent-emerald)'
                            : 'var(--accent-amber)',
                      }}
                    />
                    <span className="font-semibold">{activeMeta.name}</span>
                    <span style={{ color: 'var(--text-muted)' }}>
                      {serverCaps?.defaultProvider === p.activeProvider ? '· Server key active' : p.activeProvider === 'simulation' ? '· Preview only' : p.activeProvider === 'ollama' ? '· Local only' : '· Via /api/chat proxy'}
                    </span>
                  </div>
                  {p.activeProvider !== 'simulation' && (
                    <button
                      type="button"
                      onClick={() => void runTest()}
                      disabled={testing}
                      className="brand-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer disabled:opacity-60"
                    >
                      {testing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
                      {testing ? 'Testing…' : 'Test connection'}
                    </button>
                  )}
                </div>

                {testResult && (
                  <div
                    className={`inline-flex items-center gap-1.5 text-xs px-3 py-2 rounded-xl border ${
                      testResult.ok
                        ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                        : 'border-rose-400/30 bg-rose-500/10 text-rose-300'
                    }`}
                  >
                    {testResult.ok ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <XCircle className="w-3.5 h-3.5 shrink-0" />}
                    <span>{testResult.message}</span>
                  </div>
                )}

                <details className="text-xs rounded-xl border px-4 py-2.5" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
                  <summary className="cursor-pointer font-medium" style={{ color: 'var(--text-secondary)' }}>
                    Key storage & proxy privacy
                  </summary>
                  <p className="mt-2 mb-0 leading-relaxed">
                    BYOK keys are stored unencrypted in browser <code>localStorage</code> and sent over HTTPS to the stateless <code>/api/chat</code> proxy (zero logging or storage). Only <strong>Ollama</strong> connects directly to localhost without leaving your machine.
                  </p>
                </details>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {PROVIDERS.filter((item) => item.id !== 'simulation').map((item) => {
                    const active = p.activeProvider === item.id;
                    const serverReady = Boolean(serverCaps?.serverProviders?.[item.id]);
                    const localKeyPresent =
                      (item.id === 'gemini' && Boolean(p.geminiKey.trim())) ||
                      (item.id === 'openai' && Boolean(p.openaiKey.trim())) ||
                      (item.id === 'anthropic' && Boolean(p.anthropicKey.trim())) ||
                      (item.id === 'groq' && Boolean(p.groqKey.trim())) ||
                      (item.id === 'custom' && Boolean(p.customUrl.trim()));
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setProvider({ activeProvider: item.id })}
                        className="text-left rounded-2xl p-4 border transition-all cursor-pointer space-y-1.5 hover:-translate-y-0.5"
                        style={{
                          background: active ? 'var(--bg-active)' : 'var(--bg-elevated)',
                          borderColor: active ? 'var(--border-accent)' : 'var(--border-subtle)',
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                            {(serverReady || localKeyPresent) && (
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" title="Configured" />
                            )}
                            {item.name}
                          </span>
                          <span
                            className="text-[9.5px] font-mono px-1.5 py-0.5 rounded-full border shrink-0"
                            style={{
                              borderColor: 'var(--border-subtle)',
                              color: serverReady || localKeyPresent ? 'var(--accent-emerald)' : 'var(--accent-cyan)',
                            }}
                          >
                            {serverReady ? 'Server Ready' : localKeyPresent ? 'Key Saved' : item.badge}
                          </span>
                        </div>
                        <div className="text-[11px] leading-snug" style={{ color: 'var(--text-muted)' }}>
                          {item.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Symmetrical Full-Width Fallback Bar */}
                {(() => {
                  const demo = PROVIDERS.find((x) => x.id === 'simulation')!;
                  const active = p.activeProvider === 'simulation';
                  return (
                    <button
                      type="button"
                      onClick={() => setProvider({ activeProvider: 'simulation' })}
                      className="w-full text-left rounded-2xl px-4 py-3 border transition-colors cursor-pointer flex flex-wrap items-center justify-between gap-2"
                      style={{
                        background: active ? 'var(--bg-active)' : 'var(--bg-input)',
                        borderColor: active ? 'var(--border-accent)' : 'var(--border-subtle)',
                      }}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-semibold">{demo.name}</span>
                        <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          {demo.desc}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border" style={{ borderColor: 'var(--border-subtle)', color: active ? 'var(--accent-cyan)' : 'var(--text-muted)' }}>
                        {active ? 'Active' : 'Fallback'}
                      </span>
                    </button>
                  );
                })()}

                {/* Dynamic Key & Model Form */}
                {p.activeProvider !== 'simulation' && (
                  <div className="rounded-2xl p-4 border space-y-3" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-strong)' }}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-semibold">
                        Configure {activeMeta.name}
                        {hasServerKeyForActive && (
                          <span className="ml-2 text-[10px] font-mono text-emerald-400">(optional — server key active)</span>
                        )}
                      </div>
                      {activeMeta.keyUrl && (
                        <a
                          href={activeMeta.keyUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-medium hover:underline"
                          style={{ color: 'var(--accent-cyan)' }}
                        >
                          Get {activeMeta.name} key <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    {p.activeProvider === 'gemini' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex items-center px-3 py-2 rounded-xl border" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)' }}>
                          <input type={showKey ? 'text' : 'password'} value={p.geminiKey} onChange={(e) => setProvider({ geminiKey: e.target.value })} placeholder="AIza… (Gemini API key)" className="flex-1 bg-transparent text-xs font-mono focus:outline-none" style={{ color: 'var(--text-primary)' }} />
                          <button type="button" onClick={() => setShowKey((v) => !v)} className="cursor-pointer p-1" style={{ color: 'var(--text-muted)' }}>
                            {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                        <input list="gemini-models" value={p.geminiModel} onChange={(e) => setProvider({ geminiModel: e.target.value })} placeholder="gemini-2.5-flash" className="px-3 py-2 rounded-xl border text-xs font-mono focus:outline-none" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }} />
                        <datalist id="gemini-models">{activeMeta.models?.map((m) => <option key={m} value={m} />)}</datalist>
                      </div>
                    )}

                    {p.activeProvider === 'openai' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex items-center px-3 py-2 rounded-xl border" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)' }}>
                          <input type={showKey ? 'text' : 'password'} value={p.openaiKey} onChange={(e) => setProvider({ openaiKey: e.target.value })} placeholder="sk-… (OpenAI API key)" className="flex-1 bg-transparent text-xs font-mono focus:outline-none" style={{ color: 'var(--text-primary)' }} />
                          <button type="button" onClick={() => setShowKey((v) => !v)} className="cursor-pointer p-1" style={{ color: 'var(--text-muted)' }}>
                            {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                        <input list="openai-models" value={p.openaiModel} onChange={(e) => setProvider({ openaiModel: e.target.value })} placeholder="gpt-4o-mini" className="px-3 py-2 rounded-xl border text-xs font-mono focus:outline-none" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }} />
                        <datalist id="openai-models">{activeMeta.models?.map((m) => <option key={m} value={m} />)}</datalist>
                      </div>
                    )}

                    {p.activeProvider === 'anthropic' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex items-center px-3 py-2 rounded-xl border" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)' }}>
                          <input type={showKey ? 'text' : 'password'} value={p.anthropicKey} onChange={(e) => setProvider({ anthropicKey: e.target.value })} placeholder="sk-ant-… (Anthropic API key)" className="flex-1 bg-transparent text-xs font-mono focus:outline-none" style={{ color: 'var(--text-primary)' }} />
                          <button type="button" onClick={() => setShowKey((v) => !v)} className="cursor-pointer p-1" style={{ color: 'var(--text-muted)' }}>
                            {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                        <input list="claude-models" value={p.anthropicModel} onChange={(e) => setProvider({ anthropicModel: e.target.value })} placeholder="claude-3-5-sonnet-latest" className="px-3 py-2 rounded-xl border text-xs font-mono focus:outline-none" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }} />
                        <datalist id="claude-models">{activeMeta.models?.map((m) => <option key={m} value={m} />)}</datalist>
                      </div>
                    )}

                    {p.activeProvider === 'groq' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex items-center px-3 py-2 rounded-xl border" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)' }}>
                          <input type={showKey ? 'text' : 'password'} value={p.groqKey} onChange={(e) => setProvider({ groqKey: e.target.value })} placeholder="gsk_… (Groq API key)" className="flex-1 bg-transparent text-xs font-mono focus:outline-none" style={{ color: 'var(--text-primary)' }} />
                          <button type="button" onClick={() => setShowKey((v) => !v)} className="cursor-pointer p-1" style={{ color: 'var(--text-muted)' }}>
                            {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                        <input list="groq-models" value={p.groqModel} onChange={(e) => setProvider({ groqModel: e.target.value })} placeholder="llama-3.3-70b-versatile" className="px-3 py-2 rounded-xl border text-xs font-mono focus:outline-none" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }} />
                        <datalist id="groq-models">{activeMeta.models?.map((m) => <option key={m} value={m} />)}</datalist>
                      </div>
                    )}

                    {p.activeProvider === 'ollama' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input type="text" value={p.ollamaUrl} onChange={(e) => setProvider({ ollamaUrl: e.target.value })} placeholder="http://localhost:11434" className="px-3 py-2 rounded-xl border text-xs font-mono focus:outline-none" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }} />
                        <input list="ollama-models" value={p.ollamaModel} onChange={(e) => setProvider({ ollamaModel: e.target.value })} placeholder="llama3.2" className="px-3 py-2 rounded-xl border text-xs font-mono focus:outline-none" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }} />
                        <datalist id="ollama-models">{activeMeta.models?.map((m) => <option key={m} value={m} />)}</datalist>
                      </div>
                    )}

                    {p.activeProvider === 'custom' && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <input type="text" value={p.customUrl} onChange={(e) => setProvider({ customUrl: e.target.value })} placeholder="https://openrouter.ai/api/v1/chat/completions" className="px-3 py-2 rounded-xl border text-xs font-mono focus:outline-none" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }} />
                          <input type={showKey ? 'text' : 'password'} value={p.customKey} onChange={(e) => setProvider({ customKey: e.target.value })} placeholder="Bearer Key (optional)" className="px-3 py-2 rounded-xl border text-xs font-mono focus:outline-none" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }} />
                          <input type="text" value={p.customModel} onChange={(e) => setProvider({ customModel: e.target.value })} placeholder="Model ID" className="px-3 py-2 rounded-xl border text-xs font-mono focus:outline-none" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }} />
                        </div>
                        <p className="text-[11px] m-0" style={{ color: 'var(--text-muted)' }}>
                          HTTPS only: <code>/api/chat</code> enforces SSRF protection (blocks localhost, private RFC1918 IPs, link-local metadata endpoints, and embedded credentials). For local models, use the Ollama option above.
                        </p>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => void runTest()}
                        disabled={testing}
                        className="brand-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer disabled:opacity-60"
                      >
                        {testing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
                        {testing ? 'Testing…' : 'Test Connection'}
                      </button>

                      {testResult && (
                        <div
                          className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl border ${
                            testResult.ok
                              ? 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300'
                              : 'border-rose-400/30 bg-rose-500/10 text-rose-300'
                          }`}
                        >
                          {testResult.ok ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <XCircle className="w-3.5 h-3.5 shrink-0" />}
                          <span>{testResult.message}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {tab === 'overlay' && (
              <div className="space-y-4 max-w-2xl">
                <div className="rounded-2xl p-4 border flex items-center justify-between gap-3" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
                  <div>
                    <div className="text-xs font-semibold">Stealth indicator (in-app only)</div>
                    <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>In the browser, the HUD is part of the page and appears in tab shares. OS exclusion is Electron-only (best-effort).</div>
                  </div>
                  <input type="checkbox" checked={s.stealthMode} onChange={(e) => onUpdateSettings({ ...s, stealthMode: e.target.checked })} className="accent-emerald-400 w-4 h-4 cursor-pointer" />
                </div>

                <div className="rounded-2xl p-4 border space-y-2" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold">Overlay Opacity</span>
                    <span className="font-mono">{Math.round(Math.max(0.86, s.overlayOpacity) * 100)}%</span>
                  </div>
                  <input type="range" min={0.86} max={1} step={0.02} value={Math.max(0.86, s.overlayOpacity)} onChange={(e) => onUpdateSettings({ ...s, overlayOpacity: Number(e.target.value) })} className="w-full accent-sky-400 cursor-pointer" />
                </div>

                <details className="rounded-2xl p-4 border" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
                  <summary className="text-xs font-semibold cursor-pointer">Desktop wrapper options (Electron)</summary>
                  <div className="mt-3 space-y-2">
                    <label className="text-[11px] block" style={{ color: 'var(--text-muted)' }}>Process label (optional desktop app only)</label>
                    <select value={s.processDisguise} onChange={(e) => onUpdateSettings({ ...s, processDisguise: e.target.value as AppSettings['processDisguise'] })} className="w-full px-3 py-2 rounded-xl border text-xs focus:outline-none" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}>
                      <option value="none">InSync (Default)</option>
                      <option value="Terminal">Terminal</option>
                      <option value="Activity Monitor">Activity Monitor</option>
                      <option value="System Settings">System Settings</option>
                    </select>
                  </div>
                </details>
              </div>
            )}

            {(tab === 'profile' || tab === 'knowledge') && (
              <KnowledgeHub
                meetings={state.meetings}
                files={state.files}
                profile={state.profile}
                onUpdateProfile={onUpdateProfile}
                onAddFile={onAddFile}
                onDeleteFile={onDeleteFile}
                onOpenMeeting={(id) => {
                  onOpenMeeting(id);
                  onClose();
                }}
              />
            )}

            {(tab === 'modes' || tab === 'actions') && (
              <ModesStudio
                modes={state.modes}
                activeModeId={activeModeId}
                onSelectMode={onSelectMode}
                onAddMode={onAddMode}
                onDeleteMode={onDeleteMode}
                actions={state.overlayActions}
                onToggleAction={onToggleAction}
                onAddAction={onAddAction}
                onDeleteAction={onDeleteAction}
                skills={state.skills}
                onAddSkill={onAddSkill}
                onDeleteSkill={onDeleteSkill}
              />
            )}

            {tab === 'account' && (
              <div className="space-y-4 max-w-2xl">
                <div className="rounded-2xl p-5 border space-y-4" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
                  <div className="flex items-center gap-3.5">
                    <span className="w-12 h-12 rounded-full flex items-center justify-center text-base font-bold text-slate-950" style={{ background: account.avatarColor }}>
                      {account.name.slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <div className="text-sm font-bold">{account.name}</div>
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {account.email} · {account.isGuest ? 'Guest Demo Workspace' : 'Local Browser Profile (PBKDF2-SHA256 · unencrypted localStorage)'}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="space-y-1">
                      <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>Display Name</span>
                      <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full px-3 py-2 rounded-xl border text-xs focus:outline-none" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }} />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>Role / Title</span>
                      <input type="text" value={editRole} onChange={(e) => setEditRole(e.target.value)} className="w-full px-3 py-2 rounded-xl border text-xs focus:outline-none" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }} />
                    </label>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateAccount(editName, editRole);
                        setSavedFlag(true);
                        setTimeout(() => setSavedFlag(false), 1800);
                      }}
                      className="brand-btn px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
                    >
                      {savedFlag ? 'Profile Saved!' : 'Save Profile'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSignOut();
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border cursor-pointer hover:bg-rose-500/15 text-rose-300"
                      style={{ borderColor: 'rgba(251,113,133,0.35)' }}
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl p-5 border space-y-3" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                    <Shield className="w-4 h-4" />
                    Browser Storage & Data Boundaries
                  </div>
                  <p className="text-xs m-0 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    Meetings, modes, skills, resume, and settings live in browser <code>localStorage</code> as unencrypted JSON separated per local profile (not strong server-side auth or encrypted rest storage). Export a backup or reset this workspace below.
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => downloadTextFile(`insync-${account.id}-backup.json`, JSON.stringify(state, null, 2), 'application/json')} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border cursor-pointer hover:bg-white/10" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)' }}>
                      <Download className="w-3.5 h-3.5" /> Export backup
                    </button>
                    {!confirmClearAll ? (
                      <button
                        type="button"
                        onClick={() => setConfirmClearAll(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border cursor-pointer hover:bg-rose-500/20 text-rose-400"
                        style={{ borderColor: 'rgba(251,113,133,0.35)' }}
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove keys & clear local data
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 border border-rose-500/40 bg-rose-500/10 text-xs">
                        <span className="text-rose-200">Confirm erase?</span>
                        <button
                          type="button"
                          onClick={() => {
                            onResetAll();
                            setConfirmClearAll(false);
                          }}
                          className="px-2.5 py-0.5 rounded-full bg-rose-500 text-white font-semibold cursor-pointer"
                        >
                          Yes, clear
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClearAll(false)}
                          className="px-2 py-0.5 cursor-pointer hover:underline"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {tab === 'about' && <AboutSection />}
          </div>
        </div>
      </div>
    </dialog>
  );
}
