import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  FileText,
  Home,
  Layers,
  Mic,
  Moon,
  Search,
  Settings,
  Sparkles,
  Sun,
} from 'lucide-react';
import type {
  AppState,
  CopilotMessage,
  MeetingRecord,
  NavView,
  OverlayAction,
  PersonaMode,
  SlashSkill,
  TranscriptEntry,
} from './types';
import { DEFAULT_CALENDAR } from './data/seed';
import { clearAppState, loadAppState, saveAppState } from './lib/storage';
import { generateCopilotAnswer } from './lib/ai';
import { BrandLogo } from './components/BrandLogo';
import { OverlayHUD } from './components/OverlayHUD';
import { CommandPalette } from './components/CommandPalette';
import { CommandHub } from './components/views/CommandHub';
import { LiveStudio } from './components/views/LiveStudio';
import { MeetingsArchive } from './components/views/MeetingsArchive';
import { KnowledgeHub } from './components/views/KnowledgeHub';
import { ModesStudio } from './components/views/ModesStudio';
import { SettingsView } from './components/views/SettingsView';

const NAV_ITEMS: { id: NavView; label: string; short: string; icon: typeof Home }[] = [
  { id: 'hub', label: 'Command Hub', short: 'Hub', icon: Home },
  { id: 'studio', label: 'Live Studio', short: 'Live', icon: Mic },
  { id: 'meetings', label: 'Meetings', short: 'Notes', icon: FileText },
  { id: 'knowledge', label: 'Knowledge & RAG', short: 'RAG', icon: BookOpen },
  { id: 'modes', label: 'Modes & Actions', short: 'Modes', icon: Layers },
  { id: 'settings', label: 'Settings', short: 'Config', icon: Settings },
];

const VALID_VIEWS: NavView[] = ['hub', 'studio', 'meetings', 'knowledge', 'modes', 'settings'];

function getInitialView(): NavView {
  const h = window.location.hash.replace('#', '').toLowerCase() as NavView;
  return VALID_VIEWS.includes(h) ? h : 'hub';
}

export function App() {
  const [state, setState] = useState<AppState>(() => {
    const loaded = loadAppState();
    const params = new URLSearchParams(window.location.search);
    if (params.get('overlay') === '1') {
      return { ...loaded, settings: { ...loaded.settings, overlayVisible: true } };
    }
    if (params.get('theme') === 'light') {
      return { ...loaded, settings: { ...loaded.settings, theme: 'light' } };
    }
    return loaded;
  });
  const [view, setView] = useState<NavView>(getInitialView);
  const [activeModeId, setActiveModeId] = useState<string>('system-design');
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(() => loadAppState().meetings[0]?.id ?? null);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Live Studio session state
  const [sessionActive, setSessionActive] = useState(() => new URLSearchParams(window.location.search).get('sample') === '1');
  const [sessionTitle, setSessionTitle] = useState('Senior System Design — Live Session');
  const [sessionMs, setSessionMs] = useState(() => (new URLSearchParams(window.location.search).get('sample') === '1' ? 142000 : 0));
  const [transcript, setTranscript] = useState<TranscriptEntry[]>(() => {
    if (new URLSearchParams(window.location.search).get('sample') === '1') {
      return loadAppState().meetings[0]?.transcript ?? [];
    }
    return [];
  });
  const [copilotMessages, setCopilotMessages] = useState<CopilotMessage[]>(() => {
    if (new URLSearchParams(window.location.search).get('sample') === '1') {
      return loadAppState().meetings[0]?.copilotHistory ?? [];
    }
    return [];
  });
  const [notepad, setNotepad] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [screenPreviewUrl, setScreenPreviewUrl] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#${view}`);
  }, [view]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2600);
  }, []);

  // Persist locally
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.settings.theme);
  }, [state.settings.theme]);

  // Live session timer
  useEffect(() => {
    if (!sessionActive) return;
    const id = window.setInterval(() => setSessionMs((ms) => ms + 1000), 1000);
    return () => window.clearInterval(id);
  }, [sessionActive]);

  const activeMode: PersonaMode =
    state.modes.find((m) => m.id === activeModeId) ?? state.modes[0];

  const handleToggleOverlay = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, overlayVisible: !prev.settings.overlayVisible },
    }));
  }, []);

  const handleCaptureScreen = useCallback(async () => {
    if (navigator.mediaDevices?.getDisplayMedia) {
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
        const video = document.createElement('video');
        video.srcObject = stream;
        await video.play();
        const canvas = document.createElement('canvas');
        canvas.width = Math.min(1280, video.videoWidth || 960);
        canvas.height = Math.round((canvas.width / (video.videoWidth || 16)) * (video.videoHeight || 9));
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
        setScreenPreviewUrl(canvas.toDataURL('image/png'));
        stream.getTracks().forEach((t) => t.stop());
        showToast('Screen snapshot captured locally (never uploaded).');
        return;
      } catch {
        // User canceled or denied display capture
      }
    }
    showToast('Screen capture canceled or unavailable in this browser.');
  }, [showToast]);

  // Global shortcuts: Ctrl/Cmd+K, Ctrl/Cmd+B, Ctrl/Cmd+H
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (mod && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        handleToggleOverlay();
      } else if (mod && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        void handleCaptureScreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleToggleOverlay, handleCaptureScreen]);

  const handleAsk = useCallback(
    async (prompt: string, label?: string, screenshot = false, autoTriggered = false) => {
      if (isGenerating) return;
      setIsGenerating(true);

      const userMsgId = `u-${Date.now()}`;
      const botMsgId = `a-${Date.now() + 1}`;

      if (!autoTriggered) {
        setCopilotMessages((prev) => [
          ...prev,
          {
            id: userMsgId,
            role: 'user',
            content: prompt,
            promptLabel: label,
            timestamp: sessionMs,
            screenshotAttached: screenshot,
          },
        ]);
      }

      setCopilotMessages((prev) => [
        ...prev,
        {
          id: botMsgId,
          role: 'assistant',
          content: '',
          timestamp: sessionMs,
          autoTriggered,
          streaming: true,
        },
      ]);

      const result = await generateCopilotAnswer({
        prompt,
        mode: activeMode,
        answerLength: state.settings.answerLength,
        transcript,
        profile: state.profile,
        meetings: state.meetings,
        files: state.files,
        providers: state.settings.providers,
        language: state.settings.responseLanguage,
        screenshotAttached: screenshot || Boolean(screenPreviewUrl),
        onToken: (partial) => {
          setCopilotMessages((prev) =>
            prev.map((m) => (m.id === botMsgId ? { ...m, content: partial } : m))
          );
        },
      });

      setCopilotMessages((prev) =>
        prev.map((m) =>
          m.id === botMsgId
            ? {
                ...m,
                content: result.content,
                source: result.source,
                latency: result.latency,
                streaming: false,
              }
            : m
        )
      );

      setState((prev) => {
        const nextTotalQ = prev.usageStats.totalQuestions + 1;
        const nextAvg = Math.round(
          (prev.usageStats.avgTtftMs * prev.usageStats.totalQuestions + result.latency.ttftMs) / nextTotalQ
        );
        const key = result.latency.provider.split(' ')[0];
        return {
          ...prev,
          usageStats: {
            totalQuestions: nextTotalQ,
            totalTokensEst: prev.usageStats.totalTokensEst + result.estimatedTokens,
            avgTtftMs: nextAvg,
            providerCalls: {
              ...prev.usageStats.providerCalls,
              [key]: (prev.usageStats.providerCalls[key] ?? 0) + 1,
            },
          },
        };
      });

      if (screenshot) setScreenPreviewUrl(null);
      setIsGenerating(false);
    },
    [activeMode, isGenerating, screenPreviewUrl, sessionMs, state.files, state.meetings, state.profile, state.settings.answerLength, state.settings.providers, state.settings.responseLanguage, transcript]
  );

  const handleStartLive = (modeId?: string, title?: string) => {
    if (modeId) setActiveModeId(modeId);
    if (title) setSessionTitle(title);
    setSessionActive(true);
    setView('studio');
  };

  const handleSaveMeeting = () => {
    const newMeeting: MeetingRecord = {
      id: `mtg-${Date.now()}`,
      title: sessionTitle.trim() || `InSync Session ${new Date().toLocaleDateString()}`,
      date: new Date().toISOString(),
      durationSec: Math.max(60, Math.round(sessionMs / 1000)),
      modeId: activeMode.id,
      participants: [state.settings.userName || 'You', 'Meeting Guests'],
      summary:
        transcript.length > 0
          ? `Captured ${transcript.length} turns in ${activeMode.name} mode. Key discussion began with: "${transcript[0].text.slice(0, 140)}…"`
          : `Saved session notes and ${copilotMessages.filter((m) => m.role === 'assistant').length} AI answers from ${activeMode.name} mode.`,
      decisions: [
        'Session transcript and copilot Visual Answers archived locally to device vault.',
      ],
      actionItems: [
        { id: `ai-${Date.now()}-1`, owner: 'you', text: 'Review follow-up email draft and send recap to participants.', done: false },
        { id: `ai-${Date.now()}-2`, owner: 'them', text: 'Share feedback and confirm next meeting time.', done: false },
      ],
      notes: notepad,
      transcript: [...transcript],
      copilotHistory: copilotMessages.filter((m) => m.role === 'assistant').slice(-2),
      tags: [activeMode.badge, 'Live Session'],
    };
    setState((prev) => ({ ...prev, meetings: [newMeeting, ...prev.meetings] }));
    setSelectedMeetingId(newMeeting.id);
    showToast('Meeting saved to local archive & RAG index.');
  };

  const handleRunSkill = (skill: SlashSkill) => {
    setView('studio');
    void handleAsk(skill.prompt, `/${skill.command}`);
  };

  return (
    <div className="ambient-bg min-h-screen flex flex-col lg:flex-row">
      {/* Desktop Sidebar Rail */}
      <aside
        className="hidden lg:flex lg:flex-col w-[240px] shrink-0 border-r p-4 justify-between sticky top-0 h-screen"
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 px-2 pt-1">
            <BrandLogo size={34} />
            <div className="min-w-0">
              <div className="text-[15px] font-bold tracking-tight leading-none">InSync</div>
              <div className="text-[10px] font-mono mt-1" style={{ color: 'var(--text-muted)' }}>
                AI Copilot · v1.0
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl border text-xs cursor-pointer transition-colors hover:bg-white/5"
            style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
          >
            <span className="inline-flex items-center gap-2">
              <Search className="w-3.5 h-3.5" />
              Search…
            </span>
            <span className="kbd-pill">Ctrl+K</span>
          </button>

          <nav aria-label="Main navigation" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-colors cursor-pointer"
                  style={{
                    background: active ? 'var(--bg-active)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    borderLeft: active ? '2px solid var(--accent-indigo)' : '2px solid transparent',
                  }}
                >
                  <Icon className="w-4 h-4 shrink-0" style={{ color: active ? 'var(--accent-indigo)' : 'var(--text-muted)' }} />
                  <span className="truncate">{item.label}</span>
                  {item.id === 'studio' && sessionActive && (
                    <span className="ml-auto w-2 h-2 rounded-full animate-live-dot" style={{ background: 'var(--accent-emerald)' }} />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="space-y-2.5 pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <button
            type="button"
            onClick={handleToggleOverlay}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium border cursor-pointer transition-colors hover:bg-white/10"
            style={{
              background: state.settings.overlayVisible ? 'var(--bg-active)' : 'var(--bg-input)',
              borderColor: state.settings.overlayVisible ? 'var(--border-accent)' : 'var(--border-subtle)',
              color: state.settings.overlayVisible ? 'var(--accent-indigo)' : 'var(--text-primary)',
            }}
          >
            <span className="inline-flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              Overlay HUD
            </span>
            <span className="kbd-pill">Ctrl+B</span>
          </button>

          <div className="flex items-center justify-between px-2">
            <span className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
              {state.settings.stealthMode && state.settings.processDisguise !== 'none'
                ? `Disguised: ${state.settings.processDisguise}`
                : 'Local Vault Active'}
            </span>
            <button
              type="button"
              onClick={() =>
                setState((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, theme: prev.settings.theme === 'dark' ? 'light' : 'dark' },
                }))
              }
              title="Toggle theme"
              className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              {state.settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-0">
        {/* Top Mobile/Context Header */}
        <header
          className="sticky top-0 z-30 flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b backdrop-blur-xl"
          style={{ background: 'var(--bg-glass)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="lg:hidden">
              <BrandLogo size={28} />
            </div>
            <span className="text-sm font-semibold truncate">
              {NAV_ITEMS.find((n) => n.id === view)?.label}
            </span>
            <span
              className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full border"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: activeMode.color }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: activeMode.color }} />
              {activeMode.name}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="lg:hidden p-2 rounded-lg border cursor-pointer"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}
              aria-label="Open command palette"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleToggleOverlay}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer transition-colors hover:bg-white/10"
              style={{
                background: state.settings.overlayVisible ? 'var(--bg-active)' : 'var(--bg-input)',
                borderColor: state.settings.overlayVisible ? 'var(--border-accent)' : 'var(--border-strong)',
                color: state.settings.overlayVisible ? 'var(--accent-indigo)' : 'var(--text-primary)',
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{state.settings.overlayVisible ? 'Hide HUD' : 'Floating HUD'}</span>
            </button>
          </div>
        </header>

        {/* Active View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto">
          {view === 'hub' && (
            <CommandHub
              meetings={state.meetings}
              modes={state.modes}
              activeMode={activeMode}
              calendar={DEFAULT_CALENDAR}
              settings={state.settings}
              usageStats={state.usageStats}
              onStartLive={handleStartLive}
              onOpenMeeting={(id) => {
                setSelectedMeetingId(id);
                setView('meetings');
              }}
              onNavigate={(v) => setView(v)}
              onToggleOverlay={handleToggleOverlay}
            />
          )}

          {view === 'studio' && (
            <LiveStudio
              sessionActive={sessionActive}
              setSessionActive={setSessionActive}
              sessionTitle={sessionTitle}
              setSessionTitle={setSessionTitle}
              sessionMs={sessionMs}
              transcript={transcript}
              onAddTranscript={(entry) => setTranscript((prev) => [...prev, entry])}
              copilotMessages={copilotMessages}
              notepad={notepad}
              setNotepad={setNotepad}
              mode={activeMode}
              modes={state.modes}
              onSelectMode={setActiveModeId}
              actions={state.overlayActions}
              skills={state.skills}
              settings={state.settings}
              isGenerating={isGenerating}
              onAsk={(p, lbl, ss, auto) => void handleAsk(p, lbl, ss, auto)}
              onSaveMeeting={handleSaveMeeting}
              onCaptureScreen={() => void handleCaptureScreen()}
              screenPreviewUrl={screenPreviewUrl}
              onClearScreen={() => setScreenPreviewUrl(null)}
              onToggleAutoAnswer={() =>
                setState((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, autoAnswer: !prev.settings.autoAnswer },
                }))
              }
            />
          )}

          {view === 'meetings' && (
            <MeetingsArchive
              meetings={state.meetings}
              selectedId={selectedMeetingId}
              onSelect={setSelectedMeetingId}
              onToggleTask={(mtgId, taskId) =>
                setState((prev) => ({
                  ...prev,
                  meetings: prev.meetings.map((m) =>
                    m.id === mtgId
                      ? {
                          ...m,
                          actionItems: m.actionItems.map((a) =>
                            a.id === taskId ? { ...a, done: !a.done } : a
                          ),
                        }
                      : m
                  ),
                }))
              }
              onDeleteMeeting={(mtgId) => {
                setState((prev) => ({
                  ...prev,
                  meetings: prev.meetings.filter((m) => m.id !== mtgId),
                }));
                showToast('Meeting removed from local archive.');
              }}
              modes={state.modes}
              userName={state.settings.userName}
            />
          )}

          {view === 'knowledge' && (
            <KnowledgeHub
              meetings={state.meetings}
              files={state.files}
              profile={state.profile}
              onUpdateProfile={(profile) => setState((prev) => ({ ...prev, profile }))}
              onAddFile={(file) => {
                setState((prev) => ({ ...prev, files: [file, ...prev.files] }));
                showToast(`Indexed ${file.name} locally.`);
              }}
              onDeleteFile={(id) =>
                setState((prev) => ({ ...prev, files: prev.files.filter((f) => f.id !== id) }))
              }
              onOpenMeeting={(id) => {
                setSelectedMeetingId(id);
                setView('meetings');
              }}
            />
          )}

          {view === 'modes' && (
            <ModesStudio
              modes={state.modes}
              activeModeId={activeMode.id}
              onSelectMode={(id) => {
                setActiveModeId(id);
                showToast('Active mode updated.');
              }}
              onAddMode={(mode: PersonaMode) => {
                setState((prev) => ({ ...prev, modes: [...prev.modes, mode] }));
                showToast(`Created mode "${mode.name}".`);
              }}
              onDeleteMode={(id) =>
                setState((prev) => ({ ...prev, modes: prev.modes.filter((m) => m.id !== id) }))
              }
              actions={state.overlayActions}
              onToggleAction={(id) =>
                setState((prev) => ({
                  ...prev,
                  overlayActions: prev.overlayActions.map((a) =>
                    a.id === id ? { ...a, enabled: !a.enabled } : a
                  ),
                }))
              }
              onAddAction={(action: OverlayAction) => {
                setState((prev) => ({ ...prev, overlayActions: [...prev.overlayActions, action] }));
                showToast(`Added button "${action.label}".`);
              }}
              onDeleteAction={(id) =>
                setState((prev) => ({
                  ...prev,
                  overlayActions: prev.overlayActions.filter((a) => a.id !== id),
                }))
              }
              skills={state.skills}
              onAddSkill={(skill: SlashSkill) => {
                setState((prev) => ({ ...prev, skills: [...prev.skills, skill] }));
                showToast(`Installed /${skill.command}.`);
              }}
              onDeleteSkill={(id) =>
                setState((prev) => ({ ...prev, skills: prev.skills.filter((s) => s.id !== id) }))
              }
            />
          )}

          {view === 'settings' && (
            <SettingsView
              settings={state.settings}
              fullState={state}
              onUpdate={(settings) => setState((prev) => ({ ...prev, settings }))}
              onResetAll={() => {
                setState(clearAppState());
                setTranscript([]);
                setCopilotMessages([]);
                showToast('Workspace reset to factory defaults.');
              }}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t flex items-center justify-around px-1 py-2 backdrop-blur-xl"
        style={{ background: 'var(--bg-glass)', borderColor: 'var(--border-subtle)' }}
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className="flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium cursor-pointer"
              style={{ color: active ? 'var(--accent-indigo)' : 'var(--text-muted)' }}
            >
              <Icon className="w-4 h-4" />
              {item.short}
            </button>
          );
        })}
      </nav>

      {/* Draggable Floating Overlay HUD */}
      <OverlayHUD
        visible={state.settings.overlayVisible}
        onClose={handleToggleOverlay}
        sessionActive={sessionActive}
        sessionMs={sessionMs}
        mode={activeMode}
        actions={state.overlayActions}
        skills={state.skills}
        messages={copilotMessages}
        opacity={state.settings.overlayOpacity}
        onOpacityChange={(val) =>
          setState((prev) => ({ ...prev, settings: { ...prev.settings, overlayOpacity: val } }))
        }
        stealthMode={state.settings.stealthMode}
        isGenerating={isGenerating}
        onAsk={(p, lbl, ss) => void handleAsk(p, lbl, ss)}
        onCaptureScreen={() => void handleCaptureScreen()}
      />

      {/* Native Dialog Spotlight Command Palette */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={setView}
        onSelectMode={setActiveModeId}
        onSelectMeeting={(id) => {
          setSelectedMeetingId(id);
          setView('meetings');
        }}
        onToggleOverlay={handleToggleOverlay}
        onToggleTheme={() =>
          setState((prev) => ({
            ...prev,
            settings: { ...prev.settings, theme: prev.settings.theme === 'dark' ? 'light' : 'dark' },
          }))
        }
        meetings={state.meetings}
        modes={state.modes}
        skills={state.skills}
        onRunSkill={handleRunSkill}
      />

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-full glass-panel text-xs font-medium animate-float-in"
          style={{ borderColor: 'var(--border-accent)', color: 'var(--text-primary)' }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
