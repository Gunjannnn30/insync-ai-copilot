import {
  Cpu,
  Download,
  EyeOff,
  Keyboard,
  Moon,
  Shield,
  Sun,
  Trash2,
} from 'lucide-react';
import type { AnswerLength, AppSettings, AppState, ProviderId } from '../../types';
import { downloadTextFile } from '../../lib/storage';

interface SettingsViewProps {
  settings: AppSettings;
  fullState: AppState;
  onUpdate: (next: AppSettings) => void;
  onResetAll: () => void;
}

const PROVIDERS: { id: ProviderId; name: string; desc: string }[] = [
  { id: 'simulation', name: 'Instant Preview', desc: 'Zero-key live streaming simulator with Mermaid & code answers.' },
  { id: 'gemini', name: 'Google Gemini', desc: 'Direct BYOK call to Gemini 2.5 Flash / Pro (low latency, huge context).' },
  { id: 'openai', name: 'OpenAI', desc: 'Direct BYOK call to GPT-4o / GPT-4o-mini.' },
  { id: 'groq', name: 'Groq', desc: 'Ultra-fast LPU inference for near-instant meeting answers.' },
  { id: 'ollama', name: 'Ollama (Local)', desc: '100% offline inference on your own hardware (localhost:11434).' },
  { id: 'custom', name: 'Custom OpenAI-Compatible', desc: 'OpenRouter, LM Studio, vLLM, or LiteLLM proxy endpoint.' },
];

export function SettingsView({ settings, fullState, onUpdate, onResetAll }: SettingsViewProps) {
  const p = settings.providers;
  const setProvider = (patch: Partial<AppSettings['providers']>) =>
    onUpdate({ ...settings, providers: { ...p, ...patch } });

  return (
    <div className="space-y-5 max-w-5xl animate-float-in">
      <div>
        <h1 className="text-2xl font-bold m-0">Settings & Privacy</h1>
        <p className="text-xs sm:text-sm mt-1 m-0" style={{ color: 'var(--text-secondary)' }}>
          All API keys, meetings, and preferences stay strictly in your browser’s local storage—zero backend tracking.
        </p>
      </div>

      {/* AI Providers (BYOK) */}
      <section className="glass-card rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4" style={{ color: 'var(--accent-cyan)' }} />
          <h2 className="text-sm font-semibold m-0">AI Provider (Bring Your Own Key)</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {PROVIDERS.map((item) => {
            const active = p.activeProvider === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setProvider({ activeProvider: item.id })}
                className="text-left rounded-xl p-3.5 border transition-colors cursor-pointer space-y-1"
                style={{
                  background: active ? 'var(--bg-active)' : 'var(--bg-elevated)',
                  borderColor: active ? 'var(--border-accent)' : 'var(--border-subtle)',
                }}
              >
                <div className="text-xs font-semibold">{item.name}</div>
                <div className="text-[11px] leading-snug" style={{ color: 'var(--text-muted)' }}>
                  {item.desc}
                </div>
              </button>
            );
          })}
        </div>

        {p.activeProvider === 'gemini' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            <input
              type="password"
              value={p.geminiKey}
              onChange={(e) => setProvider({ geminiKey: e.target.value })}
              placeholder="Gemini API Key (AIza…)"
              className="text-xs px-3 py-2.5 rounded-xl border focus:outline-none font-mono"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
            />
            <input
              type="text"
              value={p.geminiModel}
              onChange={(e) => setProvider({ geminiModel: e.target.value })}
              placeholder="Model (e.g., gemini-2.5-flash)"
              className="text-xs px-3 py-2.5 rounded-xl border focus:outline-none font-mono"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
            />
          </div>
        )}

        {p.activeProvider === 'openai' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            <input
              type="password"
              value={p.openaiKey}
              onChange={(e) => setProvider({ openaiKey: e.target.value })}
              placeholder="OpenAI API Key (sk-…)"
              className="text-xs px-3 py-2.5 rounded-xl border focus:outline-none font-mono"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
            />
            <input
              type="text"
              value={p.openaiModel}
              onChange={(e) => setProvider({ openaiModel: e.target.value })}
              placeholder="Model (e.g., gpt-4o-mini)"
              className="text-xs px-3 py-2.5 rounded-xl border focus:outline-none font-mono"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
            />
          </div>
        )}

        {p.activeProvider === 'groq' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            <input
              type="password"
              value={p.groqKey}
              onChange={(e) => setProvider({ groqKey: e.target.value })}
              placeholder="Groq API Key (gsk_…)"
              className="text-xs px-3 py-2.5 rounded-xl border focus:outline-none font-mono"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
            />
            <input
              type="text"
              value={p.groqModel}
              onChange={(e) => setProvider({ groqModel: e.target.value })}
              placeholder="Model (e.g., llama-3.3-70b-versatile)"
              className="text-xs px-3 py-2.5 rounded-xl border focus:outline-none font-mono"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
            />
          </div>
        )}

        {p.activeProvider === 'ollama' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            <input
              type="text"
              value={p.ollamaUrl}
              onChange={(e) => setProvider({ ollamaUrl: e.target.value })}
              placeholder="http://localhost:11434"
              className="text-xs px-3 py-2.5 rounded-xl border focus:outline-none font-mono"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
            />
            <input
              type="text"
              value={p.ollamaModel}
              onChange={(e) => setProvider({ ollamaModel: e.target.value })}
              placeholder="Model (e.g., llama3.2)"
              className="text-xs px-3 py-2.5 rounded-xl border focus:outline-none font-mono"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
            />
          </div>
        )}

        {p.activeProvider === 'custom' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
            <input
              type="text"
              value={p.customUrl}
              onChange={(e) => setProvider({ customUrl: e.target.value })}
              placeholder="https://.../v1/chat/completions"
              className="text-xs px-3 py-2.5 rounded-xl border focus:outline-none font-mono"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
            />
            <input
              type="password"
              value={p.customKey}
              onChange={(e) => setProvider({ customKey: e.target.value })}
              placeholder="Bearer API Key (optional)"
              className="text-xs px-3 py-2.5 rounded-xl border focus:outline-none font-mono"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
            />
            <input
              type="text"
              value={p.customModel}
              onChange={(e) => setProvider({ customModel: e.target.value })}
              placeholder="Model ID"
              className="text-xs px-3 py-2.5 rounded-xl border focus:outline-none font-mono"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
            />
          </div>
        )}
      </section>

      {/* Experience & Stealth */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Sun className="w-4 h-4" style={{ color: 'var(--accent-amber)' }} />
            <h2 className="text-sm font-semibold m-0">Appearance & Response Style</h2>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-medium">Theme</span>
            <button
              type="button"
              onClick={() => onUpdate({ ...settings, theme: settings.theme === 'dark' ? 'light' : 'dark' })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer hover:bg-white/10"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)' }}
            >
              {settings.theme === 'dark' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              {settings.theme === 'dark' ? 'Obsidian Dark' : 'Porcelain Light'}
            </button>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium block">Answer Length</span>
            <div className="grid grid-cols-3 gap-2">
              {(['shorter', 'smart', 'longer'] as AnswerLength[]).map((len) => (
                <button
                  key={len}
                  type="button"
                  onClick={() => onUpdate({ ...settings, answerLength: len })}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium capitalize border cursor-pointer"
                  style={{
                    background: settings.answerLength === len ? 'var(--bg-active)' : 'var(--bg-input)',
                    borderColor: settings.answerLength === len ? 'var(--border-accent)' : 'var(--border-subtle)',
                  }}
                >
                  {len}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium block">Default Name in Transcripts</span>
            <input
              type="text"
              value={settings.userName}
              onChange={(e) => onUpdate({ ...settings, userName: e.target.value })}
              className="w-full text-xs px-3 py-2 rounded-xl border focus:outline-none"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-medium">Show Latency Trace Bar</span>
            <input
              type="checkbox"
              checked={settings.showLatencyTrace}
              onChange={(e) => onUpdate({ ...settings, showLatencyTrace: e.target.checked })}
              className="accent-indigo-400 w-4 h-4 cursor-pointer"
            />
          </div>
        </section>

        <section className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <EyeOff className="w-4 h-4" style={{ color: 'var(--accent-emerald)' }} />
            <h2 className="text-sm font-semibold m-0">Overlay & Stealth Mode</h2>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-medium">Stealth Border & Privacy Flag</div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                Marks HUD indicator as private. OS window hiding requires native Electron wrapper.
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.stealthMode}
              onChange={(e) => onUpdate({ ...settings, stealthMode: e.target.checked })}
              className="accent-emerald-400 w-4 h-4 cursor-pointer shrink-0"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium block">Desktop Process Disguise Label</label>
            <select
              value={settings.processDisguise}
              onChange={(e) => onUpdate({ ...settings, processDisguise: e.target.value as AppSettings['processDisguise'] })}
              className="w-full text-xs px-3 py-2 rounded-xl border focus:outline-none"
              style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
            >
              <option value="none">InSync (Default)</option>
              <option value="Terminal">Terminal</option>
              <option value="Activity Monitor">Activity Monitor</option>
              <option value="System Settings">System Settings</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span>Overlay Opacity</span>
              <span className="font-mono">{Math.round(settings.overlayOpacity * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.55}
              max={1}
              step={0.05}
              value={settings.overlayOpacity}
              onChange={(e) => onUpdate({ ...settings, overlayOpacity: Number(e.target.value) })}
              className="w-full accent-indigo-400 cursor-pointer"
            />
          </div>
        </section>
      </div>

      {/* Shortcuts & Data Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4" style={{ color: 'var(--accent-violet)' }} />
            <h2 className="text-sm font-semibold m-0">Keyboard Shortcuts</h2>
          </div>
          <div className="space-y-2 text-xs">
            {[
              { label: 'Command Palette (Spotlight)', keys: 'Ctrl/Cmd + K' },
              { label: 'Toggle Floating Overlay HUD', keys: 'Ctrl/Cmd + B' },
              { label: 'Capture Screen Snapshot', keys: 'Ctrl/Cmd + H' },
              { label: 'Close Palette / Modal', keys: 'Esc' },
            ].map((sc) => (
              <div key={sc.label} className="flex items-center justify-between py-1.5 border-b last:border-0" style={{ borderColor: 'var(--border-subtle)' }}>
                <span style={{ color: 'var(--text-secondary)' }}>{sc.label}</span>
                <span className="kbd-pill">{sc.keys}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4" style={{ color: 'var(--accent-emerald)' }} />
            <h2 className="text-sm font-semibold m-0">Local-First Data Vault</h2>
          </div>
          <p className="text-xs leading-relaxed m-0" style={{ color: 'var(--text-secondary)' }}>
            Export a full JSON backup of your meetings, modes, skills, and profile context, or reset your local workspace back to factory defaults.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => downloadTextFile('insync-backup.json', JSON.stringify(fullState, null, 2), 'application/json')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border cursor-pointer hover:bg-white/10"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)' }}
            >
              <Download className="w-3.5 h-3.5" />
              Export Backup JSON
            </button>
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border cursor-pointer hover:bg-rose-500/20 text-rose-400"
              style={{ borderColor: 'rgba(251,113,133,0.35)' }}
            >
              <Trash2 className="w-3.5 h-3.5" />
              Reset Workspace
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
