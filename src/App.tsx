import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  Moon,
  Search,
  Settings,
  Square,
  Sun,
} from 'lucide-react';
import type {
  AppRoute,
  AppState,
  CalendarEvent,
  CopilotMessage,
  MeetingRecord,
  OverlayAction,
  PersonaMode,
  SettingsTab,
  SlashSkill,
  TranscriptEntry,
  UserAccount,
} from './types';
import {
  GUEST_ACCOUNT,
  getActiveSession,
  setActiveSession,
  signOutAccount,
  updateAccountProfile,
} from './lib/auth';
import { clearAppState, loadAppState, saveAppState } from './lib/storage';
import {
  fetchServerCapabilities,
  generateCopilotAnswer,
  isQuestionForUser,
  resolveEffectiveProvider,
  type ServerCapabilities,
} from './lib/ai';
import {
  clearLiveSession,
  createOverlayChannel,
  getDesktopBridge,
  isDocumentPipSupported,
  loadLiveSession,
  mountInteractivePipWindow,
  saveLiveSession,
  type OverlayStatusLabel,
  type OverlaySyncSnapshot,
} from './lib/floatingOverlay';
import { useAudioCapture } from './hooks/useAudioCapture';
import { AuthView } from './components/AuthView';
import { HomeLauncher } from './components/HomeLauncher';
import { SettingsModal } from './components/SettingsModal';
import { CalendarModal } from './components/CalendarModal';
import { OverlayHUD } from './components/OverlayHUD';
import { OverlayWindowView } from './components/OverlayWindowView';
import { CommandPalette } from './components/CommandPalette';
import { LiveStudio } from './components/views/LiveStudio';
import { MeetingsArchive } from './components/views/MeetingsArchive';

function resolveInitialAccount(): UserAccount | null {
  const existing = getActiveSession();
  if (existing) return existing;
  const params = new URLSearchParams(window.location.search);
  // Allow direct preview deep links to enter Guest workspace automatically
  if (params.get('demo') === '1' || params.get('sample') === '1' || params.get('overlay') === '1' || params.get('settings')) {
    setActiveSession(GUEST_ACCOUNT);
    return GUEST_ACCOUNT;
  }
  return null;
}

function resolveInitialRoute(): AppRoute {
  const h = window.location.hash.replace('#', '').toLowerCase();
  if (h === 'studio') return 'studio';
  if (h === 'meetings' || h === 'meeting-detail') return 'meeting-detail';
  return 'home';
}

export function App() {
  const isOverlayWindow =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('overlayWindow') === '1';

  const initialSavedSession = useRef(loadLiveSession());
  const [account, setAccount] = useState<UserAccount | null>(resolveInitialAccount);
  const [state, setState] = useState<AppState>(() => {
    const acc = resolveInitialAccount();
    const loaded = loadAppState(acc?.id, acc?.name);
    const params = new URLSearchParams(window.location.search);
    if (params.get('overlay') === '1') loaded.settings.overlayVisible = true;
    if (params.get('theme') === 'light') loaded.settings.theme = 'light';
    return loaded;
  });

  const [serverCaps, setServerCaps] = useState<ServerCapabilities | null>(null);
  const [route, setRoute] = useState<AppRoute>(resolveInitialRoute);
  const [activeModeId, setActiveModeId] = useState<string>(() => initialSavedSession.current?.activeModeId ?? 'system-design');
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(() => state.meetings[0]?.id ?? null);

  // Modals
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(() => Boolean(new URLSearchParams(window.location.search).get('settings')));
  const [settingsTab, setSettingsTab] = useState<SettingsTab>(() => {
    const s = new URLSearchParams(window.location.search).get('settings') as SettingsTab | null;
    return s ?? 'general';
  });
  const [calendarOpen, setCalendarOpen] = useState(false);

  // Live Studio state (restored from sessionStorage across main-tab reload)
  const isSampleParam = new URLSearchParams(window.location.search).get('sample') === '1';
  const [sessionActive, setSessionActive] = useState(() => isSampleParam || Boolean(initialSavedSession.current?.sessionActive));
  const [sessionTitle, setSessionTitle] = useState(() => initialSavedSession.current?.sessionTitle || 'Senior System Design — Live Session');
  const [sessionMs, setSessionMs] = useState(() => (isSampleParam ? 147000 : initialSavedSession.current?.sessionMs ?? 0));
  const [transcript, setTranscript] = useState<TranscriptEntry[]>(() => {
    if (isSampleParam) return state.meetings[0]?.transcript ?? [];
    return initialSavedSession.current?.transcript ?? [];
  });
  const [copilotMessages, setCopilotMessages] = useState<CopilotMessage[]>(() => {
    if (isSampleParam) return state.meetings[0]?.copilotHistory ?? [];
    return initialSavedSession.current?.copilotMessages ?? [];
  });
  const [notepad, setNotepad] = useState(() => initialSavedSession.current?.notepad ?? '');
  const [isGenerating, setIsGenerating] = useState(false);
  const [screenPreviewUrl, setScreenPreviewUrl] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [focusCaptureSignal, setFocusCaptureSignal] = useState(0);

  // Cross-window floating overlay state (Chromium Document PiP or Electron separate window)
  const [floatingWindowOpen, setFloatingWindowOpen] = useState(false);
  const [floatingStatusNote, setFloatingStatusNote] = useState<string | null>(null);
  const pipControllerRef = useRef<{ win: Window; update: (s: OverlaySyncSnapshot) => void; destroy: () => void } | null>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const askRef = useRef<(prompt: string, label?: string, screenshot?: boolean, autoTriggered?: boolean) => Promise<void>>(async () => {});
  const snapshotRef = useRef<OverlaySyncSnapshot | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2500);
  }, []);

  // Detect serverless proxy & server-configured AI keys
  useEffect(() => {
    void fetchServerCapabilities().then(setServerCaps);
  }, []);

  // Persist isolated per-user vault
  useEffect(() => {
    if (account) saveAppState(state, account.id);
  }, [state, account]);

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.settings.theme);
  }, [state.settings.theme]);

  // Sync URL hash
  useEffect(() => {
    if (!account) return;
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#${route}`);
  }, [route, account]);

  // Live session timer
  useEffect(() => {
    if (!sessionActive) return;
    const id = window.setInterval(() => setSessionMs((ms) => ms + 1000), 1000);
    return () => window.clearInterval(id);
  }, [sessionActive]);

  const activeMode: PersonaMode =
    state.modes.find((m) => m.id === activeModeId) ?? state.modes[0];
  const effectiveProvider = resolveEffectiveProvider(state.settings.providers, serverCaps);

  const handleAuthenticated = (acc: UserAccount) => {
    setAccount(acc);
    const vault = loadAppState(acc.id, acc.name);
    setState(vault);
    setSelectedMeetingId(vault.meetings[0]?.id ?? null);
    setRoute('home');
    showToast(`Welcome, ${acc.name.split(' ')[0]}!`);
  };

  // Centralized audio capture controller (no auto-mic request on mount)
  const capture = useAudioCapture({
    language: 'en-US',
    onFinalTranscript: (spoken) => {
      const questionDetected = isQuestionForUser(spoken);
      setTranscript((prev) => [
        ...prev,
        {
          id: `mic-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          channel: 'mic',
          speaker: state.settings.userName || 'You',
          text: spoken,
          timestamp: sessionMs,
          isQuestion: questionDetected,
          isSimulated: false,
        },
      ]);
      if (state.settings.autoAnswer && questionDetected) {
        void askRef.current(spoken, 'Mic Auto Answer', false, true);
      }
    },
    onSessionStarted: () => setSessionActive(true),
  });

  // Persist active session in sessionStorage so reloading the main tab keeps context + overlay reconnect
  useEffect(() => {
    if (isOverlayWindow) return;
    if (!sessionActive && transcript.length === 0 && copilotMessages.length === 0 && !notepad) return;
    saveLiveSession({
      sessionTitle,
      activeModeId,
      sessionActive,
      sessionMs,
      transcript,
      copilotMessages,
      notepad,
      savedAt: Date.now(),
    });
  }, [isOverlayWindow, sessionTitle, activeModeId, sessionActive, sessionMs, transcript, copilotMessages, notepad]);

  const handleSignOut = () => {
    capture.stopAll();
    clearLiveSession();
    signOutAccount();
    setAccount(null);
    setSessionActive(false);
    setTranscript([]);
    setCopilotMessages([]);
  };

  const handleToggleOverlay = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, overlayVisible: !prev.settings.overlayVisible },
    }));
  }, []);

  const handleOpenSettings = useCallback((tab: SettingsTab = 'general') => {
    setSettingsTab(tab);
    setSettingsOpen(true);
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
        canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height);
        setScreenPreviewUrl(canvas.toDataURL('image/png'));
        stream.getTracks().forEach((t) => t.stop());
        showToast('Screen snapshot ready for Vision AI analysis.');
        return;
      } catch {
        // canceled
      }
    }
    showToast('Screen capture canceled or unavailable in this browser.');
  }, [showToast]);

  // Global hotkeys
  useEffect(() => {
    if (!account) return;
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
  }, [account, handleToggleOverlay, handleCaptureScreen]);

  const handleAsk = useCallback(
    async (prompt: string, label?: string, screenshot = false, autoTriggered = false) => {
      if (isGenerating) return;
      setIsGenerating(true);

      const userMsgId = `u-${Date.now()}`;
      const botMsgId = `a-${Date.now() + 1}`;
      const attachedImage = screenshot || screenPreviewUrl ? screenPreviewUrl : null;

      if (!autoTriggered) {
        setCopilotMessages((prev) => [
          ...prev,
          { id: userMsgId, role: 'user', content: prompt, promptLabel: label, timestamp: sessionMs, screenshotAttached: Boolean(attachedImage) },
        ]);
      }

      setCopilotMessages((prev) => [
        ...prev,
        { id: botMsgId, role: 'assistant', content: '', timestamp: sessionMs, autoTriggered, streaming: true },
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
        imageDataUrl: attachedImage,
        serverCaps,
        onToken: (partial) => {
          setCopilotMessages((prev) => prev.map((m) => (m.id === botMsgId ? { ...m, content: partial } : m)));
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
                citations: result.citations,
                isSimulated: result.isSimulated,
                errorMessage: result.errorMessage,
                retryPrompt: result.errorMessage ? prompt : undefined,
                streaming: false,
              }
            : m
        )
      );

      // Keep usage analytics honest: never mix preview/simulated answers into live telemetry
      if (!result.isSimulated) {
        setState((prev) => {
          const nextQ = prev.usageStats.totalQuestions + 1;
          const measuredTtft =
            result.latency.streamed && typeof result.latency.ttftMs === 'number'
              ? result.latency.ttftMs
              : undefined;
          const nextAvg =
            measuredTtft !== undefined
              ? prev.usageStats.avgTtftMs > 0
                ? Math.round((prev.usageStats.avgTtftMs * prev.usageStats.totalQuestions + measuredTtft) / nextQ)
                : measuredTtft
              : prev.usageStats.avgTtftMs;
          const key = result.latency.provider.split(' ')[0];
          return {
            ...prev,
            usageStats: {
              totalQuestions: nextQ,
              totalTokensEst: prev.usageStats.totalTokensEst + result.estimatedTokens,
              avgTtftMs: nextAvg,
              providerCalls: { ...prev.usageStats.providerCalls, [key]: (prev.usageStats.providerCalls[key] ?? 0) + 1 },
            },
          };
        });
      }

      if (screenshot) setScreenPreviewUrl(null);
      setIsGenerating(false);
    },
    [activeMode, isGenerating, screenPreviewUrl, serverCaps, sessionMs, state.files, state.meetings, state.profile, state.settings.answerLength, state.settings.providers, state.settings.responseLanguage, transcript]
  );

  useEffect(() => {
    askRef.current = handleAsk;
  }, [handleAsk]);

  // Build normalized sync snapshot for Document PiP & Electron separate overlay window
  const latestAssistant = [...copilotMessages].reverse().find((m) => m.role === 'assistant');
  const overlayStatus: OverlayStatusLabel = isGenerating
    ? 'Answering'
    : capture.micMuted
      ? 'Muted'
      : capture.micActive || capture.tabActive
        ? 'Listening'
        : sessionActive
          ? 'Session active'
          : transcript.length > 0
            ? 'Paused'
            : 'Idle';
  const snapshot: OverlaySyncSnapshot = {
    sessionId: sessionTitle,
    sessionActive,
    sessionMs,
    status: overlayStatus,
    modeName: activeMode.name,
    modeBadge: activeMode.badge,
    providerLabel: effectiveProvider.label,
    isLiveProvider: effectiveProvider.id !== 'simulation' && effectiveProvider.hasKey,
    micState: capture.micState,
    micActive: capture.micActive,
    micMuted: capture.micMuted,
    tabActive: capture.tabActive,
    answerText: latestAssistant?.content ?? '',
    answerIsSimulated: Boolean(latestAssistant?.isSimulated || latestAssistant?.latency?.isSimulated),
    answerLatencyLabel: latestAssistant?.latency && !latestAssistant.latency.isSimulated
      ? latestAssistant.latency.streamed && typeof latestAssistant.latency.ttftMs === 'number'
        ? `${latestAssistant.latency.ttftMs}ms TTFT`
        : `${latestAssistant.latency.totalMs}ms`
      : '',
    answerCitations: latestAssistant?.citations?.map((c) => c.title) ?? [],
    answerError: latestAssistant?.errorMessage ?? null,
    isGenerating,
    theme: state.settings.theme,
    updatedAt: Date.now(),
  };
  snapshotRef.current = snapshot;

  // Broadcast live snapshot & handle commands from Electron's separate overlay window
  useEffect(() => {
    if (isOverlayWindow) return;
    const ch = createOverlayChannel();
    channelRef.current = ch;
    if (!ch) return;
    ch.onmessage = (evt) => {
      const data = evt.data as { type?: string; action?: string; prompt?: string; label?: string };
      if (data?.type === 'request-snapshot' && snapshotRef.current) {
        ch.postMessage({ type: 'snapshot', snapshot: snapshotRef.current });
      } else if (data?.type === 'command') {
        if (data.action === 'ask' && data.prompt) void askRef.current(data.prompt, data.label || 'Overlay');
        else if (data.action === 'toggle-mic') void capture.toggleMic();
        else if (data.action === 'toggle-mute') capture.toggleMicMute();
        else if (data.action === 'snap') void handleCaptureScreen();
        else if (data.action === 'stop-all') { capture.stopAll(); setSessionActive(false); }
      }
    };
    return () => {
      ch.close();
      channelRef.current = null;
    };
  }, [isOverlayWindow, capture, handleCaptureScreen]);

  useEffect(() => {
    if (isOverlayWindow) return;
    channelRef.current?.postMessage({ type: 'snapshot', snapshot });
    pipControllerRef.current?.update(snapshot);
  }, [isOverlayWindow, snapshot]);

  // Clean up PiP window if main tab unmounts
  useEffect(() => {
    return () => {
      pipControllerRef.current?.destroy();
      pipControllerRef.current = null;
    };
  }, []);

  const handleOpenFloatingOverlay = useCallback(async () => {
    // 1) Inside Electron desktop wrapper: toggle the real separate always-on-top BrowserWindow
    const bridge = getDesktopBridge();
    if (bridge?.toggleOverlay) {
      const open = await bridge.toggleOverlay();
      setFloatingWindowOpen(open);
      setFloatingStatusNote(open ? 'Separate desktop overlay open (best-effort content protection).' : null);
      showToast(open ? 'Desktop overlay window opened.' : 'Desktop overlay hidden.');
      return;
    }

    // 2) Focus/close existing Document PiP window cleanly
    if (pipControllerRef.current && !pipControllerRef.current.win.closed) {
      pipControllerRef.current.win.focus();
      setFloatingStatusNote('Floating overlay is already open beside your browser.');
      return;
    }

    // 3) Chromium Document Picture-in-Picture (interactive separate window beside other apps)
    if (!isDocumentPipSupported()) {
      const msg = 'Cross-window floating overlay requires Chrome/Edge Document PiP (or the Electron desktop app). Falling back to the in-page panel.';
      setFloatingStatusNote(msg);
      setState((prev) => ({ ...prev, settings: { ...prev.settings, overlayVisible: true } }));
      showToast('Floating PiP unavailable — opened in-page panel.');
      return;
    }

    try {
      const pipApi = (window as unknown as {
        documentPictureInPicture: { requestWindow: (o: { width: number; height: number }) => Promise<Window> };
      }).documentPictureInPicture;
      const pipWin = await pipApi.requestWindow({ width: 390, height: 480 });
      const mounted = mountInteractivePipWindow(pipWin, snapshotRef.current!, {
        onAsk: (p, lbl) => void askRef.current(p, lbl),
        onToggleMic: () => void capture.toggleMic(),
        onToggleMute: () => capture.toggleMicMute(),
        onSnap: () => void handleCaptureScreen(),
        onStopAll: () => { capture.stopAll(); setSessionActive(false); showToast('All capture stopped.'); },
        onClose: () => {
          pipControllerRef.current?.destroy();
          pipControllerRef.current = null;
          setFloatingWindowOpen(false);
        },
      });
      pipWin.addEventListener('pagehide', () => {
        pipControllerRef.current?.destroy();
        pipControllerRef.current = null;
        setFloatingWindowOpen(false);
      });
      pipControllerRef.current = { win: pipWin, update: mounted.update, destroy: mounted.destroy };
      setFloatingWindowOpen(true);
      setFloatingStatusNote('Floating overlay open · Visible in full-screen shares.');
      showToast('Floating overlay window opened.');
    } catch {
      const msg = 'Floating window was blocked or dismissed. Try clicking "Open floating overlay" again, or use the in-page panel.';
      setFloatingStatusNote(msg);
      showToast('Could not open floating overlay window.');
    }
  }, [capture, handleCaptureScreen, showToast]);

  const handleStartLive = (modeId?: string, title?: string) => {
    if (modeId) setActiveModeId(modeId);
    if (title) setSessionTitle(title);
    setSessionActive(true);
    setRoute('studio');
  };

  const handleChooseCapture = () => {
    setSessionActive(false);
    setRoute('studio');
    setFocusCaptureSignal((n) => n + 1);
  };

  const handleSaveMeeting = () => {
    const newMeeting: MeetingRecord = {
      id: `mtg-${Date.now()}`,
      title: sessionTitle.trim() || `InSync Session ${new Date().toLocaleDateString()}`,
      date: new Date().toISOString(),
      durationSec: Math.max(60, Math.round(sessionMs / 1000)),
      modeId: activeMode.id,
      participants: [account?.name || 'You', 'Meeting Guests'],
      summary:
        transcript.length > 0
          ? `Captured ${transcript.length} turns in ${activeMode.name} mode. Opened with: "${transcript[0].text.slice(0, 140)}…"`
          : `Saved session notes and ${copilotMessages.filter((m) => m.role === 'assistant').length} AI answers from ${activeMode.name} mode.`,
      decisions: ['Session transcript and answers saved in browser localStorage (unencrypted).'],
      actionItems: [
        { id: `ai-${Date.now()}-1`, owner: 'you', text: 'Review follow-up email draft and send recap.', done: false },
        { id: `ai-${Date.now()}-2`, owner: 'them', text: 'Confirm next steps and follow-up timing.', done: false },
      ],
      notes: notepad,
      transcript: [...transcript],
      copilotHistory: copilotMessages.filter((m) => m.role === 'assistant').slice(-2),
      tags: [activeMode.badge, 'Live Session'],
      isSample: false,
    };
    setState((prev) => ({ ...prev, meetings: [newMeeting, ...prev.meetings] }));
    setSelectedMeetingId(newMeeting.id);
    showToast('Saved to browser localStorage.');
  };

  // Dedicated standalone overlay window route for Electron
  if (isOverlayWindow) {
    return <OverlayWindowView />;
  }

  // Show Authentication Screen if signed out
  if (!account) {
    return <AuthView onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-canvas)', color: 'var(--text-primary)' }}>
      {/* Sleek macOS-style Top Window Bar (matches original Natively layout) */}
      <header
        className="sticky top-0 z-30 h-14 px-3 sm:px-6 border-b flex items-center justify-between gap-2 sm:gap-4 backdrop-blur-xl"
        style={{ background: 'var(--bg-header)', borderColor: 'var(--border-subtle)' }}
      >
        {/* Left: Back Navigation */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={route === 'home'}
            onClick={() => setRoute('home')}
            title="Back to My InSync"
            aria-label="Back to home"
            className="p-2 rounded-full transition-colors cursor-pointer hover:bg-white/10 disabled:opacity-30 disabled:cursor-default"
            style={{ color: 'var(--text-secondary)' }}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          {(capture.micActive || capture.tabActive) && (
            <button
              type="button"
              onClick={() => { capture.stopAll(); setSessionActive(false); showToast('All capture stopped.'); }}
              title="Stop all active audio capture"
              aria-label="Stop all audio capture"
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-400/35 cursor-pointer hover:bg-rose-500/25"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-live-dot" />
              <span className="hidden sm:inline">{capture.micMuted ? 'Muted' : 'Recording'}</span>
              <Square className="w-2.5 h-2.5 fill-current" />
            </button>
          )}
          {sessionActive && !capture.micActive && !capture.tabActive && route !== 'studio' && (
            <button
              type="button"
              onClick={() => setRoute('studio')}
              className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-400/30 cursor-pointer"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-live-dot" />
              Active
            </button>
          )}
        </div>

        {/* Center: Iconic Spotlight Search Pill */}
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="flex-1 min-w-0 max-w-[440px] flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full border text-[13px] cursor-pointer transition-colors hover:bg-white/[0.08]"
          style={{
            background: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          <Search className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate flex-1 text-left">Search or ask anything…</span>
          <span className="kbd-pill hidden sm:inline-flex">Ctrl+K</span>
        </button>

        {/* Right: Floating Overlay + Theme + Account Avatar + Settings Gear */}
        <div className="flex items-center gap-1 shrink-0 justify-end">
          <button
            type="button"
            onClick={() => void handleOpenFloatingOverlay()}
            title={floatingWindowOpen ? 'Floating overlay open' : 'Open floating overlay beside another app'}
            aria-label="Open floating overlay"
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-medium border cursor-pointer hover:bg-white/10 transition-colors"
            style={{
              borderColor: floatingWindowOpen ? 'rgba(52,211,153,0.4)' : 'var(--border-strong)',
              color: floatingWindowOpen ? 'var(--accent-emerald)' : 'var(--text-primary)',
            }}
          >
            <ExternalLink className="w-3 h-3" />
            {floatingWindowOpen ? 'Floating' : 'Float'}
          </button>
          <button
            type="button"
            onClick={() =>
              setState((prev) => ({
                ...prev,
                settings: { ...prev.settings, theme: prev.settings.theme === 'dark' ? 'light' : 'dark' },
              }))
            }
            title="Toggle Light / Dark theme"
            aria-label="Toggle theme"
            className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            {state.settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => handleOpenSettings('account')}
            title={`${account.name} (${account.isGuest ? 'Guest Demo' : account.email})`}
            aria-label="Open account settings"
            className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-slate-950 cursor-pointer ring-1 ring-white/20 hover:ring-sky-400 transition-all"
            style={{ background: account.avatarColor }}
          >
            {account.name.slice(0, 2).toUpperCase()}
          </button>

          <button
            type="button"
            onClick={() => handleOpenSettings('general')}
            title="Settings"
            aria-label="Open settings"
            className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Settings className="w-[18px] h-[18px]" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {route === 'home' && (
          <HomeLauncher
            meetings={state.meetings}
            calendar={state.calendar}
            calendarConnected={state.settings.calendarConnected}
            stealthMode={state.settings.stealthMode}
            activeMode={activeMode}
            isLiveProvider={effectiveProvider.id !== 'simulation' && effectiveProvider.hasKey}
            isGuest={account.isGuest}
            onToggleStealth={() => {
              setState((prev) => ({
                ...prev,
                settings: { ...prev.settings, stealthMode: !prev.settings.stealthMode },
              }));
              showToast(
                !state.settings.stealthMode
                  ? 'Stealth indicator on (in-app only; tab remains visible in screen shares).'
                  : 'Indicator set to visible in share.'
              );
            }}
            onStartLive={handleStartLive}
            onChooseCapture={handleChooseCapture}
            onOpenMeeting={(id) => {
              setSelectedMeetingId(id);
              setRoute('meeting-detail');
            }}
            onOpenCalendar={() => setCalendarOpen(true)}
            onOpenSettings={handleOpenSettings}
            onToggleOverlay={handleToggleOverlay}
            onOpenFloatingOverlay={() => void handleOpenFloatingOverlay()}
            floatingWindowOpen={floatingWindowOpen}
            onRefresh={() => {
              setState(loadAppState(account.id, account.name));
              showToast('Browser localStorage data refreshed.');
            }}
          />
        )}

        {route === 'studio' && (
          <div className="max-w-[1380px] mx-auto p-4 sm:p-6">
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
              providerLabel={effectiveProvider.label}
              isLiveProvider={effectiveProvider.id !== 'simulation' && effectiveProvider.hasKey}
              onOpenProviders={() => handleOpenSettings('providers')}
              focusCaptureSignal={focusCaptureSignal}
              capture={capture}
              onOpenFloatingOverlay={() => void handleOpenFloatingOverlay()}
              floatingWindowOpen={floatingWindowOpen}
            />
          </div>
        )}

        {route === 'meeting-detail' && (
          <div className="max-w-[1320px] mx-auto p-4 sm:p-6">
            <MeetingsArchive
              meetings={state.meetings}
              selectedId={selectedMeetingId}
              onSelect={setSelectedMeetingId}
              onToggleTask={(mtgId, taskId) =>
                setState((prev) => ({
                  ...prev,
                  meetings: prev.meetings.map((m) =>
                    m.id === mtgId
                      ? { ...m, actionItems: m.actionItems.map((a) => (a.id === taskId ? { ...a, done: !a.done } : a)) }
                      : m
                  ),
                }))
              }
              onDeleteMeeting={(mtgId) => {
                setState((prev) => ({ ...prev, meetings: prev.meetings.filter((m) => m.id !== mtgId) }));
                showToast('Meeting removed from browser storage.');
              }}
              modes={state.modes}
              userName={account.name}
            />
          </div>
        )}
      </main>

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
        providerLabel={effectiveProvider.label}
        isLiveProvider={effectiveProvider.id !== 'simulation' && effectiveProvider.hasKey}
        onOpenProviders={() => handleOpenSettings('providers')}
        preferLeftDock={route === 'studio'}
        floatingWindowOpen={floatingWindowOpen}
        floatingStatusNote={floatingStatusNote}
        onOpenFloatingOverlay={() => void handleOpenFloatingOverlay()}
      />

      {/* Spotlight Command Palette */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onGoHome={() => setRoute('home')}
        onStartLive={() => handleStartLive(activeMode.id)}
        onOpenSettings={handleOpenSettings}
        onSelectMode={setActiveModeId}
        onSelectMeeting={(id) => {
          setSelectedMeetingId(id);
          setRoute('meeting-detail');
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
        onRunSkill={(skill: SlashSkill) => {
          setRoute('studio');
          void handleAsk(skill.prompt, `/${skill.command}`);
        }}
      />

      {/* Tabbed Settings Overlay (incl. Account, RAG, Modes, About & Skills) */}
      <SettingsModal
        open={settingsOpen}
        tab={settingsTab}
        onTabChange={setSettingsTab}
        onClose={() => setSettingsOpen(false)}
        account={account}
        onUpdateAccount={(name, roleTitle) => {
          const next = updateAccountProfile({ id: account.id, name, roleTitle, avatarColor: account.avatarColor });
          if (next) {
            setAccount(next);
            setState((prev) => ({ ...prev, settings: { ...prev.settings, userName: next.name } }));
          }
        }}
        onSignOut={handleSignOut}
        state={state}
        serverCaps={serverCaps}
        activeModeId={activeMode.id}
        onSelectMode={(id) => { setActiveModeId(id); showToast('Active mode updated.'); }}
        onUpdateSettings={(settings) => setState((prev) => ({ ...prev, settings }))}
        onUpdateProfile={(profile) => setState((prev) => ({ ...prev, profile }))}
        onAddFile={(file) => { setState((prev) => ({ ...prev, files: [file, ...prev.files] })); showToast(`Indexed ${file.name}.`); }}
        onDeleteFile={(id) => setState((prev) => ({ ...prev, files: prev.files.filter((f) => f.id !== id) }))}
        onAddMode={(mode: PersonaMode) => { setState((prev) => ({ ...prev, modes: [...prev.modes, mode] })); showToast(`Created "${mode.name}".`); }}
        onDeleteMode={(id) => setState((prev) => ({ ...prev, modes: prev.modes.filter((m) => m.id !== id) }))}
        onToggleAction={(id) =>
          setState((prev) => ({
            ...prev,
            overlayActions: prev.overlayActions.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)),
          }))
        }
        onAddAction={(action: OverlayAction) => { setState((prev) => ({ ...prev, overlayActions: [...prev.overlayActions, action] })); showToast(`Added "${action.label}".`); }}
        onDeleteAction={(id) => setState((prev) => ({ ...prev, overlayActions: prev.overlayActions.filter((a) => a.id !== id) }))}
        onAddSkill={(skill: SlashSkill) => { setState((prev) => ({ ...prev, skills: [...prev.skills, skill] })); showToast(`Installed /${skill.command}.`); }}
        onDeleteSkill={(id) => setState((prev) => ({ ...prev, skills: prev.skills.filter((s) => s.id !== id) }))}
        onOpenMeeting={(id) => { setSelectedMeetingId(id); setRoute('meeting-detail'); }}
        onResetAll={() => {
          capture.stopAll();
          clearLiveSession();
          setState(clearAppState(account.id, account.name));
          setTranscript([]);
          setCopilotMessages([]);
          setSessionActive(false);
          showToast('API keys removed and local workspace reset.');
        }}
      />

      {/* Calendar Sync & .ics Importer Modal */}
      <CalendarModal
        open={calendarOpen}
        onClose={() => setCalendarOpen(false)}
        connected={state.settings.calendarConnected}
        onToggleConnect={(calendarConnected) =>
          setState((prev) => ({ ...prev, settings: { ...prev.settings, calendarConnected } }))
        }
        events={state.calendar}
        modes={state.modes}
        onAddEvent={(evt: CalendarEvent) => {
          setState((prev) => ({ ...prev, calendar: [evt, ...prev.calendar] }));
          showToast(`Added "${evt.title}".`);
        }}
        onDeleteEvent={(id) => setState((prev) => ({ ...prev, calendar: prev.calendar.filter((c) => c.id !== id) }))}
      />

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-full glass-panel text-xs font-medium animate-float-in"
          style={{ borderColor: 'var(--border-accent)' }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
