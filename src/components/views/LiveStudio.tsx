import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  FileText,
  Mic,
  MicOff,
  Play,
  Radio,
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
}

export function LiveStudio({
  sessionActive: _sessionActive,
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
}: LiveStudioProps) {
  const [promptInput, setPromptInput] = useState('');
  const [rightTab, setRightTab] = useState<'copilot' | 'notepad'>('copilot');
  const [micActive, setMicActive] = useState(false);
  const [tabAudioStream, setTabAudioStream] = useState<MediaStream | null>(null);
  const [simRunning, setSimRunning] = useState(false);
  const [sttStatus, setSttStatus] = useState<string>('Idle — choose Mic STT, Tab Audio, or Preview Demo');
  const [permissionIssue, setPermissionIssue] = useState<{ kind: 'mic' | 'tab' | 'unsupported'; text: string } | null>(null);
  const [savedToast, setSavedToast] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const transcriptRef = useRef<HTMLDivElement | null>(null);
  const copilotRef = useRef<HTMLDivElement | null>(null);
  const simTimersRef = useRef<number[]>([]);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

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

  useEffect(() => {
    return () => {
      simTimersRef.current.forEach((id) => window.clearTimeout(id));
      recognitionRef.current?.stop();
      tabAudioStream?.getTracks().forEach((t) => t.stop());
    };
  }, [tabAudioStream]);

  const stopSimulation = () => {
    simTimersRef.current.forEach((id) => window.clearTimeout(id));
    simTimersRef.current = [];
    setSimRunning(false);
  };

  const runSimulation = () => {
    stopSimulation();
    setPermissionIssue(null);
    setSessionActive(true);
    setSimRunning(true);
    setSttStatus('Preview scenario playing (simulated data)');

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
          setSttStatus('Preview scenario complete');
        }
      }, cumulative);
      simTimersRef.current.push(tid);
    });
  };

  const toggleBrowserMic = () => {
    if (micActive) {
      recognitionRef.current?.stop();
      setMicActive(false);
      setSttStatus('Mic STT paused');
      return;
    }

    setPermissionIssue(null);
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        continuous: boolean;
        interimResults: boolean;
        lang: string;
        onresult: (e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void;
        onerror: (e: { error?: string }) => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        continuous: boolean;
        interimResults: boolean;
        lang: string;
        onresult: (e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void;
        onerror: (e: { error?: string }) => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
    };

    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSttStatus('Web Speech API unavailable');
      setPermissionIssue({
        kind: 'unsupported',
        text: 'This browser does not expose the Web Speech API for live microphone transcription. Use Chrome/Edge for Mic STT, or run the labeled Preview scenario below.',
      });
      return;
    }

    const rec = new SpeechRec();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = 'en-US';
    rec.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          const spoken = event.results[i][0].transcript.trim();
          if (spoken) {
            const questionDetected = isQuestionForUser(spoken);
            onAddTranscript({
              id: `mic-${Date.now()}-${i}`,
              channel: 'mic',
              speaker: settings.userName || 'You',
              text: spoken,
              timestamp: sessionMs,
              isQuestion: questionDetected,
              isSimulated: false,
            });
            if (settings.autoAnswer && questionDetected) {
              onAsk(spoken, 'Mic Auto Answer', false, true);
            }
          }
        }
      }
    };
    rec.onerror = (evt) => {
      setMicActive(false);
      const errCode = evt?.error || 'permission-denied';
      setSttStatus(`Mic STT stopped (${errCode})`);
      setPermissionIssue({
        kind: 'mic',
        text:
          errCode === 'not-allowed' || errCode === 'permission-denied'
            ? 'Microphone permission was blocked. Allow microphone access in your browser site settings, then click Retry Mic.'
            : `Microphone transcription encountered an error (${errCode}). Check your input device or retry.`,
      });
    };
    rec.onend = () => {
      setMicActive(false);
    };
    try {
      rec.start();
      recognitionRef.current = rec;
      setMicActive(true);
      setSessionActive(true);
      setSttStatus('Live Mic STT listening (browser SpeechRecognition)');
    } catch {
      setSttStatus('Unable to start microphone');
      setPermissionIssue({
        kind: 'mic',
        text: 'Could not start microphone transcription. Ensure no other tab holds an exclusive lock and retry.',
      });
    }
  };

  const toggleTabAudio = async () => {
    if (tabAudioStream) {
      tabAudioStream.getTracks().forEach((t) => t.stop());
      setTabAudioStream(null);
      setSttStatus(micActive ? 'Live Mic STT listening' : 'Tab audio monitor stopped');
      return;
    }

    setPermissionIssue(null);
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setPermissionIssue({
        kind: 'unsupported',
        text: 'Tab/system audio capture (getDisplayMedia) is not supported in this browser. Try desktop Chrome or Edge.',
      });
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });
      const audioTracks = stream.getAudioTracks();
      // Stop unnecessary video tracks if we only want level monitoring
      stream.getVideoTracks().forEach((vt) => vt.stop());
      if (audioTracks.length === 0) {
        stream.getTracks().forEach((t) => t.stop());
        setPermissionIssue({
          kind: 'tab',
          text: 'No audio track was shared. When picking a browser tab or screen, check "Share tab audio" so the System Audio level meter can monitor it.',
        });
        return;
      }
      audioTracks[0].addEventListener('ended', () => {
        setTabAudioStream(null);
        setSttStatus(micActive ? 'Live Mic STT listening' : 'Tab audio sharing ended');
      });
      setTabAudioStream(new MediaStream(audioTracks));
      setSessionActive(true);
      setSttStatus('Tab audio level monitor active (transcription is mic-only in browser)');
    } catch {
      setPermissionIssue({
        kind: 'tab',
        text: 'Tab audio sharing was canceled or denied. Click Retry Tab Audio to share a meeting tab with audio enabled.',
      });
    }
  };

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

  const sessionModeBadge = isLiveProvider
    ? micActive
      ? `${providerLabel} + Mic STT`
      : `${providerLabel} Ready`
    : simRunning || hasSimulatedContent
      ? 'Preview Data'
      : micActive
        ? 'Mic Only (No AI Key)'
        : 'Setup Needed';

  return (
    <div className="space-y-4 animate-float-in flex flex-col h-full">
      {/* Studio Control Bar */}
      <div className="glass-card rounded-2xl p-3 sm:px-4 sm:py-3 flex flex-col xl:flex-row xl:flex-nowrap xl:items-center justify-between gap-2.5">
        <div className="flex flex-wrap xl:flex-nowrap items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-2 min-w-0 flex-1 sm:flex-none">
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${micActive || tabAudioStream || simRunning ? 'animate-live-dot' : ''}`}
              style={{
                background: micActive || tabAudioStream ? 'var(--accent-emerald)' : simRunning ? 'var(--accent-amber)' : 'var(--text-muted)',
              }}
            />
            <input
              type="text"
              value={sessionTitle}
              onChange={(e) => setSessionTitle(e.target.value)}
              aria-label="Session title"
              className="bg-transparent text-[13px] font-semibold focus:outline-none border-b border-transparent focus:border-sky-400 px-1 py-0.5 min-w-[160px] sm:w-[210px] truncate"
              style={{ color: 'var(--text-primary)' }}
            />
          </div>

          <select
            value={mode.id}
            onChange={(e) => onSelectMode(e.target.value)}
            aria-label="Active persona mode"
            className="text-xs font-medium rounded-lg px-2 py-1.5 border cursor-pointer focus:outline-none shrink-0"
            style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
          >
            {modes.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.badge})
              </option>
            ))}
          </select>

          <span className="text-[11px] font-mono px-2 py-1 rounded-lg border shrink-0" style={{ background: 'var(--bg-input)', borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
            {formatClock(sessionMs)}
          </span>
        </div>

        <div className="flex flex-wrap xl:flex-nowrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={simRunning ? stopSimulation : runSimulation}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer whitespace-nowrap transition-colors"
            style={{
              background: simRunning ? 'rgba(251,113,133,0.16)' : 'rgba(251,191,36,0.12)',
              borderColor: simRunning ? 'rgba(251,113,133,0.4)' : 'rgba(251,191,36,0.38)',
              color: simRunning ? 'var(--accent-rose)' : 'var(--accent-amber)',
            }}
          >
            {simRunning ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            {simRunning ? 'Stop Preview' : 'Preview Demo'}
          </button>

          <button
            type="button"
            onClick={toggleBrowserMic}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border cursor-pointer transition-colors hover:bg-white/10 whitespace-nowrap"
            style={{
              background: micActive ? 'rgba(52,211,153,0.16)' : 'var(--bg-input)',
              borderColor: micActive ? 'rgba(52,211,153,0.45)' : 'var(--border-strong)',
              color: micActive ? 'var(--accent-emerald)' : 'var(--text-primary)',
            }}
          >
            {micActive ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            {micActive ? 'Stop Mic' : 'Mic STT'}
          </button>

          <button
            type="button"
            onClick={() => void toggleTabAudio()}
            title="Monitor real tab/system audio levels via getDisplayMedia (browser API does not transcribe tab audio natively)"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border cursor-pointer transition-colors hover:bg-white/10 whitespace-nowrap"
            style={{
              background: tabAudioStream ? 'rgba(56,189,248,0.16)' : 'var(--bg-input)',
              borderColor: tabAudioStream ? 'rgba(56,189,248,0.45)' : 'var(--border-strong)',
              color: tabAudioStream ? 'var(--accent-cyan)' : 'var(--text-primary)',
            }}
          >
            {tabAudioStream ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            {tabAudioStream ? 'Stop Tab' : 'Tab Audio'}
          </button>

          <button
            type="button"
            onClick={onCaptureScreen}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border cursor-pointer transition-colors hover:bg-white/10 whitespace-nowrap"
            style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--accent-cyan)' }}
          >
            <Camera className="w-3.5 h-3.5" />
            Snap
          </button>

          <button
            type="button"
            onClick={onToggleAutoAnswer}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border cursor-pointer transition-colors whitespace-nowrap"
            style={{
              background: settings.autoAnswer ? 'var(--bg-active)' : 'var(--bg-input)',
              borderColor: settings.autoAnswer ? 'var(--border-accent)' : 'var(--border-subtle)',
              color: settings.autoAnswer ? 'var(--accent-cyan)' : 'var(--text-muted)',
            }}
          >
            <Radio className="w-3.5 h-3.5" />
            Auto {settings.autoAnswer ? 'On' : 'Off'}
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border cursor-pointer transition-colors hover:bg-white/10 whitespace-nowrap"
            style={{ background: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: savedToast ? 'var(--accent-emerald)' : 'var(--text-primary)' }}
          >
            {savedToast ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            {savedToast ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>

      {/* Explicit Separate Setup Steps Strip (only when not fully configured) */}
      {(!isLiveProvider || !micActive) && (
        <div
          className="rounded-2xl px-4 py-2.5 border flex flex-wrap items-center justify-between gap-2 text-xs"
          style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-[11px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Setup
            </span>
            <button
              type="button"
              onClick={onOpenProviders}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border cursor-pointer transition-colors hover:bg-white/10"
              style={{
                borderColor: isLiveProvider ? 'rgba(52,211,153,0.4)' : 'rgba(251,191,36,0.4)',
                color: isLiveProvider ? 'var(--accent-emerald)' : 'var(--accent-amber)',
              }}
            >
              {isLiveProvider ? <CheckCircle2 className="w-3 h-3" /> : <span className="font-mono text-[10px]">1.</span>}
              {isLiveProvider ? `AI Connected (${providerLabel})` : 'Connect an AI key'}
            </button>
            <button
              type="button"
              onClick={toggleBrowserMic}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border cursor-pointer transition-colors hover:bg-white/10"
              style={{
                borderColor: micActive ? 'rgba(52,211,153,0.4)' : 'var(--border-strong)',
                color: micActive ? 'var(--accent-emerald)' : 'var(--text-secondary)',
              }}
            >
              {micActive ? <CheckCircle2 className="w-3 h-3" /> : <span className="font-mono text-[10px]">2.</span>}
              {micActive ? 'Mic STT active' : 'Start mic capture'}
            </button>
          </div>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded-full border" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
            Status: {sessionModeBadge}
          </span>
        </div>
      )}

      {/* Dual-Channel Audio Monitor & Honest Metrics Strip */}
      <div className="glass-card rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-5">
          <AudioVisualizer
            active={Boolean(tabAudioStream) || simRunning}
            label={tabAudioStream ? 'Tab Audio (Live)' : simRunning ? 'System (Simulated)' : 'Tab Audio'}
            color="#38BDF8"
            externalStream={tabAudioStream}
            simulated={simRunning && !tabAudioStream}
          />
          <AudioVisualizer
            active={micActive || simRunning}
            label={micActive ? 'Mic (Live)' : simRunning ? 'Mic (Simulated)' : 'Microphone'}
            color="#34D399"
            useRealMic={micActive}
            simulated={simRunning && !micActive}
          />
          <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            {sttStatus}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {settings.showLatencyTrace && lastLiveLatency && (
            <div className="flex items-center gap-3 text-[11px] font-mono" style={{ color: 'var(--text-secondary)' }}>
              {lastLiveLatency.streamed && lastLiveLatency.ttftMs !== undefined ? (
                <span className="inline-flex items-center gap-1" style={{ color: 'var(--accent-emerald)' }}>
                  <Zap className="w-3 h-3" />
                  TTFT {lastLiveLatency.ttftMs}ms
                </span>
              ) : (
                <span className="inline-flex items-center gap-1" style={{ color: 'var(--accent-cyan)' }}>
                  <Zap className="w-3 h-3" />
                  Response {lastLiveLatency.totalMs}ms
                </span>
              )}
              <span>Search {lastLiveLatency.routingMs}ms</span>
              {lastLiveLatency.tokensPerSec !== undefined && (
                <span className="hidden sm:inline">{lastLiveLatency.tokensPerSec} tok/s</span>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={onOpenProviders}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full border cursor-pointer transition-colors hover:bg-white/10"
            style={{
              background: isLiveProvider ? 'rgba(52,211,153,0.12)' : 'rgba(251,191,36,0.12)',
              borderColor: isLiveProvider ? 'rgba(52,211,153,0.35)' : 'rgba(251,191,36,0.38)',
              color: isLiveProvider ? 'var(--accent-emerald)' : 'var(--accent-amber)',
            }}
          >
            <Cpu className="w-3 h-3" />
            {isLiveProvider ? `${providerLabel} Live` : 'Preview · Add AI Key'}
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
            <span className="leading-relaxed">{permissionIssue.text}</span>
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
              onClick={() => setPermissionIssue(null)}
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
        <section className="lg:col-span-5 glass-card rounded-2xl flex flex-col overflow-hidden min-h-[380px] max-h-[640px]">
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
        <section className="lg:col-span-7 glass-card rounded-2xl flex flex-col overflow-hidden min-h-[380px] max-h-[640px]">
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
              <div className="px-3.5 py-2 border-b flex items-center gap-1.5 overflow-x-auto custom-scroll" style={{ borderColor: 'var(--border-subtle)' }}>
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
                          <RichContent content={msg.content} />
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
