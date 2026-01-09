import { useEffect, useRef, useState } from "react";

export default function WaveTimeline({
  progress,
  onSeek,
  isPlaying,
}: {
  progress: number;
  onSeek: (v: number) => void;
  isPlaying: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phase = useRef(0);
  const lastTime = useRef(performance.now());
  const displayAmp = useRef(0);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    let raf: number;

    const draw = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d")!;
      const dpr = window.devicePixelRatio || 1;

      const dt = (now - lastTime.current) / 1000;
      lastTime.current = now;

      const pad = 10 * dpr;
      const w = canvas.clientWidth * dpr - pad * 2;

      const h = canvas.clientHeight * dpr;
      canvas.width = w;
      canvas.height = h;

      ctx.clearRect(0, 0, w, h);

      const center = h / 2;
      const baseAmp = h * 0.35;
      const wavelength = 40 * dpr;
      const fadeWidth = 30 * dpr;

      // Smoothly ease wave in/out
      const targetAmp = isPlaying ? baseAmp : 0;
      displayAmp.current += (targetAmp - displayAmp.current) * 0.08;

      // Phase update (frame-rate independent)
      const speed = 80; // pixels per second
      phase.current += speed * dt;

      const playX = pad + w * progress;

      ctx.lineWidth = 2 * dpr;
      ctx.lineCap = "round";
      ctx.strokeStyle = "#fff";

      ctx.beginPath();
      ctx.moveTo(playX, center);
      ctx.lineTo(w + pad, center);

      ctx.stroke();

      ctx.beginPath();
      for (let x = pad; x < playX; x++) {
        const fade = Math.min((playX - x) / fadeWidth, 1);

        const amp = displayAmp.current * fade;

        const y =
          center +
          Math.sin(((x + phase.current) / wavelength) * Math.PI * 2) * amp;

        ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(playX, center, 5 * dpr, 0, Math.PI * 2);
      ctx.fillStyle = "#fff";
      ctx.fill();

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [progress, isPlaying]);

  const seekFromEvent = (e: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const x = e.clientX - rect.left - 10;
    const pct = x / (rect.width - 20);

    onSeek(Math.min(Math.max(pct, 0), 1) * 100);
  };

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-3 cursor-pointer"
      onPointerDown={(e) => {
        setDragging(true);
        seekFromEvent(e);
      }}
      onPointerMove={(e) => dragging && seekFromEvent(e)}
      onPointerUp={() => setDragging(false)}
      onPointerLeave={() => setDragging(false)}
    />
  );
}
