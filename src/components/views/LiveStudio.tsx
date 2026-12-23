import { useEffect, useRef, useState } from 'react';
import {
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
}: LiveStudioProps) {
  const [promptInput, setPromptInput] = useState('');
  const [rightTab, setRightTab] = useState<'copilot' | 'notepad'>('copilot');
  const [micActive, setMicActive] = useState(false);
  const [simRunning, setSimRunning] = useState(false);
  const [sttStatus, setSttStatus] = useState<string>('Ready');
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
    };
  }, []);

  const stopSimulation = () => {
    simTimersRef.current.forEach((id) => window.clearTimeout(id));
    simTimersRef.current = [];
    setSimRunning(false);
  };

  const runSimulation = () => {
    stopSimulation();
    setSessionActive(true);
    setSimRunning(true);
    setSttStatus('Live scenario streaming…');

    const scenarioKey =
      LIVE_SIMULATION_SCENARIOS[mode.id] ? mode.id : 'system-design';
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
        };
        onAddTranscript(entry);
        if (
          settings.autoAnswer &&
          step.channel === 'system' &&
          isQuestionForUser(step.text)
        ) {
          onAsk(step.text, 'Auto Answer', false, true);
        }
        if (idx === steps.length - 1) {
          setSimRunning(false);
          setSttStatus('Scenario complete');
        }
      }, cumulative);
      simTimersRef.current.push(tid);
    });
  };

  const toggleBrowserMic = () => {
    if (micActive) {
      recognitionRef.current?.stop();
      setMicActive(false);
      setSttStatus('Mic paused');
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => {
        continuous: boolean;
        interimResults: boolean;
        lang: string;
        onresult: (e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        continuous: boolean;
        interimResults: boolean;
        lang: string;
        onresult: (e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
    };

    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSttStatus('Browser Speech API unavailable — use Demo Simulator');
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
            });
            if (settings.autoAnswer && questionDetected) {
              onAsk(spoken, 'Mic Auto Answer', false, true);
            }
          }
        }
      }
    };
    rec.onerror = () => {
      setMicActive(false);
      setSttStatus('Mic permission denied or unavailable');
    };
    rec.onend = () => {
      setMicActive(false);
    };
    try {
      rec.start();
      recognitionRef.current = rec;
      setMicActive(true);
      setSessionActive(true);
      setSttStatus('Listening via Web Speech API');
    } catch {
      setSttStatus('Unable to start microphone');
    }
  };

  const handleSave = () => {
    onSaveMeeting();
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2200);
  };

  const lastLatency = [...copilotMessages].reverse().find((m) => m.latency)?.latency;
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

  return (
    <div className="space-y-4 animate-float-in flex flex-col h-full">
      {/* Studio Control Bar */}
      <div className="glass-card rounded-2xl p-3 sm:px-4 sm:py-3 flex flex-col xl:flex-row xl:flex-nowrap xl:items-center justify-between gap-2.5">
        <div className="flex flex-wrap xl:flex-nowrap items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-2 min-w-0 flex-1 sm:flex-none">
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${sessionActive ? 'animate-live-dot' : ''}`}
              style={{ background: sessionActive ? 'var(--accent-emerald)' : 'var(--text-muted)' }}
            />
            <input
              type="text"
              value={sessionTitle}
              onChange={(e) => setSessionTitle(e.target.value)}
              aria-label="Session title"
              className="bg-transparent text-[13px] font-semibold focus:outline-none border-b border-transparent focus:border-indigo-400 px-1 py-0.5 min-w-[160px] sm:w-[215px] truncate"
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
            className={`${simRunning ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' : 'brand-btn border-transparent'} inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer whitespace-nowrap`}
          >
            {simRunning ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            {simRunning ? 'Stop Demo' : 'Run Demo'}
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
              color: settings.autoAnswer ? 'var(--accent-indigo)' : 'var(--text-muted)',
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

      {/* Dual-Channel Audio Strip + Latency Trace */}
      <div className="glass-card rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-5">
          <AudioVisualizer active={simRunning || (sessionActive && transcript.some((t) => t.channel === 'system'))} label="System Audio" color="#38BDF8" />
          <AudioVisualizer active={micActive || simRunning} label="Microphone" color="#34D399" useRealMic={micActive} />
          <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            {sttStatus}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {settings.showLatencyTrace && lastLatency && (
            <div className="flex items-center gap-3 text-[11px] font-mono" style={{ color: 'var(--text-secondary)' }}>
              <span className="inline-flex items-center gap-1" style={{ color: 'var(--accent-emerald)' }}>
                <Zap className="w-3 h-3" />
                TTFT {lastLatency.ttftMs}ms
              </span>
              <span>STT {lastLatency.sttMs}ms</span>
              <span>RAG {lastLatency.routingMs}ms</span>
              <span className="hidden sm:inline">{lastLatency.tokensPerSec} tok/s</span>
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
            {isLiveProvider ? `${providerLabel} Live` : 'Connect AI Key'}
          </button>
        </div>
      </div>

      {/* Optional Captured Screen Thumbnail */}
      {screenPreviewUrl && (
        <div className="glass-card rounded-2xl p-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img src={screenPreviewUrl} alt="Captured screen preview" className="h-14 w-24 object-cover rounded-lg border border-white/15 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs font-semibold">Screen snapshot attached</div>
              <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                Sent with your next question or tap Analyze Screen.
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

      {/* Main Split Workspace: Dual Transcript | Copilot & Notepad */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-[460px]">
        {/* Left: Live Dual-Channel Transcript */}
        <section className="lg:col-span-5 glass-card rounded-2xl flex flex-col overflow-hidden min-h-[380px] max-h-[640px]">
          <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
            <h2 className="text-xs font-semibold uppercase tracking-wider m-0" style={{ color: 'var(--text-secondary)' }}>
              Dual-Channel Transcript
            </h2>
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
                  <p className="text-sm font-medium m-0">No audio captured yet</p>
                  <p className="text-xs max-w-[250px] m-0" style={{ color: 'var(--text-muted)' }}>
                    Click <strong style={{ color: 'var(--text-primary)' }}>Run Live Demo</strong> to simulate an interview with Auto Answer, or use <strong style={{ color: 'var(--text-primary)' }}>Real Mic STT</strong>.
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
                    <span
                      className="text-[11px] font-semibold"
                      style={{ color: item.channel === 'mic' ? 'var(--accent-emerald)' : 'var(--accent-cyan)' }}
                    >
                      {item.speaker} · {item.channel === 'mic' ? 'Mic' : 'System'}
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
              {/* Quick Actions */}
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

              {/* Messages */}
              <div ref={copilotRef} className="flex-1 overflow-y-auto custom-scroll p-4 space-y-3.5">
                {copilotMessages.length === 0 ? (
                  <div className="py-8 text-center space-y-4">
                    <div className="w-11 h-11 rounded-2xl mx-auto flex items-center justify-center" style={{ background: 'var(--bg-active)', color: 'var(--accent-cyan)' }}>
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-semibold m-0">Copilot is standing by</p>
                      <p className="text-xs max-w-[340px] mx-auto m-0" style={{ color: 'var(--text-muted)' }}>
                        Pick a quick starter below, speak via <strong style={{ color: 'var(--text-secondary)' }}>Mic STT</strong>, or run the live demo.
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
                  copilotMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`rounded-2xl p-4 border ${msg.role === 'user' ? 'ml-10' : ''}`}
                      style={{
                        background: msg.role === 'user' ? 'var(--bg-active)' : 'var(--bg-elevated)',
                        borderColor: msg.role === 'user' ? 'var(--border-accent)' : 'var(--border-subtle)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-semibold" style={{ color: msg.role === 'user' ? 'var(--accent-indigo)' : 'var(--accent-cyan)' }}>
                            {msg.role === 'user' ? msg.promptLabel || 'You' : msg.autoTriggered ? '⚡ Auto Answer' : 'InSync Copilot'}
                          </span>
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
                          {msg.latency && (
                            <span className="text-[10px] font-mono hidden sm:inline" style={{ color: 'var(--accent-emerald)' }}>
                              {msg.latency.ttftMs}ms · {msg.latency.tokensPerSec} tok/s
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
                    </div>
                  ))
                )}
              </div>

              {/* Prompt Input */}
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
                  placeholder="Ask Copilot, request a diagram, or type /humanize, /diagram, /bigo…"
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
                placeholder="Jot down quick bullet notes while InSync transcribes beside you. They are merged into your saved meeting summary automatically…"
                className="flex-1 w-full rounded-xl p-3.5 text-sm leading-relaxed border resize-none focus:outline-none custom-scroll"
                style={{
                  background: 'var(--bg-input)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              <div className="flex items-center justify-between text-[10.5px] font-mono" style={{ color: 'var(--text-muted)' }}>
                <span>Markdown friendly · Auto-saved on Save</span>
                <span>{notepad.trim() ? notepad.trim().split(/\s+/).length : 0} words · {notepad.length} chars</span>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
