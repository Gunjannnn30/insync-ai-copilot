import { useCallback, useEffect, useRef, useState } from 'react';

export type MicState =
  | 'idle'
  | 'requesting'
  | 'listening'
  | 'muted'
  | 'denied'
  | 'no-device'
  | 'unsupported'
  | 'error';

export type TabAudioState =
  | 'idle'
  | 'requesting'
  | 'active'
  | 'muted'
  | 'denied'
  | 'no-audio-track'
  | 'unsupported'
  | 'error';

export interface AudioDeviceOption {
  deviceId: string;
  label: string;
}

export interface CaptureIssue {
  kind: 'mic' | 'tab' | 'unsupported';
  state: MicState | TabAudioState;
  message: string;
  recoverable: boolean;
}

interface SpeechRecInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort?: () => void;
}

type SpeechRecCtor = new () => SpeechRecInstance;

export function getSpeechRecognitionCtor(): SpeechRecCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecCtor;
    webkitSpeechRecognition?: SpeechRecCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function classifyMediaError(err: unknown, target: 'mic' | 'tab'): { state: 'denied' | 'no-device' | 'error'; message: string; recoverable: boolean } {
  const name = err instanceof Error ? err.name : (err as { name?: string })?.name || '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
    return {
      state: 'denied',
      message:
        target === 'mic'
          ? 'Microphone access was denied. Allow microphone permission in browser site settings, then retry.'
          : 'Tab/screen audio share was canceled or denied. Choose a tab and enable "Share audio" to monitor levels.',
      recoverable: true,
    };
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') {
    return {
      state: 'no-device',
      message:
        target === 'mic'
          ? 'No usable microphone was found. Connect a microphone or choose another device.'
          : 'No shareable audio source was found.',
      recoverable: true,
    };
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return {
      state: 'error',
      message:
        target === 'mic'
          ? 'Microphone is busy or held by another app. Close the conflicting app and retry.'
          : 'Could not read shared audio track.',
      recoverable: true,
    };
  }
  return {
    state: 'error',
    message: target === 'mic' ? 'Microphone could not start. Check permissions and retry.' : 'Tab audio capture failed.',
    recoverable: true,
  };
}

export function classifySpeechError(code: string): { state: MicState; message: string; shouldAutoRestart: boolean } {
  if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'permission-denied') {
    return {
      state: 'denied',
      message: 'Speech recognition microphone permission denied. Allow mic access in browser settings and retry.',
      shouldAutoRestart: false,
    };
  }
  if (code === 'audio-capture') {
    return {
      state: 'no-device',
      message: 'No audio capture device available for speech recognition. Check your microphone connection.',
      shouldAutoRestart: false,
    };
  }
  if (code === 'network') {
    return {
      state: 'error',
      message: 'Browser speech recognition hit a network error. Retry when online.',
      shouldAutoRestart: false,
    };
  }
  if (code === 'no-speech' || code === 'aborted') {
    return { state: 'listening', message: '', shouldAutoRestart: true };
  }
  return {
    state: 'error',
    message: `Speech recognition stopped (${code}). Click Retry to resume.`,
    shouldAutoRestart: false,
  };
}

export function stopStreamTracks(stream: MediaStream | null | undefined): void {
  if (!stream) return;
  try {
    stream.getTracks().forEach((t) => {
      t.onended = null;
      try {
        t.stop();
      } catch {
        // ignore track stop race
      }
    });
  } catch {
    // ignore
  }
}

export interface UseAudioCaptureOptions {
  language?: string;
  onFinalTranscript: (text: string) => void;
  onSessionStarted?: () => void;
}

export function useAudioCapture({ language = 'en-US', onFinalTranscript, onSessionStarted }: UseAudioCaptureOptions) {
  const [micState, setMicState] = useState<MicState>('idle');
  const [micStream, setMicStream] = useState<MediaStream | null>(null);
  const [micMuted, setMicMuted] = useState(false);
  const [devices, setDevices] = useState<AudioDeviceOption[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');

  const [tabState, setTabState] = useState<TabAudioState>('idle');
  const [tabStream, setTabStream] = useState<MediaStream | null>(null);
  const [tabMuted, setTabMuted] = useState(false);

  const [issue, setIssue] = useState<CaptureIssue | null>(null);

  const micStreamRef = useRef<MediaStream | null>(null);
  const tabStreamRef = useRef<MediaStream | null>(null);
  const recRef = useRef<SpeechRecInstance | null>(null);
  const micEpochRef = useRef(0);
  const wantMicListeningRef = useRef(false);
  const micMutedRef = useRef(false);
  const recentFinalRef = useRef<{ text: string; ts: number }>({ text: '', ts: 0 });
  const onTranscriptRef = useRef(onFinalTranscript);
  const onStartedRef = useRef(onSessionStarted);

  onTranscriptRef.current = onFinalTranscript;
  onStartedRef.current = onSessionStarted;

  const refreshDevices = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.enumerateDevices) return;
    try {
      const list = await navigator.mediaDevices.enumerateDevices();
      const inputs = list
        .filter((d) => d.kind === 'audioinput')
        .map((d, idx) => ({
          deviceId: d.deviceId,
          label: d.label || `Microphone ${idx + 1}`,
        }));
      setDevices(inputs);
    } catch {
      // ignore — never prompt getUserMedia just to list devices
    }
  }, []);

  // Safe device list watcher (never triggers permission prompt on page load)
  useEffect(() => {
    void refreshDevices();
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.addEventListener) return;
    const handler = () => void refreshDevices();
    navigator.mediaDevices.addEventListener('devicechange', handler);
    return () => navigator.mediaDevices.removeEventListener('devicechange', handler);
  }, [refreshDevices]);

  const stopRecognition = useCallback(() => {
    const rec = recRef.current;
    recRef.current = null;
    if (rec) {
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.stop();
      } catch {
        try {
          rec.abort?.();
        } catch {
          // ignore
        }
      }
    }
  }, []);

  const stopMic = useCallback((nextState: MicState = 'idle') => {
    micEpochRef.current += 1;
    wantMicListeningRef.current = false;
    micMutedRef.current = false;
    setMicMuted(false);
    stopRecognition();
    stopStreamTracks(micStreamRef.current);
    micStreamRef.current = null;
    setMicStream(null);
    setMicState(nextState);
  }, [stopRecognition]);

  const stopTabAudio = useCallback((nextState: TabAudioState = 'idle') => {
    setTabMuted(false);
    stopStreamTracks(tabStreamRef.current);
    tabStreamRef.current = null;
    setTabStream(null);
    setTabState(nextState);
  }, []);

  const stopAll = useCallback(() => {
    stopMic('idle');
    stopTabAudio('idle');
    setIssue(null);
  }, [stopMic, stopTabAudio]);

  const startRecognitionLoop = useCallback((epoch: number) => {
    const SpeechRec = getSpeechRecognitionCtor();
    if (!SpeechRec) return false;
    stopRecognition();

    const rec = new SpeechRec();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = language;

    rec.onresult = (event) => {
      if (epoch !== micEpochRef.current || micMutedRef.current) return;
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (!res?.isFinal) continue;
        const spoken = res[0]?.transcript?.trim();
        if (!spoken) continue;
        const now = Date.now();
        // Deduplicate rapid duplicate final events from Web Speech API
        if (spoken === recentFinalRef.current.text && now - recentFinalRef.current.ts < 1500) continue;
        recentFinalRef.current = { text: spoken, ts: now };
        onTranscriptRef.current(spoken);
      }
    };

    rec.onerror = (evt) => {
      if (epoch !== micEpochRef.current) return;
      const info = classifySpeechError(evt?.error || 'unknown');
      if (info.shouldAutoRestart && wantMicListeningRef.current && !micMutedRef.current) {
        return; // onend will restart cleanly
      }
      wantMicListeningRef.current = false;
      setMicState(info.state);
      if (info.message) {
        setIssue({ kind: 'mic', state: info.state, message: info.message, recoverable: true });
      }
      stopStreamTracks(micStreamRef.current);
      micStreamRef.current = null;
      setMicStream(null);
    };

    rec.onend = () => {
      if (epoch !== micEpochRef.current) return;
      if (wantMicListeningRef.current && !micMutedRef.current) {
        window.setTimeout(() => {
          if (epoch === micEpochRef.current && wantMicListeningRef.current && !micMutedRef.current) {
            try {
              rec.start();
            } catch {
              // ignore rapid restart collision
            }
          }
        }, 180);
      }
    };

    try {
      rec.start();
      recRef.current = rec;
      return true;
    } catch {
      return false;
    }
  }, [language, stopRecognition]);

  const startMic = useCallback(async (overrideDeviceId?: string) => {
    const epoch = ++micEpochRef.current;
    setIssue(null);

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMicState('unsupported');
      setIssue({
        kind: 'unsupported',
        state: 'unsupported',
        message: 'Microphone capture is unavailable in this browser context (requires HTTPS or localhost).',
        recoverable: false,
      });
      return;
    }

    stopRecognition();
    stopStreamTracks(micStreamRef.current);
    micStreamRef.current = null;
    setMicStream(null);
    setMicState('requesting');

    const deviceId = overrideDeviceId ?? selectedDeviceId;
    const constraints: MediaStreamConstraints = {
      audio: deviceId ? { deviceId: { exact: deviceId }, echoCancellation: true, noiseSuppression: true } : { echoCancellation: true, noiseSuppression: true },
      video: false,
    };

    try {
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      if (epoch !== micEpochRef.current) {
        stopStreamTracks(stream);
        return;
      }

      const audioTracks = stream.getAudioTracks();
      if (!audioTracks.length) {
        stopStreamTracks(stream);
        setMicState('no-device');
        setIssue({ kind: 'mic', state: 'no-device', message: 'Selected microphone returned no audio track.', recoverable: true });
        return;
      }

      audioTracks.forEach((t) => {
        t.onended = () => {
          if (epoch === micEpochRef.current) {
            stopMic('idle');
            setIssue({ kind: 'mic', state: 'idle', message: 'Microphone disconnected or stopped.', recoverable: true });
          }
        };
      });

      micStreamRef.current = stream;
      setMicStream(stream);
      micMutedRef.current = false;
      setMicMuted(false);
      wantMicListeningRef.current = true;
      void refreshDevices();
      onStartedRef.current?.();

      const hasSpeechApi = Boolean(getSpeechRecognitionCtor());
      if (!hasSpeechApi) {
        setMicState('listening');
        setIssue({
          kind: 'unsupported',
          state: 'unsupported',
          message: 'Live mic level active, but this browser lacks SpeechRecognition for transcription (use Chrome/Edge for Mic STT).',
          recoverable: false,
        });
        return;
      }

      const startedRec = startRecognitionLoop(epoch);
      if (!startedRec) {
        setMicState('error');
        setIssue({
          kind: 'mic',
          state: 'error',
          message: 'Mic audio connected, but speech recognition could not start. Click Retry.',
          recoverable: true,
        });
        return;
      }
      setMicState('listening');
    } catch (err) {
      if (epoch !== micEpochRef.current) return;
      const info = classifyMediaError(err, 'mic');
      setMicState(info.state);
      setIssue({ kind: 'mic', state: info.state, message: info.message, recoverable: info.recoverable });
    }
  }, [refreshDevices, selectedDeviceId, startRecognitionLoop, stopMic, stopRecognition]);

  const toggleMic = useCallback(async () => {
    if (micState === 'listening' || micState === 'muted' || micState === 'requesting') {
      stopMic('idle');
    } else {
      await startMic();
    }
  }, [micState, startMic, stopMic]);

  const toggleMicMute = useCallback(() => {
    const stream = micStreamRef.current;
    if (!stream) return;
    const nextMuted = !micMutedRef.current;
    micMutedRef.current = nextMuted;
    setMicMuted(nextMuted);
    stream.getAudioTracks().forEach((t) => { t.enabled = !nextMuted; });
    if (nextMuted) {
      stopRecognition();
      setMicState('muted');
    } else {
      setMicState('listening');
      if (wantMicListeningRef.current && getSpeechRecognitionCtor()) {
        startRecognitionLoop(micEpochRef.current);
      }
    }
  }, [startRecognitionLoop, stopRecognition]);

  const switchDevice = useCallback(async (deviceId: string) => {
    setSelectedDeviceId(deviceId);
    if (micState === 'listening' || micState === 'muted') {
      await startMic(deviceId);
    }
  }, [micState, startMic]);

  const toggleTabAudio = useCallback(async () => {
    if (tabStreamRef.current) {
      stopTabAudio('idle');
      return;
    }
    setIssue(null);
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getDisplayMedia) {
      setTabState('unsupported');
      setIssue({
        kind: 'unsupported',
        state: 'unsupported',
        message: 'Tab/system audio capture (getDisplayMedia) is not supported in this browser.',
        recoverable: false,
      });
      return;
    }

    setTabState('requesting');
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      // Stop video track immediately since we only measure audio levels
      stream.getVideoTracks().forEach((vt) => { try { vt.stop(); } catch { /* ignore */ } });
      const audioTracks = stream.getAudioTracks();
      if (!audioTracks.length) {
        stopStreamTracks(stream);
        setTabState('no-audio-track');
        setIssue({
          kind: 'tab',
          state: 'no-audio-track',
          message: 'No audio track was shared. Re-open sharing and check "Share tab audio" (or system audio on desktop).',
          recoverable: true,
        });
        return;
      }
      audioTracks.forEach((t) => {
        t.onended = () => {
          stopTabAudio('idle');
        };
      });
      tabStreamRef.current = stream;
      setTabStream(stream);
      setTabMuted(false);
      setTabState('active');
      onStartedRef.current?.();
    } catch (err) {
      const info = classifyMediaError(err, 'tab');
      const nextState: TabAudioState = info.state === 'no-device' ? 'no-audio-track' : info.state;
      setTabState(nextState);
      setIssue({ kind: 'tab', state: nextState, message: info.message, recoverable: info.recoverable });
    }
  }, [stopTabAudio]);

  const toggleTabMute = useCallback(() => {
    const stream = tabStreamRef.current;
    if (!stream) return;
    const nextMuted = !tabMuted;
    setTabMuted(nextMuted);
    stream.getAudioTracks().forEach((t) => { t.enabled = !nextMuted; });
    setTabState(nextMuted ? 'muted' : 'active');
  }, [tabMuted]);

  // Guaranteed cleanup on unmount and page unload
  useEffect(() => {
    const onUnload = () => stopAll();
    window.addEventListener('beforeunload', onUnload);
    return () => {
      window.removeEventListener('beforeunload', onUnload);
      stopAll();
    };
  }, [stopAll]);

  return {
    micState,
    micStream,
    micMuted,
    micActive: micState === 'listening' || micState === 'muted',
    devices,
    selectedDeviceId,
    tabState,
    tabStream,
    tabMuted,
    tabActive: tabState === 'active' || tabState === 'muted',
    issue,
    clearIssue: () => setIssue(null),
    startMic,
    stopMic,
    toggleMic,
    toggleMicMute,
    switchDevice,
    toggleTabAudio,
    toggleTabMute,
    stopAll,
    refreshDevices,
  };
}
