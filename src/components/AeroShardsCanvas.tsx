import { useEffect, useRef } from 'react';

interface Shard {
  x: number;
  y: number;
  length: number;
  width: number;
  speed: number;
  alpha: number;
  hue: 'blue' | 'violet' | 'white';
}

export default function AeroShardsCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const shardCount = 46;
    const shards: Shard[] = Array.from({ length: shardCount }, (_, idx) => ({
      x: Math.random() * (width || 1280),
      y: Math.random() * (height || 800),
      length: 36 + Math.random() * 110,
      width: 1 + Math.random() * 2,
      speed: 0.35 + Math.random() * 0.9,
      alpha: 0.14 + Math.random() * 0.48,
      hue: idx % 5 === 0 ? 'white' : idx % 3 === 0 ? 'violet' : 'blue',
    }));

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Subtle atmospheric deep-blue radial glow behind right flashcard area
      const rad = ctx.createRadialGradient(
        width * 0.72,
        height * 0.48,
        10,
        width * 0.72,
        height * 0.48,
        Math.max(width, height) * 0.46
      );
      rad.addColorStop(0, 'rgba(22, 119, 255, 0.16)');
      rad.addColorStop(0.55, 'rgba(24, 34, 92, 0.08)');
      rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, width, height);

      const angle = -0.62; // diagonal drift
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);

      for (const shard of shards) {
        if (!prefersReducedMotion) {
          shard.x += dx * shard.speed;
          shard.y += dy * shard.speed;

          if (shard.x > width + 140 || shard.y < -140) {
            if (Math.random() > 0.45) {
              shard.x = Math.random() * width * 0.9;
              shard.y = height + 80;
            } else {
              shard.x = -80;
              shard.y = Math.random() * height;
            }
          }
        }

        const x2 = shard.x + dx * shard.length;
        const y2 = shard.y + dy * shard.length;
        const grad = ctx.createLinearGradient(shard.x, shard.y, x2, y2);

        if (shard.hue === 'blue') {
          grad.addColorStop(0, 'rgba(22, 119, 255, 0)');
          grad.addColorStop(0.5, `rgba(38, 124, 255, ${shard.alpha})`);
          grad.addColorStop(1, 'rgba(130, 195, 255, 0)');
        } else if (shard.hue === 'violet') {
          grad.addColorStop(0, 'rgba(99, 102, 241, 0)');
          grad.addColorStop(0.5, `rgba(129, 140, 248, ${shard.alpha * 0.78})`);
          grad.addColorStop(1, 'rgba(22, 119, 255, 0)');
        } else {
          grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
          grad.addColorStop(0.5, `rgba(255, 255, 255, ${shard.alpha * 0.72})`);
          grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        }

        ctx.strokeStyle = grad;
        ctx.lineWidth = shard.width;
        ctx.beginPath();
        ctx.moveTo(shard.x, shard.y);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      if (!prefersReducedMotion) {
        animationId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
