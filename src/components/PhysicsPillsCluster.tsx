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
  grounded: boolean;
  sleeping: boolean;
  stillFrames: number;
}

const START_X_BASE = [0, 48, 96, 144, 192, 240];
const START_Y_BASE = [-32, -88, -36, -92, -32, -84];
const START_ANGLES = [-0.28, -0.14, 0.12, -0.20, 0.18, 0.24];
const MAX_ANGLE = 0.36;
const FLOOR_PAD = 10;
const WALL_PAD = 8;

function getRotatedExtents(w: number, h: number, angle: number) {
  const cos = Math.abs(Math.cos(angle));
  const sin = Math.abs(Math.sin(angle));
  return {
    halfW: (w * cos + h * sin) * 0.5,
    halfH: (w * sin + h * cos) * 0.5,
  };
}

export default function PhysicsPillsCluster({ dropActive }: PhysicsPillsClusterProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bodiesRef = useRef<PillBody[]>([]);
  const activeRef = useRef(false);
  const settledVisibleRef = useRef(false);
  const dropStartTimeRef = useRef(0);
  const dragStateRef = useRef<{
    index: number;
    offsetX: number;
    offsetY: number;
    lastX: number;
    lastY: number;
  } | null>(null);

  const wakeAllBodies = () => {
    dropStartTimeRef.current = performance.now();
    bodiesRef.current.forEach((b) => {
      b.sleeping = false;
      b.grounded = false;
      b.stillFrames = 0;
    });
  };

  const resetBodiesForDrop = () => {
    const container = containerRef.current;
    const cw = container?.clientWidth || 520;
    const scaleX = Math.max(0.75, (cw - 170) / 240);
    dropStartTimeRef.current = performance.now();

    bodiesRef.current = CAPABILITY_PILLS.map((_, i) => {
      const el = pillRefs.current[i];
      const w = el?.offsetWidth || 142;
      const h = el?.offsetHeight || 52;
      const angle = START_ANGLES[i] ?? 0;
      const { halfW } = getRotatedExtents(w, h, angle);
      const minX = WALL_PAD + halfW - w * 0.5;
      const maxX = cw - WALL_PAD - halfW - w * 0.5;
      const startX = Math.min(maxX, Math.max(minX, START_X_BASE[i] * scaleX));
      const startY = START_Y_BASE[i];

      return {
        x: startX,
        y: startY,
        vx: ((i % 3) - 1) * 0.65 + (Math.random() - 0.5) * 0.4,
        vy: 0.5 + (i % 2) * 0.45,
        w,
        h,
        angle,
        va: (Math.random() - 0.5) * 0.012,
        dragging: false,
        grounded: false,
        sleeping: false,
        stillFrames: 0,
      };
    });
  };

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

    const clampBodyToBounds = (b: PillBody, cw: number, ch: number) => {
      b.angle = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, b.angle));
      const { halfW, halfH } = getRotatedExtents(b.w, b.h, b.angle);

      const maxY = ch - FLOOR_PAD - halfH - b.h * 0.5;
      if (b.y >= maxY - 0.5) {
        b.y = maxY;
        b.grounded = true;
        if (Math.abs(b.vy) > 1.2) {
          b.vy = -b.vy * 0.16;
        } else {
          b.vy = 0;
        }
        b.vx *= 0.82;
        b.angle *= 0.76;
        b.va *= 0.45;
        if (Math.abs(b.angle) < 0.015) {
          b.angle = 0;
          b.va = 0;
          const flatExt = getRotatedExtents(b.w, b.h, 0);
          b.y = ch - FLOOR_PAD - flatExt.halfH - b.h * 0.5;
        }
      }

      const clampedExt = getRotatedExtents(b.w, b.h, b.angle);
      const minX = WALL_PAD + clampedExt.halfW - b.w * 0.5;
      const maxX = cw - WALL_PAD - clampedExt.halfW - b.w * 0.5;
      if (b.x < minX) {
        b.x = minX;
        b.vx = Math.abs(b.vx) * 0.2;
      } else if (b.x > maxX) {
        b.x = maxX;
        b.vx = -Math.abs(b.vx) * 0.2;
      }
      void halfW;
    };

    const writeBodyTransform = (index: number, b: PillBody) => {
      const el = pillRefs.current[index];
      if (!el) return;
      el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.angle.toFixed(3)}rad)`;
      el.style.opacity = settledVisibleRef.current ? '1' : '0';
    };

    const step = (now: number) => {
      const cw = container.clientWidth || 520;
      const ch = container.clientHeight || 260;
      const bodies = bodiesRef.current;

      if (activeRef.current) {
        const anyAwake = bodies.some((b) => !b.sleeping || b.dragging);
        if (anyAwake) {
          const gravity = 0.64;
          const damping = 0.982;
          const anyDragging = bodies.some((b) => b.dragging);

          for (let i = 0; i < bodies.length; i++) {
            const b = bodies[i];
            if (b.dragging || b.sleeping) continue;

            b.grounded = false;
            b.vy += gravity;
            b.vx *= damping;
            b.vy *= damping;
            b.va *= 0.85;

            b.x += b.vx;
            b.y += b.vy;
            b.angle += b.va;

            clampBodyToBounds(b, cw, ch);
          }

          // Grounded-aware pairwise separation (push upper body up rather than shoving grounded body into floor)
          for (let pass = 0; pass < 3; pass++) {
            for (let i = 0; i < bodies.length; i++) {
              for (let j = i + 1; j < bodies.length; j++) {
                const a = bodies[i];
                const b = bodies[j];
                if (a.sleeping && b.sleeping) continue;

                const extA = getRotatedExtents(a.w, a.h, a.angle);
                const extB = getRotatedExtents(b.w, b.h, b.angle);

                const ax = a.x + a.w * 0.5;
                const ay = a.y + a.h * 0.5;
                const bx = b.x + b.w * 0.5;
                const by = b.y + b.h * 0.5;

                const dx = bx - ax;
                const dy = by - ay;
                const overlapX = extA.halfW + extB.halfW + 6 - Math.abs(dx);
                const overlapY = extA.halfH + extB.halfH + 4 - Math.abs(dy);

                if (overlapX > 0 && overlapY > 0) {
                  const impactSpeed = Math.abs(a.vy - b.vy);
                  const aStatic = a.dragging || a.sleeping;
                  const bStatic = b.dragging || b.sleeping;

                  if (overlapX < overlapY) {
                    const sign = dx >= 0 ? 1 : -1;
                    if (aStatic && !bStatic) {
                      b.x += sign * overlapX;
                      b.vx += sign * 0.2;
                    } else if (bStatic && !aStatic) {
                      a.x -= sign * overlapX;
                      a.vx -= sign * 0.2;
                    } else if (!aStatic && !bStatic) {
                      const push = overlapX * 0.5;
                      a.x -= sign * push;
                      b.x += sign * push;
                      a.vx -= sign * 0.2;
                      b.vx += sign * 0.2;
                    }
                  } else {
                    const tiltTorque =
                      impactSpeed > 1.2
                        ? Math.max(-0.01, Math.min(0.01, dx * 0.00018))
                        : 0;

                    if (dy >= 0) {
                      // a is above b
                      if (!a.dragging && (b.grounded || b.dragging || b.sleeping)) {
                        a.y -= overlapY;
                        a.grounded = true;
                        a.vy = Math.min(0, a.vy);
                        a.vx *= 0.86;
                        a.va -= tiltTorque;
                      } else if (!aStatic && !bStatic) {
                        const push = overlapY * 0.5;
                        a.y -= push;
                        b.y += push;
                        a.vy = Math.min(0, a.vy);
                        a.va -= tiltTorque;
                        b.va += tiltTorque;
                      }
                    } else {
                      // b is above a
                      if (!b.dragging && (a.grounded || a.dragging || a.sleeping)) {
                        b.y -= overlapY;
                        b.grounded = true;
                        b.vy = Math.min(0, b.vy);
                        b.vx *= 0.86;
                        b.va += tiltTorque;
                      } else if (!aStatic && !bStatic) {
                        const push = overlapY * 0.5;
                        b.y -= push;
                        a.y += push;
                        b.vy = Math.min(0, b.vy);
                        a.va -= tiltTorque;
                        b.va += tiltTorque;
                      }
                    }
                  }
                }
              }
            }

            for (let i = 0; i < bodies.length; i++) {
              if (!bodies[i].dragging && !bodies[i].sleeping) {
                clampBodyToBounds(bodies[i], cw, ch);
              }
            }
          }

          // Micro-velocity deadzones & sleep settling (~1.8s max active time after drop/release)
          const elapsed = now - dropStartTimeRef.current;
          for (let i = 0; i < bodies.length; i++) {
            const b = bodies[i];
            if (b.dragging) {
              writeBodyTransform(i, b);
              continue;
            }
            if (b.sleeping) continue;

            if (b.grounded) {
              if (Math.abs(b.vx) < 0.08) b.vx = 0;
              if (Math.abs(b.vy) < 0.15) b.vy = 0;
              if (Math.abs(b.va) < 0.002) b.va = 0;
            }

            const motion = Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.va) * 25;
            if (b.grounded && motion < 0.35) {
              b.stillFrames += 1;
            } else {
              b.stillFrames = 0;
            }

            if (b.stillFrames >= 15 || (!anyDragging && elapsed > 1800)) {
              b.sleeping = true;
              b.vx = 0;
              b.vy = 0;
              b.va = 0;
            }

            writeBodyTransform(i, b);
          }
        }
      } else {
        for (let i = 0; i < bodies.length; i++) {
          writeBodyTransform(i, bodies[i]);
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    const onResize = () => {
      const cw = container.clientWidth || 520;
      const ch = container.clientHeight || 260;
      wakeAllBodies();
      bodiesRef.current.forEach((b, idx) => {
        clampBodyToBounds(b, cw, ch);
        writeBodyTransform(idx, b);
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

    wakeAllBodies();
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
    const { halfW, halfH } = getRotatedExtents(body.w, body.h, body.angle);

    const minX = WALL_PAD + halfW - body.w * 0.5;
    const maxX = rect.width - WALL_PAD - halfW - body.w * 0.5;
    const minY = WALL_PAD + halfH - body.h * 0.5;
    const maxY = rect.height - FLOOR_PAD - halfH - body.h * 0.5;

    body.vx = (px - drag.lastX) * 0.65;
    body.vy = (py - drag.lastY) * 0.65;
    body.va = Math.max(-0.07, Math.min(0.07, body.vx * 0.006));
    body.x = Math.min(maxX, Math.max(minX, px - drag.offsetX));
    body.y = Math.min(maxY, Math.max(minY, py - drag.offsetY));

    drag.lastX = px;
    drag.lastY = py;
  };

  const handlePointerUp = (index: number) => {
    const body = bodiesRef.current[index];
    if (body) body.dragging = false;
    dragStateRef.current = null;
    wakeAllBodies();
  };

  return (
    <div className="mt-8">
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
