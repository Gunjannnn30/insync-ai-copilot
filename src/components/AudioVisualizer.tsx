import { useEffect, useRef } from 'react';

interface AudioVisualizerProps {
  active: boolean;
  label: string;
  color: string;
  useRealMic?: boolean;
  externalStream?: MediaStream | null;
  simulated?: boolean;
}

export function AudioVisualizer({
  active,
  label,
  color,
  useRealMic = false,
  externalStream = null,
  simulated = false,
}: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let micStream: MediaStream | null = null;
    let audioCtx: AudioContext | null = null;
    let analyser: AnalyserNode | null = null;
    let dataArray: Uint8Array | null = null;
    let phase = Math.random() * 10;

    const bars = 24;

    const connectAnalyser = (stream: MediaStream) => {
      if (!stream.getAudioTracks().length) return;
      audioCtx = new AudioContext();
      const source = audioCtx.createMediaStreamSource(stream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      dataArray = new Uint8Array(analyser.frequencyBinCount);
    };

    const setup = async () => {
      if (!active) return;
      try {
        if (externalStream && externalStream.getAudioTracks().length > 0) {
          connectAnalyser(externalStream);
          return;
        }
        if (useRealMic && navigator.mediaDevices?.getUserMedia) {
          micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          connectAnalyser(micStream);
        }
      } catch {
        // Leave analyser null; visualizer will stay calm/flat unless simulated
      }
    };

    void setup();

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
        if (active) {
          if (dataArray && analyser) {
            level = Math.max(0.14, (dataArray[i % dataArray.length] ?? 18) / 255);
          } else if (simulated) {
            const wave = Math.sin(phase + i * 0.42) * 0.35 + Math.sin(phase * 1.7 + i * 0.9) * 0.25;
            level = Math.max(0.15, Math.min(0.95, 0.48 + wave));
          } else {
            level = 0.14;
          }
        }
        const barH = Math.max(3, level * (h - 4));
        const x = i * (barW + gap);
        const y = (h - barH) / 2;

        ctx.fillStyle = active ? color : 'rgba(148, 163, 184, 0.28)';
        ctx.beginPath();
        ctx.roundRect(x, y, barW, barH, 2);
        ctx.fill();
      }

      if (active) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (micStream) micStream.getTracks().forEach((t) => t.stop());
      if (audioCtx) void audioCtx.close();
    };
  }, [active, color, useRealMic, externalStream, simulated]);

  return (
    <div className="flex items-center gap-2 min-w-0">
      <span
        className={`w-2 h-2 rounded-full shrink-0 ${active ? 'animate-live-dot' : ''}`}
        style={{ background: active ? color : 'var(--text-muted)' }}
      />
      <span className="text-[11px] font-medium truncate shrink-0" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </span>
      <canvas ref={canvasRef} width={108} height={22} className="shrink-0" aria-hidden="true" />
    </div>
  );
}
