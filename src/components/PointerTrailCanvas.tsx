import { useEffect, useRef } from 'react';

interface TrailPoint {
  x: number;
  y: number;
  t: number;
}

const TRAIL_LIFETIME_MS = 1000;

export default function PointerTrailCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isCoarse || reduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let initialized = false;
    let targetX = 0;
    let targetY = 0;
    let followX = 0;
    let followY = 0;
    let lastTime = performance.now();

    const points: TrailPoint[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!initialized) {
        followX = targetX;
        followY = targetY;
        initialized = true;
        points.push({ x: followX, y: followY, t: performance.now() });
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      if (initialized) {
        // Lazy damped spring follower (~5 rad/s responsiveness)
        const ease = 1 - Math.exp(-dt * 5.0);
        followX += (targetX - followX) * ease;
        followY += (targetY - followY) * ease;

        const last = points[points.length - 1];
        const dist = last ? Math.hypot(followX - last.x, followY - last.y) : 999;
        if (dist > 1.5) {
          points.push({ x: followX, y: followY, t: now });
          if (points.length > 90) points.shift();
        }
      }

      // Prune points older than 1000ms
      while (points.length > 0 && now - points[0].t > TRAIL_LIFETIME_MS) {
        points.shift();
      }

      if (points.length > 1) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (let i = 1; i < points.length; i++) {
          const p0 = points[i - 1];
          const p1 = points[i];
          const pNext = points[i + 1] ?? p1;

          const age = now - p1.t;
          const life = Math.max(0, 1 - age / TRAIL_LIFETIME_MS);
          const alpha = Math.pow(life, 1.35) * 0.92;
          const lineWidth = 1 + life * 4.0;

          const mx0 = i === 1 ? p0.x : (p0.x + p1.x) * 0.5;
          const my0 = i === 1 ? p0.y : (p0.y + p1.y) * 0.5;
          const mx1 = i === points.length - 1 ? p1.x : (p1.x + pNext.x) * 0.5;
          const my1 = i === points.length - 1 ? p1.y : (p1.y + pNext.y) * 0.5;

          ctx.strokeStyle = `rgba(22, 119, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = lineWidth;
          ctx.beginPath();
          ctx.moveTo(mx0, my0);
          ctx.quadraticCurveTo(p1.x, p1.y, mx1, my1);
          ctx.stroke();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[880] h-[100dvh] w-[100vw] opacity-95"
    />
  );
}
