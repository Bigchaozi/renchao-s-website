import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { CAPABILITY_PILLS } from '../data/portfolio';

interface PhysicsPillsClusterProps {
  dropActive: boolean;
}

interface PillBody {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  angle: number;
  va: number;
  dragging: boolean;
}

export default function PhysicsPillsCluster({ dropActive }: PhysicsPillsClusterProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bodiesRef = useRef<PillBody[]>([]);
  const droppedRef = useRef(false);
  const dragStateRef = useRef<{
    index: number;
    offsetX: number;
    offsetY: number;
    lastX: number;
    lastY: number;
  } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const initBodies = () => {
      const cw = container.clientWidth || 520;
      const ch = container.clientHeight || 260;

      bodiesRef.current = CAPABILITY_PILLS.map((_, i) => {
        const el = pillRefs.current[i];
        const w = el?.offsetWidth || 144;
        const h = el?.offsetHeight || 50;
        const col = i % 3;
        const row = Math.floor(i / 3);
        const startX = Math.min(cw - w - 12, Math.max(12, (cw / 3) * col + 14 + (i % 2) * 16));
        const startY = droppedRef.current ? ch - h - 10 - row * 56 : -70 - i * 48;

        return {
          x: startX,
          y: startY,
          vx: (i % 2 === 0 ? 1 : -1) * 0.6,
          vy: 0,
          w,
          h,
          angle: ((i % 3) - 1) * 0.06,
          va: 0,
          dragging: false,
        };
      });
    };

    initBodies();

    let rafId = 0;

    const step = () => {
      const cw = container.clientWidth || 520;
      const ch = container.clientHeight || 260;
      const bodies = bodiesRef.current;

      if (dropActive && !droppedRef.current) {
        droppedRef.current = true;
        bodies.forEach((b, i) => {
          b.y = -50 - i * 42;
          b.vy = 1.2 + i * 0.4;
          b.vx = ((i % 3) - 1) * 1.1;
        });
      }

      if (droppedRef.current) {
        const gravity = 0.48;
        const damping = 0.985;
        const bounce = 0.36;

        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          if (b.dragging) continue;

          b.vy += gravity;
          b.vx *= damping;
          b.vy *= damping;
          b.va *= 0.92;

          b.x += b.vx;
          b.y += b.vy;
          b.angle = Math.max(-0.28, Math.min(0.28, b.angle + b.va));

          // Floor & ceiling
          if (b.y + b.h > ch - 6) {
            b.y = ch - 6 - b.h;
            if (Math.abs(b.vy) > 1.2) {
              b.vy = -b.vy * bounce;
            } else {
              b.vy = 0;
            }
            b.vx *= 0.88;
            b.angle *= 0.94;
          } else if (b.y < 4) {
            b.y = 4;
            b.vy = Math.abs(b.vy) * bounce;
          }

          // Walls
          if (b.x < 4) {
            b.x = 4;
            b.vx = Math.abs(b.vx) * bounce;
          } else if (b.x + b.w > cw - 4) {
            b.x = cw - 4 - b.w;
            b.vx = -Math.abs(b.vx) * bounce;
          }
        }

        // Pairwise AABB pill collision resolution (2 passes for stable stacking)
        for (let pass = 0; pass < 2; pass++) {
          for (let i = 0; i < bodies.length; i++) {
            for (let j = i + 1; j < bodies.length; j++) {
              const a = bodies[i];
              const b = bodies[j];
              const ax = a.x + a.w / 2;
              const ay = a.y + a.h / 2;
              const bx = b.x + b.w / 2;
              const by = b.y + b.h / 2;

              const dx = bx - ax;
              const dy = by - ay;
              const overlapX = (a.w + b.w) / 2 + 6 - Math.abs(dx);
              const overlapY = (a.h + b.h) / 2 + 6 - Math.abs(dy);

              if (overlapX > 0 && overlapY > 0) {
                if (overlapX < overlapY) {
                  const push = overlapX * 0.5;
                  const sign = dx >= 0 ? 1 : -1;
                  if (!a.dragging) {
                    a.x -= sign * push;
                    a.vx -= sign * 0.25;
                  }
                  if (!b.dragging) {
                    b.x += sign * push;
                    b.vx += sign * 0.25;
                  }
                } else {
                  const push = overlapY * 0.5;
                  const sign = dy >= 0 ? 1 : -1;
                  if (!a.dragging) {
                    a.y -= sign * push;
                    if (sign > 0 && a.vy > 0) a.vy *= 0.3;
                    a.va += (Math.random() - 0.5) * 0.008;
                  }
                  if (!b.dragging) {
                    b.y += sign * push;
                    if (sign < 0 && b.vy > 0) b.vy *= 0.3;
                    b.va += (Math.random() - 0.5) * 0.008;
                  }
                }
              }
            }
          }
        }
      }

      for (let i = 0; i < bodies.length; i++) {
        const el = pillRefs.current[i];
        const b = bodies[i];
        if (!el || !b) continue;
        el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.angle.toFixed(3)}rad)`;
        el.style.opacity = droppedRef.current ? '1' : '0';
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    const onResize = () => {
      const cw = container.clientWidth || 520;
      const ch = container.clientHeight || 260;
      bodiesRef.current.forEach((b) => {
        b.x = Math.min(cw - b.w - 6, Math.max(6, b.x));
        b.y = Math.min(ch - b.h - 6, b.y);
      });
    };

    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [dropActive]);

  const handlePointerDown = (index: number, e: ReactPointerEvent<HTMLDivElement>) => {
    const container = containerRef.current;
    const body = bodiesRef.current[index];
    if (!container || !body) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = container.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    body.dragging = true;
    body.vx = 0;
    body.vy = 0;
    dragStateRef.current = {
      index,
      offsetX: px - body.x,
      offsetY: py - body.y,
      lastX: px,
      lastY: py,
    };
  };

  const handlePointerMove = (index: number, e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    const container = containerRef.current;
    const body = bodiesRef.current[index];
    if (!drag || drag.index !== index || !container || !body) return;

    const rect = container.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    const nextX = Math.min(rect.width - body.w - 4, Math.max(4, px - drag.offsetX));
    const nextY = Math.min(rect.height - body.h - 4, Math.max(4, py - drag.offsetY));

    body.vx = (px - drag.lastX) * 0.65;
    body.vy = (py - drag.lastY) * 0.65;
    body.va = Math.max(-0.08, Math.min(0.08, body.vx * 0.008));
    body.x = nextX;
    body.y = nextY;

    drag.lastX = px;
    drag.lastY = py;
  };

  const handlePointerUp = (index: number) => {
    const body = bodiesRef.current[index];
    if (body) body.dragging = false;
    dragStateRef.current = null;
  };

  return (
    <div className="mt-7">
      {/* Desktop physics cluster (height: 260px, hidden <=720px) */}
      <div
        ref={containerRef}
        className="relative hidden h-[260px] w-full overflow-hidden rounded-3xl border border-[#e5e5e2] bg-white/45 min-[721px]:block"
      >
        {CAPABILITY_PILLS.map((pill, idx) => (
          <div
            key={pill.label}
            ref={(node) => {
              pillRefs.current[idx] = node;
            }}
            onPointerDown={(e) => handlePointerDown(idx, e)}
            onPointerMove={(e) => handlePointerMove(idx, e)}
            onPointerUp={() => handlePointerUp(idx)}
            onPointerCancel={() => handlePointerUp(idx)}
            className={`absolute top-0 left-0 inline-flex h-[52px] cursor-grab items-center rounded-full border px-4 text-[14px] font-medium shadow-xs transition-opacity duration-300 select-none active:cursor-grabbing ${
              pill.accent
                ? 'border-[#1677ff]/30 bg-[#1677ff] text-white'
                : 'border-[#e5e5e2] bg-white text-[#111211]'
            }`}
            style={{ opacity: 0, touchAction: 'none' }}
          >
            {pill.label}
          </div>
        ))}
        <span className="pointer-events-none absolute right-4 bottom-3 text-[11px] text-[#8c8e8a]">
          可拖拽扔动能力胶囊 · 点击右侧 AI Lab 体验智能体
        </span>
      </div>

      {/* Mobile clean pill flow fallback */}
      <div className="flex flex-wrap gap-2.5 min-[721px]:hidden">
        {CAPABILITY_PILLS.map((pill) => (
          <span
            key={pill.label}
            className={`inline-flex h-10 items-center rounded-full border px-4 text-xs font-medium ${
              pill.accent
                ? 'border-[#1677ff]/30 bg-[#1677ff] text-white'
                : 'border-[#e5e5e2] bg-white text-[#111211]'
            }`}
          >
            {pill.label}
          </span>
        ))}
      </div>
    </div>
  );
}
