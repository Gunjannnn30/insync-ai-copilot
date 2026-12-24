import { useEffect, useRef } from 'react';

interface AudioVisualizerProps {
  active: boolean;
  label: string;
  color: string;
  externalStream?: MediaStream | null;
  muted?: boolean;
  simulated?: boolean;
}

/**
 * Renders live frequency bars from an already-managed MediaStream (never opens
 * a duplicate getUserMedia stream) and safely closes AudioContext on cleanup.
 */
export function AudioVisualizer({
  active,
  label,
  color,
  externalStream = null,
  muted = false,
  simulated = false,
}: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let audioCtx: AudioContext | null = null;
    let source: MediaStreamAudioSourceNode | null = null;
    let analyser: AnalyserNode | null = null;
    let dataArray: Uint8Array | null = null;
    let phase = Math.random() * 10;

    const bars = 24;

    if (active && !muted && externalStream && externalStream.getAudioTracks().some((t) => t.readyState === 'live' && t.enabled)) {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          audioCtx = new AudioCtx();
          source = audioCtx.createMediaStreamSource(externalStream);
          analyser = audioCtx.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);
          dataArray = new Uint8Array(analyser.frequencyBinCount);
        }
      } catch {
        // Leave analyser null; bars remain flat without leaking
      }
    }

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      phase += 0.14;

      if (analyser && dataArray) {
        analyser.getByteFrequencyData(dataArray as Uint8Array<ArrayBuffer>);
      }

      const gap = 3;
      const barW = (w - gap * (bars - 1)) / bars;

      for (let i = 0; i < bars; i++) {
        let level = 0.12;
        if (active && !muted) {
          if (dataArray && analyser) {
            level = Math.max(0.14, (dataArray[i % dataArray.length] ?? 18) / 255);
          } else if (simulated) {
            const wave = Math.sin(phase + i * 0.42) * 0.35 + Math.sin(phase * 1.7 + i * 0.9) * 0.25;
            level = Math.max(0.15, Math.min(0.95, 0.48 + wave));
          }
        }
        const barH = Math.max(3, level * (h - 4));
        const x = i * (barW + gap);
        const y = (h - barH) / 2;

        ctx.fillStyle = active && !muted ? color : 'rgba(148, 163, 184, 0.3)';
        ctx.beginPath();
        ctx.roundRect(x, y, barW, barH, 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      try { source?.disconnect(); } catch { /* ignore */ }
      try { analyser?.disconnect(); } catch { /* ignore */ }
      if (audioCtx && audioCtx.state !== 'closed') {
        audioCtx.close().catch(() => {});
      }
    };
  }, [active, color, externalStream, muted, simulated]);

  return (
    <div className="flex items-center gap-2">
      <span
        className={`w-2 h-2 rounded-full shrink-0 ${active && !muted ? 'animate-live-dot' : ''}`}
        style={{ background: muted ? 'var(--accent-amber)' : active ? color : 'var(--text-muted)' }}
      />
      <span className="text-[11px] font-medium whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </span>
      <canvas
        ref={canvasRef}
        width={112}
        height={24}
        className="rounded shrink-0"
        aria-label={`${label} audio level visualizer`}
      />
    </div>
  );
}
