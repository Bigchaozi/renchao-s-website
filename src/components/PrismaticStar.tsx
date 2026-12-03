import { useEffect, useRef } from 'react';

const NUM_ARMS = 8; // 4 cardinal + 4 diagonal

export default function PrismaticStar() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let size = 480;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = canvas.clientWidth || 480;
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawSpikePath = (
      cx: number,
      cy: number,
      radii: number[],
      innerRadii: number[]
    ) => {
      ctx.beginPath();
      const total = NUM_ARMS * 2;
      for (let i = 0; i < total; i++) {
        const angle = (i * Math.PI) / NUM_ARMS - Math.PI / 2;
        const isTip = i % 2 === 0;
        const r = isTip ? radii[i / 2] : innerRadii[(i - 1) / 2];
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    };

    const drawFrame = (now: number) => {
      const t = reduced ? 0.6 : now * 0.0017; // ~3.7s cycle
      const cx = size * 0.5;
      const cy = size * 0.5;
      const baseR = size * 0.41;

      ctx.clearRect(0, 0, size, size);

      // Compute asymmetric breathing radii for each of the 8 spikes
      const tipRadii: number[] = [];
      const valleyRadii: number[] = [];
      const innerCutRadii: number[] = [];
      const innerCutValleys: number[] = [];

      for (let a = 0; a < NUM_ARMS; a++) {
        const isCardinal = a % 2 === 0;
        const waveA = Math.sin(t - a * 0.92);
        const waveB = Math.cos(t * 1.45 + a * 1.65);
        const breath = 0.78 + 0.24 * waveA + 0.1 * waveB;
        const armBase = isCardinal ? baseR * 1.04 : baseR * 0.88;
        const tipR = armBase * breath;
        tipRadii.push(tipR);

        const valleyBreath = 0.92 + 0.12 * Math.sin(t * 1.2 + a * 0.8);
        valleyRadii.push(size * 0.095 * valleyBreath);

        innerCutRadii.push(tipR * 0.31);
        innerCutValleys.push(size * 0.036 * valleyBreath);
      }

      // Soft ambient blooming light haze behind star
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(cx, cy, size * 0.04, cx, cy, size * 0.46);
      glow.addColorStop(0, 'rgba(38, 124, 255, 0.22)');
      glow.addColorStop(0.42, 'rgba(99, 102, 241, 0.12)');
      glow.addColorStop(0.75, 'rgba(255, 214, 102, 0.04)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, size, size);

      // Travelling chromatic dispersion bands (cyan, cobalt blue, gold-lime, magenta)
      const bands = [
        {
          shiftAngle: t * 0.9,
          colorA: 'rgba(22, 119, 255, 0.55)',
          colorB: 'rgba(56, 232, 255, 0.78)',
          scale: 1.0,
          lineWidth: 2.2,
          fillAlpha: 0.15,
        },
        {
          shiftAngle: t * 0.9 + 1.9,
          colorA: 'rgba(235, 72, 255, 0.48)',
          colorB: 'rgba(139, 92, 246, 0.65)',
          scale: 0.96,
          lineWidth: 2.0,
          fillAlpha: 0.11,
        },
        {
          shiftAngle: t * 0.9 + 3.8,
          colorA: 'rgba(233, 255, 106, 0.45)',
          colorB: 'rgba(255, 180, 90, 0.55)',
          scale: 0.91,
          lineWidth: 1.6,
          fillAlpha: 0.09,
        },
      ];

      for (const band of bands) {
        const gx = Math.cos(band.shiftAngle) * baseR * 0.85;
        const gy = Math.sin(band.shiftAngle) * baseR * 0.85;
        const grad = ctx.createLinearGradient(cx - gx, cy - gy, cx + gx, cy + gy);
        grad.addColorStop(0, band.colorA);
        grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.92)');
        grad.addColorStop(1, band.colorB);

        const sTips = tipRadii.map((r) => r * band.scale);
        const sVals = valleyRadii.map((r) => r * band.scale);
        drawSpikePath(cx, cy, sTips, sVals);
        ctx.fillStyle = grad;
        ctx.globalAlpha = band.fillAlpha;
        ctx.fill();

        ctx.globalAlpha = 0.88;
        ctx.strokeStyle = grad;
        ctx.lineWidth = band.lineWidth;
        ctx.stroke();
      }

      // Nested concentric crystalline bevel shells
      const shells = [0.74, 0.54];
      for (let s = 0; s < shells.length; s++) {
        const sc = shells[s];
        const sTips = tipRadii.map((r) => r * sc);
        const sVals = valleyRadii.map((r) => r * (sc + 0.12));
        drawSpikePath(cx, cy, sTips, sVals);
        ctx.globalAlpha = 0.62 - s * 0.15;
        ctx.strokeStyle = s === 0 ? 'rgba(255, 255, 255, 0.9)' : 'rgba(125, 211, 252, 0.85)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      // Faceted specular ridge spines down each of the 8 arms
      for (let a = 0; a < NUM_ARMS; a++) {
        const angle = (a * Math.PI) / (NUM_ARMS / 2) - Math.PI / 2;
        const pulse = 0.35 + 0.65 * Math.max(0, Math.sin(t * 1.15 - a * 0.85));
        const x1 = cx + Math.cos(angle) * innerCutRadii[a];
        const y1 = cy + Math.sin(angle) * innerCutRadii[a];
        const x2 = cx + Math.cos(angle) * tipRadii[a];
        const y2 = cy + Math.sin(angle) * tipRadii[a];

        const spineGrad = ctx.createLinearGradient(x1, y1, x2, y2);
        spineGrad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
        spineGrad.addColorStop(0.55, `rgba(147, 197, 253, ${0.4 + 0.5 * pulse})`);
        spineGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.globalAlpha = 0.55 + 0.45 * pulse;
        ctx.strokeStyle = spineGrad;
        ctx.lineWidth = 1.3 + pulse * 0.9;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();

      // Pure black central 8-point cutout matching moenly.design diffraction core
      drawSpikePath(cx, cy, innerCutRadii, innerCutValleys);
      ctx.fillStyle = '#000000';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      if (!reduced) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-[540px] bg-black select-none"
      style={{
        WebkitMaskImage:
          'linear-gradient(90deg, transparent 0%, #000 22%, #000 78%, transparent 100%), linear-gradient(180deg, transparent 0%, #000 22%, #000 78%, transparent 100%)',
        WebkitMaskComposite: 'source-in',
        maskImage:
          'linear-gradient(90deg, transparent 0%, #000 22%, #000 78%, transparent 100%), linear-gradient(180deg, transparent 0%, #000 22%, #000 78%, transparent 100%)',
        maskComposite: 'intersect',
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />
    </div>
  );
}
