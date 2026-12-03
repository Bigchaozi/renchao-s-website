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

const START_X_BASE = [0, 42, 84, 126, 168, 210];
const START_Y_BASE = [-24, -78, -24, -78, -24, -78];
const START_ANGLES = [-0.39, -0.18, 0.14, -0.26, 0.22, 0.26];

export default function PhysicsPillsCluster({ dropActive }: PhysicsPillsClusterProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bodiesRef = useRef<PillBody[]>([]);
  const activeRef = useRef(false);
  const settledVisibleRef = useRef(false);
  const dragStateRef = useRef<{
    index: number;
    offsetX: number;
    offsetY: number;
    lastX: number;
    lastY: number;
  } | null>(null);

  const resetBodiesForDrop = () => {
    const container = containerRef.current;
    const cw = container?.clientWidth || 520;
    const scaleX = Math.max(0.8, (cw - 170) / 210);

    bodiesRef.current = CAPABILITY_PILLS.map((_, i) => {
      const el = pillRefs.current[i];
      const w = el?.offsetWidth || 142;
      const h = el?.offsetHeight || 52;
      const startX = Math.min(cw - w - 6, Math.max(4, START_X_BASE[i] * scaleX));
      const startY = START_Y_BASE[i];

      return {
        x: startX,
        y: startY,
        vx: ((i % 3) - 1) * 0.75 + (Math.random() - 0.5) * 0.6,
        vy: 0.4 + (i % 2) * 0.5,
        w,
        h,
        angle: START_ANGLES[i] ?? 0,
        va: (Math.random() - 0.5) * 0.015,
        dragging: false,
      };
    });
  };

  // Trigger or reset free-fall whenever dropActive transitions
  useEffect(() => {
    if (dropActive && !activeRef.current) {
      activeRef.current = true;
      settledVisibleRef.current = true;
      resetBodiesForDrop();
    } else if (!dropActive && activeRef.current) {
      activeRef.current = false;
      settledVisibleRef.current = false;
      resetBodiesForDrop();
      pillRefs.current.forEach((el) => {
        if (el) el.style.opacity = '0';
      });
    }
  }, [dropActive]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    resetBodiesForDrop();

    let rafId = 0;

    const step = () => {
      const cw = container.clientWidth || 520;
      const ch = container.clientHeight || 260;
      const bodies = bodiesRef.current;

      if (activeRef.current) {
        const gravity = 0.62;
        const damping = 0.988;
        const bounce = 0.18;

        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          if (b.dragging) continue;

          b.vy += gravity;
          b.vx *= damping;
          b.vy *= damping;
          b.va *= 0.9;

          b.x += b.vx;
          b.y += b.vy;
          b.angle = Math.max(-0.52, Math.min(0.52, b.angle + b.va));

          // Floor
          if (b.y + b.h > ch - 2) {
            b.y = ch - 2 - b.h;
            if (Math.abs(b.vy) > 1.4) {
              b.vy = -b.vy * bounce;
            } else {
              b.vy = 0;
            }
            b.vx *= 0.86;
            b.angle *= 0.96;
          }

          // Walls
          if (b.x < 2) {
            b.x = 2;
            b.vx = Math.abs(b.vx) * bounce;
          } else if (b.x + b.w > cw - 2) {
            b.x = cw - 2 - b.w;
            b.vx = -Math.abs(b.vx) * bounce;
          }
        }

        // Pairwise rigid-body separation with organic angular tilt
        for (let pass = 0; pass < 3; pass++) {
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
              const overlapX = (a.w + b.w) / 2 + 4 - Math.abs(dx);
              const overlapY = (a.h + b.h) / 2 + 2 - Math.abs(dy);

              if (overlapX > 0 && overlapY > 0) {
                if (overlapX < overlapY) {
                  const push = overlapX * 0.5;
                  const sign = dx >= 0 ? 1 : -1;
                  if (!a.dragging) {
                    a.x -= sign * push;
                    a.vx -= sign * 0.3;
                    a.va -= sign * 0.004;
                  }
                  if (!b.dragging) {
                    b.x += sign * push;
                    b.vx += sign * 0.3;
                    b.va += sign * 0.004;
                  }
                } else {
                  const push = overlapY * 0.5;
                  const sign = dy >= 0 ? 1 : -1;
                  const tiltTorque = Math.max(-0.015, Math.min(0.015, dx * 0.00025));
                  if (!a.dragging) {
                    a.y -= sign * push;
                    if (sign > 0 && a.vy > 0) a.vy *= 0.25;
                    a.va -= tiltTorque;
                  }
                  if (!b.dragging) {
                    b.y += sign * push;
                    if (sign < 0 && b.vy > 0) b.vy *= 0.25;
                    b.va += tiltTorque;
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
        el.style.opacity = settledVisibleRef.current ? '1' : '0';
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    const onResize = () => {
      const cw = container.clientWidth || 520;
      const ch = container.clientHeight || 260;
      bodiesRef.current.forEach((b) => {
        b.x = Math.min(cw - b.w - 4, Math.max(4, b.x));
        b.y = Math.min(ch - b.h - 2, b.y);
      });
    };

    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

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

    const nextX = Math.min(rect.width - body.w - 2, Math.max(2, px - drag.offsetX));
    const nextY = Math.min(rect.height - body.h - 2, Math.max(2, py - drag.offsetY));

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
    <div className="mt-9">
      {/* Transparent borderless physics cluster matching moenly.design */}
      <div
        ref={containerRef}
        className="relative hidden h-[260px] w-full overflow-hidden min-[721px]:block"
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
            className="absolute top-0 left-0 grid h-[52px] cursor-grab place-items-center rounded-full border border-[#e5e5e2] bg-white px-4 text-[14px] leading-none font-medium whitespace-nowrap text-[#111211] select-none active:cursor-grabbing"
            style={{ opacity: 0, touchAction: 'none', willChange: 'transform' }}
          >
            {pill.label}
          </div>
        ))}
      </div>

      {/* Mobile clean pill flow fallback */}
      <div className="flex flex-wrap gap-2.5 min-[721px]:hidden">
        {CAPABILITY_PILLS.map((pill) => (
          <span
            key={pill.label}
            className="inline-flex h-10 items-center rounded-full border border-[#e5e5e2] bg-white px-4 text-xs font-medium text-[#111211]"
          >
            {pill.label}
          </span>
        ))}
      </div>
    </div>
  );
}
