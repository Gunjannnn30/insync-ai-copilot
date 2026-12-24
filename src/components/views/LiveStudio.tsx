import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  ExternalLink,
  FileText,
  Mic,
  MicOff,
  Play,
  Radio,
  RotateCcw,
  Save,
  Send,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
  Wand2,
  Zap,
} from 'lucide-react';
import type {
  AppSettings,
  CopilotMessage,
  OverlayAction,
  PersonaMode,
  SlashSkill,
  TranscriptEntry,
} from '../../types';
import type { useAudioCapture } from '../../hooks/useAudioCapture';
import { LIVE_SIMULATION_SCENARIOS } from '../../data/seed';
import { isQuestionForUser } from '../../lib/ai';
import { formatClock } from '../../lib/export';
import { AudioVisualizer } from '../AudioVisualizer';
import { RichContent } from '../RichContent';

interface LiveStudioProps {
  sessionActive: boolean;
  setSessionActive: (active: boolean) => void;
  sessionTitle: string;
  setSessionTitle: (title: string) => void;
  sessionMs: number;
  transcript: TranscriptEntry[];
  onAddTranscript: (entry: TranscriptEntry) => void;
  copilotMessages: CopilotMessage[];
  notepad: string;
  setNotepad: (text: string) => void;
  mode: PersonaMode;
  modes: PersonaMode[];
  onSelectMode: (id: string) => void;
  actions: OverlayAction[];
  skills: SlashSkill[];
  settings: AppSettings;
  isGenerating: boolean;
  onAsk: (prompt: string, label?: string, screenshot?: boolean, autoTriggered?: boolean) => void;
  onSaveMeeting: () => void;
  onCaptureScreen: () => void;
  screenPreviewUrl: string | null;
  onClearScreen: () => void;
  onToggleAutoAnswer: () => void;
  providerLabel: string;
  isLiveProvider: boolean;
  onOpenProviders: () => void;
  focusCaptureSignal?: number;
  capture: ReturnType<typeof useAudioCapture>;
  onOpenFloatingOverlay?: () => void;
  floatingWindowOpen?: boolean;
}

function getConcisePreview(content: string): { shortText: string; isLong: boolean; hasDiagram: boolean } {
  const hasDiagram = /```mermaid/i.test(content);
  const withoutBlocks = content.replace(/```[\s\S]*?```/g, '').trim();
  const isLong = hasDiagram || content.length > 360 || withoutBlocks.length > 260;
  if (!isLong) return { shortText: content, isLong: false, hasDiagram };
  const firstLines = withoutBlocks
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 3)
    .join('\n');
  const trimmed = firstLines.length > 240 ? `${firstLines.slice(0, 240).trim()}…` : firstLines;
  return {
    shortText: trimmed || 'Answer ready — expand to view details.',
    isLong: true,
    hasDiagram,
  };
}

export function LiveStudio({
  sessionActive,
  setSessionActive,
  sessionTitle,
  setSessionTitle,
  sessionMs,
  transcript,
  onAddTranscript,
  copilotMessages,
  notepad,
  setNotepad,
  mode,
  modes,
  onSelectMode,
  actions,
  skills,
  settings,
  isGenerating,
  onAsk,
  onSaveMeeting,
  onCaptureScreen,
  screenPreviewUrl,
  onClearScreen,
  onToggleAutoAnswer,
  providerLabel,
  isLiveProvider,
  onOpenProviders,
  focusCaptureSignal = 0,
  capture,
  onOpenFloatingOverlay,
  floatingWindowOpen = false,
}: LiveStudioProps) {
  const [promptInput, setPromptInput] = useState('');
  const [rightTab, setRightTab] = useState<'copilot' | 'notepad'>('copilot');
  const [simRunning, setSimRunning] = useState(false);
  const [simStatus, setSimStatus] = useState<string>('');
  const [savedToast, setSavedToast] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedMsgIds, setExpandedMsgIds] = useState<Record<string, boolean>>({});
  const [highlightCapture, setHighlightCapture] = useState(false);
  const captureBarRef = useRef<HTMLDivElement | null>(null);

  const micActive = capture.micActive;
  const tabAudioStream = capture.tabStream;
  const permissionIssue = capture.issue;

  const micStateLabel: Record<typeof capture.micState, string> = {
    idle: 'Mic ready',
    requesting: 'Requesting mic permission…',
    listening: 'Mic listening (browser SpeechRecognition)',
    muted: 'Mic muted (stream paused)',
    denied: 'Mic permission denied',
    'no-device': 'No microphone detected',
    unsupported: 'SpeechRecognition unavailable',
    error: 'Mic error — retry',
  };
  const sttStatus = simRunning
    ? simStatus
    : capture.tabActive && !micActive
      ? capture.tabMuted
        ? 'Tab audio muted (levels paused)'
        : 'Tab audio levels active (no tab transcription in browser)'
      : micStateLabel[capture.micState];

  useEffect(() => {
    if (!focusCaptureSignal) return;
    setHighlightCapture(true);
    captureBarRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    captureBarRef.current?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true });
    const t = window.setTimeout(() => setHighlightCapture(false), 2000);
    return () => window.clearTimeout(t);
  }, [focusCaptureSignal]);

  const transcriptRef = useRef<HTMLDivElement | null>(null);
  const copilotRef = useRef<HTMLDivElement | null>(null);
  const simTimersRef = useRef<number[]>([]);

  useEffect(() => {
    if (transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
    }
  }, [transcript]);

  useEffect(() => {
    if (copilotRef.current) {
      copilotRef.current.scrollTop = copilotRef.current.scrollHeight;
    }
  }, [copilotMessages]);

  // Only clear simulation timers on unmount; audio capture lifecycle lives in App.tsx
  useEffect(() => {
    return () => {
      simTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const stopSimulation = () => {
    simTimersRef.current.forEach((id) => window.clearTimeout(id));
    simTimersRef.current = [];
    setSimRunning(false);
    setSimStatus('');
  };

  const runSimulation = () => {
    stopSimulation();
    capture.clearIssue();
    setSessionActive(true);
    setSimRunning(true);
    setSimStatus('Preview scenario playing (simulated data)');

    const scenarioKey = LIVE_SIMULATION_SCENARIOS[mode.id] ? mode.id : 'system-design';
    const steps = LIVE_SIMULATION_SCENARIOS[scenarioKey];

    let cumulative = 0;
    steps.forEach((step, idx) => {
      cumulative += step.delayMs;
      const tid = window.setTimeout(() => {
        const entry: TranscriptEntry = {
          id: `tr-${Date.now()}-${idx}`,
          channel: step.channel,
          speaker: step.speaker,
          text: step.text,
          timestamp: cumulative,
          isQuestion: step.isQuestion,
          isSimulated: true,
        };
        onAddTranscript(entry);
        if (settings.autoAnswer && step.channel === 'system' && isQuestionForUser(step.text)) {
          onAsk(step.text, 'Preview Auto-Answer', false, true);
        }
        if (idx === steps.length - 1) {
          setSimRunning(false);
          setSimStatus('Preview scenario complete');
        }
      }, cumulative);
      simTimersRef.current.push(tid);
    });
  };

  const toggleBrowserMic = () => { void capture.toggleMic(); };
  const toggleTabAudio = () => { void capture.toggleTabAudio(); };

  const handleSave = () => {
    onSaveMeeting();
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2200);
  };

  const hasSimulatedContent = transcript.some((t) => t.isSimulated) || copilotMessages.some((m) => m.isSimulated);
  const lastLiveLatency = [...copilotMessages].reverse().find((m) => m.latency && !m.latency.isSimulated)?.latency;
  const enabledActions = actions.filter((a) => a.enabled);

  const sendPrompt = () => {
    const q = promptInput.trim();
    if (!q || isGenerating) return;
    if (q.startsWith('/')) {
      const cmd = q.slice(1).split(' ')[0].toLowerCase();
      const skill = skills.find((s) => s.command.toLowerCase() === cmd);
      if (skill) {
        onAsk(`${skill.prompt} ${q.slice(cmd.length + 1).trim()}`, `/${skill.command}`);
        setPromptInput('');
        return;
      }
    }
    onAsk(q);
    setPromptInput('');
  };

  const _hasSimulated = hasSimulatedContent;
  void _hasSimulated;

  const sessionState: 'idle' | 'active' | 'listening' | 'answering' | 'saved' | 'paused' = savedToast
    ? 'saved'
    : isGenerating
      ? 'answering'
      : micActive || tabAudioStream || simRunning
        ? 'listening'
        : sessionActive
          ? 'active'
          : transcript.length > 0
            ? 'paused'
            : 'idle';

  const stateMeta = {
    idle: { label: 'Idle', color: 'var(--text-muted)' },
    active: { label: 'Session active', color: 'var(--accent-cyan)' },
    listening: { label: simRunning && !micActive && !tabAudioStream ? 'Preview running' : 'Listening', color: simRunning && !micActive && !tabAudioStream ? 'var(--accent-amber)' : 'var(--accent-emerald)' },
    answering: { label: 'Answering', color: 'var(--accent-cyan)' },
    paused: { label: 'Paused', color: 'var(--text-secondary)' },
    saved: { label: 'Saved', color: 'var(--accent-emerald)' },
  }[sessionState];

  return (
    <div className="space-y-4 animate-float-in flex flex-col h-full">
      {/* Focused Studio Toolbar — One Primary Action */}
      <div
        id="capture-controls"
        ref={captureBarRef}
        className="glass-card rounded-2xl px-3 sm:px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 w-full max-w-full min-w-0 transition-shadow duration-300"
        style={
          highlightCapture
            ? { boxShadow: '0 0 0 2px var(--accent-cyan), var(--shadow-card)' }
            : undefined
        }
      >
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <span
            className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full shrink-0"
            style={{ background: 'var(--bg-input)', color: stateMeta.color }}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${sessionState === 'listening' || sessionState === 'answering' ? 'animate-live-dot' : ''}`}
              style={{ background: stateMeta.color }}
            />
            {stateMeta.label}
          </span>

          <input
            type="text"
            value={sessionTitle}
            onChange={(e) => setSessionTitle(e.target.value)}
            aria-label="Session title"
            className="bg-transparent text-sm font-semibold focus:outline-none border-b border-transparent focus:border-sky-400 px-1 py-0.5 min-w-0 w-full sm:w-[210px] truncate"
            style={{ color: 'var(--text-primary)' }}
          />

          <select
            value={mode.id}
            onChange={(e) => onSelectMode(e.target.value)}
            aria-label="Active persona mode"
            className="text-xs font-medium rounded-lg px-2.5 py-1.5 border cursor-pointer focus:outline-none shrink-0"
            style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            {modes.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          <span className="text-xs font-mono tabular-nums shrink-0" style={{ color: 'var(--text-muted)' }}>
            {formatClock(sessionMs)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto sm:shrink-0">
          {/* Primary Action: Start/Stop Mic */}
          <button
            type="button"
            onClick={toggleBrowserMic}
            title="Browser SpeechRecognition (microphone only)"
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
              micActive
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                : 'start-pill-btn'
            }`}
          >
            {micActive ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            {micActive ? 'Stop mic' : 'Start mic'}
          </button>

          {/* Quiet Secondary Controls */}
          {micActive && (
            <button
              type="button"
              onClick={capture.toggleMicMute}
              aria-label={capture.micMuted ? 'Unmute microphone' : 'Mute microphone'}
              title={capture.micMuted ? 'Unmute mic (resumes speech recognition)' : 'Mute mic (pauses speech recognition)'}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer hover:bg-white/8 whitespace-nowrap"
              style={{
                borderColor: capture.micMuted ? 'rgba(243,201,105,0.45)' : 'var(--border-subtle)',
                color: capture.micMuted ? 'var(--accent-amber)' : 'var(--text-secondary)',
              }}
            >
              {capture.micMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              {capture.micMuted ? 'Unmute' : 'Mute'}
            </button>
          )}
          <button
            type="button"
            onClick={() => void toggleTabAudio()}
            title="Measures live tab/system audio levels only (does not transcribe tab audio)"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer hover:bg-white/8 whitespace-nowrap"
            style={{
              background: tabAudioStream ? 'var(--bg-active)' : 'transparent',
              borderColor: 'var(--border-subtle)',
              color: tabAudioStream ? 'var(--accent-cyan)' : 'var(--text-secondary)',
            }}
          >
            {tabAudioStream ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            {tabAudioStream ? 'Stop levels' : 'Tab levels'}
          </button>
          {onOpenFloatingOverlay && (
            <button
              type="button"
              onClick={onOpenFloatingOverlay}
              title="Open separate floating overlay window beside another app"
              aria-label="Open floating overlay"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer hover:bg-white/8 whitespace-nowrap"
              style={{
                borderColor: floatingWindowOpen ? 'rgba(52,211,153,0.4)' : 'var(--border-subtle)',
                color: floatingWindowOpen ? 'var(--accent-emerald)' : 'var(--text-secondary)',
              }}
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Float
            </button>
          )}

          <button
            type="button"
            onClick={onCaptureScreen}
            title="Capture screen frame for vision questions"
            aria-label="Capture screen snapshot"
            className="p-1.5 rounded-lg border cursor-pointer hover:bg-white/8"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
          >
            <Camera className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleAutoAnswer}
            title="Automatically answer questions detected in transcript"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer hover:bg-white/8 whitespace-nowrap"
            style={{
              background: settings.autoAnswer ? 'var(--bg-active)' : 'transparent',
              borderColor: 'var(--border-subtle)',
              color: settings.autoAnswer ? 'var(--accent-cyan)' : 'var(--text-muted)',
            }}
          >
            <Radio className="w-3.5 h-3.5" />
            Auto
          </button>

          <button
            type="button"
            onClick={simRunning ? stopSimulation : runSimulation}
            title="Run simulated conversation preview"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer hover:bg-white/8 whitespace-nowrap"
            style={{
              borderColor: simRunning ? 'rgba(251,113,133,0.4)' : 'var(--border-subtle)',
              color: simRunning ? 'var(--accent-rose)' : 'var(--accent-amber)',
            }}
          >
            {simRunning ? <Square className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 fill-current" />}
            {simRunning ? 'Stop' : 'Demo'}
          </button>

          <button
            type="button"
            onClick={handleSave}
            title="Save session to browser localStorage"
            aria-label="Save session"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer hover:bg-white/8 whitespace-nowrap"
            style={{
              borderColor: 'var(--border-subtle)',
              color: savedToast ? 'var(--accent-emerald)' : 'var(--text-secondary)',
            }}
          >
            {savedToast ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            {savedToast ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>

      {/* Quiet Audio & Provider Strip */}
      <div className="px-4 py-2 rounded-xl border flex flex-wrap items-center justify-between gap-3" style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}>
        <div className="flex flex-wrap items-center gap-4 min-w-0">
          <AudioVisualizer
            active={Boolean(tabAudioStream) || simRunning}
            label={tabAudioStream ? 'Tab levels' : simRunning ? 'System (sim)' : 'Tab levels'}
            color="#38BDF8"
            externalStream={tabAudioStream}
            muted={capture.tabMuted}
            simulated={simRunning && !tabAudioStream}
          />
          <AudioVisualizer
            active={micActive || simRunning}
            label={micActive ? 'Mic' : simRunning ? 'Mic (sim)' : 'Mic'}
            color="#34D399"
            externalStream={capture.micStream}
            muted={capture.micMuted}
            simulated={simRunning && !micActive}
          />
          {capture.devices.length > 0 && (
            <select
              value={capture.selectedDeviceId}
              onChange={(e) => void capture.switchDevice(e.target.value)}
              aria-label="Select microphone device"
              className="text-[11px] rounded-lg px-2 py-1 border max-w-[160px] truncate cursor-pointer focus:outline-none"
              style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              <option value="">Default mic</option>
              {capture.devices.map((d) => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.label}
                </option>
              ))}
            </select>
          )}
          <span className="text-xs hidden lg:inline" aria-live="polite" style={{ color: 'var(--text-muted)' }}>
            {sttStatus}
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs">
          {settings.showLatencyTrace && lastLiveLatency && (
            <div className="flex items-center gap-2.5 font-mono text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              {lastLiveLatency.streamed && lastLiveLatency.ttftMs !== undefined ? (
                <span className="inline-flex items-center gap-1" style={{ color: 'var(--accent-emerald)' }}>
                  <Zap className="w-3 h-3" />
                  {lastLiveLatency.ttftMs}ms TTFT
                </span>
              ) : (
                <span className="inline-flex items-center gap-1" style={{ color: 'var(--accent-cyan)' }}>
                  <Zap className="w-3 h-3" />
                  {lastLiveLatency.totalMs}ms
                </span>
              )}
              <span style={{ color: 'var(--text-muted)' }}>Search {lastLiveLatency.routingMs}ms</span>
            </div>
          )}
          <button
            type="button"
            onClick={onOpenProviders}
            className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer hover:underline"
            style={{ color: isLiveProvider ? 'var(--accent-emerald)' : 'var(--accent-amber)' }}
          >
            <Cpu className="w-3.5 h-3.5" />
            {isLiveProvider ? providerLabel : 'Connect AI key'}
          </button>
        </div>
      </div>

      {/* Graceful Permission / Browser Recovery Banner */}
      {permissionIssue && (
        <div
          role="alert"
          className="rounded-2xl px-4 py-3 border flex flex-wrap items-center justify-between gap-3 text-xs"
          style={{
            background: 'rgba(251, 191, 36, 0.09)',
            borderColor: 'rgba(251, 191, 36, 0.35)',
            color: 'var(--text-primary)',
          }}
        >
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
            <span className="leading-relaxed">{permissionIssue.message}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {permissionIssue.kind === 'mic' && (
              <button
                type="button"
                onClick={toggleBrowserMic}
                className="px-3 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer hover:bg-white/10"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                Retry Mic
              </button>
            )}
            {permissionIssue.kind === 'tab' && (
              <button
                type="button"
                onClick={() => void toggleTabAudio()}
                className="px-3 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer hover:bg-white/10"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                Retry Tab Audio
              </button>
            )}
            <button
              type="button"
              onClick={runSimulation}
              className="px-3 py-1 rounded-lg text-[11px] font-semibold bg-amber-400/20 text-amber-300 border border-amber-400/40 cursor-pointer"
            >
              Try Preview Demo
            </button>
            <button
              type="button"
              onClick={() => capture.clearIssue()}
              className="px-2 py-1 text-[11px] cursor-pointer hover:underline"
              style={{ color: 'var(--text-muted)' }}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Optional Captured Screen Thumbnail */}
      {screenPreviewUrl && (
        <div className="glass-card rounded-2xl p-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img src={screenPreviewUrl} alt="Captured screen preview" className="h-14 w-24 object-cover rounded-lg border border-white/15 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-semibold">Screen snapshot attached</div>
              <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                {isLiveProvider ? 'Sent to your connected Vision AI provider when you click Analyze Now.' : 'Connect a Vision-capable AI key (Gemini/OpenAI/Claude) to analyze this image.'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onAsk(settings.screenshotPrompt, 'Screen Analysis', true)}
              className="brand-btn px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
            >
              Analyze Now
            </button>
            <button
              type="button"
              onClick={onClearScreen}
              className="px-2.5 py-1.5 rounded-lg text-xs border cursor-pointer hover:bg-white/10"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-[460px]">
        {/* Left: Transcript */}
        <section className="lg:col-span-5 glass-card rounded-2xl flex flex-col overflow-hidden min-w-0 min-h-[360px] max-h-[640px]">
          <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider m-0" style={{ color: 'var(--text-secondary)' }}>
                Transcript
              </h2>
              {transcript.some((t) => t.isSimulated) && (
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-400/30">
                  Preview Data
                </span>
              )}
            </div>
            <span className="text-[11px] font-mono" style={{ color: 'var(--text-muted)' }}>
              {transcript.length} turns
            </span>
          </div>
          <div ref={transcriptRef} className="flex-1 overflow-y-auto custom-scroll p-4 space-y-3">
            {transcript.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
                <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: 'var(--bg-input)', color: 'var(--accent-cyan)' }}>
                  <Mic className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium m-0">No transcript yet</p>
                  <p className="text-xs max-w-[270px] m-0 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    Use <strong style={{ color: 'var(--text-primary)' }}>Mic STT</strong> for real microphone speech recognition, or <strong style={{ color: 'var(--text-primary)' }}>Preview Demo</strong> to play a clearly labeled sample conversation.
                  </p>
                </div>
              </div>
            ) : (
              transcript.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-xl p-3 border text-xs space-y-1 ${item.channel === 'mic' ? 'ml-4' : 'mr-4'}`}
                  style={{
                    background: item.channel === 'mic' ? 'rgba(52, 211, 153, 0.08)' : 'var(--bg-elevated)',
                    borderColor: item.isQuestion
                      ? 'var(--border-accent)'
                      : item.channel === 'mic'
                        ? 'rgba(52, 211, 153, 0.25)'
                        : 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5">
                      <span
                        className="text-[11px] font-semibold"
                        style={{ color: item.channel === 'mic' ? 'var(--accent-emerald)' : 'var(--accent-cyan)' }}
                      >
                        {item.speaker} · {item.channel === 'mic' ? 'Mic' : 'System'}
                      </span>
                      {item.isSimulated && (
                        <span className="text-[9.5px] font-mono px-1 rounded bg-amber-500/15 text-amber-300">
                          Simulated
                        </span>
                      )}
                    </span>
                    <span className="text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
                      {formatClock(item.timestamp)}
                    </span>
                  </div>
                  <p className="m-0 leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                    {item.text}
                  </p>
                  {item.isQuestion && (
                    <button
                      type="button"
                      onClick={() => onAsk(item.text, 'Ask Turn')}
                      className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium cursor-pointer hover:underline"
                      style={{ color: 'var(--accent-indigo)' }}
                    >
                      <Sparkles className="w-2.5 h-2.5" />
                      Answer this question
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </section>

        {/* Right: Copilot Stream & Live Notepad */}
        <section className="lg:col-span-7 glass-card rounded-2xl flex flex-col overflow-hidden min-w-0 min-h-[360px] max-h-[640px]">
          <div className="px-4 border-b flex items-center justify-between gap-2" style={{ borderColor: 'var(--border-subtle)' }}>
            <div role="tablist" aria-label="Studio Assistant Panels" className="flex items-center gap-1">
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === 'copilot'}
                onClick={() => setRightTab('copilot')}
                className="insync-tab inline-flex items-center gap-1.5 px-3 py-3 text-xs font-semibold cursor-pointer"
                style={{ color: rightTab === 'copilot' ? 'var(--text-primary)' : 'var(--text-muted)' }}
              >
                <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--accent-indigo)' }} />
                Copilot Answers
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={rightTab === 'notepad'}
                onClick={() => setRightTab('notepad')}
                className="insync-tab inline-flex items-center gap-1.5 px-3 py-3 text-xs font-semibold cursor-pointer"
                style={{ color: rightTab === 'notepad' ? 'var(--text-primary)' : 'var(--text-muted)' }}
              >
                <FileText className="w-3.5 h-3.5" style={{ color: 'var(--accent-amber)' }} />
                Notepad & Recipes
              </button>
            </div>
            <span className="text-[11px] px-2 py-0.5 rounded-md border hidden sm:inline" style={{ borderColor: 'var(--border-subtle)', color: mode.color }}>
              {mode.name}
            </span>
          </div>

          {rightTab === 'copilot' ? (
            <>
              <div className="px-3.5 py-2 border-b flex flex-wrap items-center gap-1.5 min-w-0" style={{ borderColor: 'var(--border-subtle)' }}>
                {enabledActions.map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    disabled={isGenerating}
                    onClick={() => onAsk(act.instruction, act.label)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium shrink-0 border transition-colors cursor-pointer hover:bg-white/10 disabled:opacity-50"
                    style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--text-secondary)' }}
                  >
                    <Wand2 className="w-3 h-3" style={{ color: 'var(--accent-cyan)' }} />
                    {act.label}
                  </button>
                ))}
              </div>

              <div ref={copilotRef} className="flex-1 overflow-y-auto custom-scroll p-4 space-y-3.5">
                {copilotMessages.length === 0 ? (
                  <div className="py-8 text-center space-y-4">
                    <div className="w-11 h-11 rounded-2xl mx-auto flex items-center justify-center" style={{ background: 'var(--bg-active)', color: 'var(--accent-cyan)' }}>
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-semibold m-0">
                        {isLiveProvider ? `${providerLabel} is connected & ready` : 'Preview mode — connect an AI key for live answers'}
                      </p>
                      <p className="text-xs max-w-[360px] mx-auto m-0" style={{ color: 'var(--text-muted)' }}>
                        Pick a quick starter below, ask anything in the input bar, or start <strong style={{ color: 'var(--text-secondary)' }}>Mic STT</strong>.
                      </p>
                    </div>
                    <div className="flex flex-wrap justify-center gap-2 max-w-[460px] mx-auto pt-1">
                      {[
                        'Draw a microservices rate limiter diagram',
                        'Solve Meeting Rooms II in TypeScript',
                        'Walk through a production incident using STAR',
                        'Compare WebSockets vs Server-Sent Events',
                      ].map((starter) => (
                        <button
                          key={starter}
                          type="button"
                          onClick={() => onAsk(starter, 'Starter Prompt')}
                          className="text-[11px] font-medium px-3 py-1.5 rounded-full border cursor-pointer transition-colors hover:bg-white/10"
                          style={{
                            background: 'var(--bg-input)',
                            borderColor: 'var(--border-strong)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {starter}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  copilotMessages.map((msg) => {
                    const isSim = Boolean(msg.isSimulated || msg.latency?.isSimulated);
                    return (
                      <div
                        key={msg.id}
                        className={`rounded-2xl p-4 border ${msg.role === 'user' ? 'ml-10' : ''}`}
                        style={{
                          background: msg.role === 'user' ? 'var(--bg-active)' : 'var(--bg-elevated)',
                          borderColor:
                            msg.role === 'user'
                              ? 'var(--border-accent)'
                              : isSim
                                ? 'rgba(251, 191, 36, 0.28)'
                                : 'var(--border-subtle)',
                        }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-semibold" style={{ color: msg.role === 'user' ? 'var(--accent-indigo)' : 'var(--accent-cyan)' }}>
                              {msg.role === 'user' ? msg.promptLabel || 'You' : msg.autoTriggered ? 'Auto Answer' : 'InSync Copilot'}
                            </span>
                            {isSim && (
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-400/30">
                                Simulated Preview
                              </span>
                            )}
                            {msg.source && (
                              <span
                                className="text-[10px] font-medium px-1.5 py-0.5 rounded border"
                                style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                              >
                                {msg.source}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {msg.latency && !isSim && (
                              <span className="text-[10px] font-mono hidden sm:inline" style={{ color: msg.latency.streamed ? 'var(--accent-emerald)' : 'var(--accent-cyan)' }}>
                                {msg.latency.streamed && msg.latency.ttftMs !== undefined
                                  ? `TTFT ${msg.latency.ttftMs}ms · ${msg.latency.totalMs}ms total`
                                  : `Response ${msg.latency.totalMs}ms`}
                              </span>
                            )}
                            {msg.role === 'assistant' && !msg.streaming && msg.errorMessage && msg.retryPrompt && (
                              <button
                                type="button"
                                onClick={() => onAsk(msg.retryPrompt!, 'Retry')}
                                className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md border border-rose-400/40 text-rose-300 cursor-pointer hover:bg-rose-500/15"
                              >
                                <RotateCcw className="w-2.5 h-2.5" />
                                Retry
                              </button>
                            )}
                            {msg.role === 'assistant' && !msg.streaming && (
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(msg.content);
                                  setCopiedId(msg.id);
                                  setTimeout(() => setCopiedId((cur) => (cur === msg.id ? null : cur)), 1500);
                                }}
                                title="Copy answer"
                                className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md border cursor-pointer hover:bg-white/10"
                                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                              >
                                {copiedId === msg.id ? <Check className="w-2.5 h-2.5 text-emerald-400" /> : <Copy className="w-2.5 h-2.5" />}
                                {copiedId === msg.id ? 'Copied' : 'Copy'}
                              </button>
                            )}
                          </div>
                        </div>
                        {msg.role === 'assistant' ? (
                          (() => {
                            const { shortText, isLong, hasDiagram } = getConcisePreview(msg.content);
                            const isExpanded = Boolean(expandedMsgIds[msg.id]) || msg.streaming;
                            const shouldCollapse = isLong && !isExpanded && Boolean(msg.autoTriggered || hasDiagram || msg.content.length > 420);
                            return (
                              <div className="space-y-2">
                                <RichContent
                                  content={shouldCollapse ? shortText : msg.content}
                                  compactDiagrams={Boolean(msg.autoTriggered && !isExpanded)}
                                />
                                {isLong && !msg.streaming && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedMsgIds((prev) => ({
                                        ...prev,
                                        [msg.id]: !isExpanded,
                                      }))
                                    }
                                    className="text-[11px] font-medium cursor-pointer hover:underline"
                                    style={{ color: 'var(--accent-cyan)' }}
                                  >
                                    {shouldCollapse
                                      ? hasDiagram
                                        ? 'Show full answer & diagram'
                                        : 'Show full answer'
                                      : 'Collapse'}
                                  </button>
                                )}
                              </div>
                            );
                          })()
                        ) : (
                          <p className="text-[13px] m-0">{msg.content}</p>
                        )}
                        {msg.citations && msg.citations.length > 0 && (
                          <div className="mt-2.5 pt-2 border-t flex flex-wrap items-center gap-1.5" style={{ borderColor: 'var(--border-subtle)' }}>
                            <span className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>
                              Keyword sources:
                            </span>
                            {msg.citations.map((cit, ci) => (
                              <span
                                key={`${cit.title}-${ci}`}
                                className="text-[10px] font-mono px-1.5 py-0.5 rounded border"
                                style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                              >
                                {cit.title} ({Math.round(cit.score * 100)}%)
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              <div className="p-3 border-t flex items-center gap-2" style={{ borderColor: 'var(--border-subtle)' }}>
                <input
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendPrompt();
                    }
                  }}
                  placeholder={isLiveProvider ? 'Ask Copilot anything, request a diagram, or type /skill…' : 'Ask a question (preview mode — add an AI key for live answers)…'}
                  className="flex-1 text-xs sm:text-[13px] px-3.5 py-2.5 rounded-xl border focus:outline-none"
                  style={{
                    background: 'var(--bg-input)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                />
                <button
                  type="button"
                  onClick={sendPrompt}
                  disabled={!promptInput.trim() || isGenerating}
                  className="brand-btn px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col p-4 gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { label: 'What did I miss?', prompt: 'Summarize the last few transcript turns and tell me what I missed.' },
                  { label: 'Write TL;DR', prompt: 'Give me a bold headline TL;DR and 3 bullet takeaways from this session.' },
                  { label: 'List action items', prompt: 'Extract clear action items split into Yours and Theirs.' },
                ].map((recipe) => (
                  <button
                    key={recipe.label}
                    type="button"
                    onClick={() => {
                      setRightTab('copilot');
                      onAsk(recipe.prompt, recipe.label);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium border cursor-pointer hover:bg-white/10"
                    style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--accent-amber)' }}
                  >
                    <Wand2 className="w-3 h-3" />
                    {recipe.label}
                  </button>
                ))}
              </div>
              <textarea
                value={notepad}
                onChange={(e) => setNotepad(e.target.value)}
                placeholder="Jot down quick bullet notes while InSync runs beside you. Saved locally in your browser when you click Save…"
                className="flex-1 w-full rounded-xl p-3.5 text-sm leading-relaxed border resize-none focus:outline-none custom-scroll"
                style={{
                  background: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              <div className="flex items-center justify-between text-[10.5px] font-mono" style={{ color: 'var(--text-muted)' }}>
                <span>Markdown friendly · Saved in browser localStorage</span>
                <span>{notepad.trim() ? notepad.trim().split(/\s+/).length : 0} words · {notepad.length} chars</span>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
