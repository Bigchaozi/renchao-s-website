import {
  useEffect,
  useRef,
  type ElementType,
  type PointerEvent as ReactPointerEvent,
} from 'react';

export interface LuminousTypeProps {
  text: string;
  tint?: string;
  align?: 'left' | 'center' | 'right';
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'div' | 'span';
  baseOpacity?: number;
  radius?: number;
  follow?: number;
  trail?: number;
  className?: string;
}

function hexToRgb(hex: string): string {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `${r}, ${g}, ${b}`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `${r}, ${g}, ${b}`;
  }
  return '0, 117, 255';
}

export default function LuminousType({
  text,
  tint = '#0075ff',
  align = 'left',
  as = 'h1',
  baseOpacity = 0.2,
  radius = 3.2,
  follow = 0.14,
  trail = 0.055,
  className = '',
}: LuminousTypeProps) {
  const Tag = as as ElementType;
  const rootRef = useRef<HTMLElement>(null);
  const tintLayerRef = useRef<HTMLSpanElement>(null);
  const coreLayerRef = useRef<HTMLSpanElement>(null);
  const hoverRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0.35,
    y: 0.45,
  });

  const hasTint = tint.trim().length > 0;
  const tintRgb = hasTint ? hexToRgb(tint) : '255, 255, 255';

  useEffect(() => {
    const root = rootRef.current;
    const tintLayer = tintLayerRef.current;
    const coreLayer = coreLayerRef.current;
    if (!root || !tintLayer || !coreLayer) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      const staticCore = hasTint
        ? `linear-gradient(95deg, #ffffff 0%, rgba(255,255,255,0.92) 45%, rgba(${tintRgb}, 0.95) 100%)`
        : 'linear-gradient(95deg, #ffffff 0%, rgba(255,255,255,0.85) 100%)';
      coreLayer.style.backgroundImage = staticCore;
      tintLayer.style.backgroundImage = staticCore;
      return;
    }

    let rafId = 0;
    let spotX = 0.25;
    let spotY = 0.45;
    let trailX = 0.2;
    let trailY = 0.45;
    const startTime = performance.now();

    const tick = (now: number) => {
      const rect = root.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      const fontSizePx = parseFloat(getComputedStyle(root).fontSize) || 44;
      const radiusPx = Math.max(96, radius * fontSizePx);

      const elapsed = (now - startTime) * 0.001;
      let targetX: number;
      let targetY: number;

      if (hoverRef.current.active) {
        targetX = hoverRef.current.x;
        targetY = hoverRef.current.y;
      } else {
        // Smooth figure-8 autonomous drift across the text bounds
        targetX = 0.5 + 0.42 * Math.sin(elapsed * 0.85);
        targetY = 0.5 + 0.34 * Math.sin(elapsed * 1.35 + 0.7);
      }

      spotX += (targetX - spotX) * follow;
      spotY += (targetY - spotY) * follow;
      trailX += (spotX - trailX) * trail;
      trailY += (spotY - trailY) * trail;

      const sx = (spotX * w).toFixed(1);
      const sy = (spotY * h).toFixed(1);
      const tx = (trailX * w).toFixed(1);
      const ty = (trailY * h).toFixed(1);

      const outerR = (radiusPx * 1.45).toFixed(0);
      const trailR = (radiusPx * 1.25).toFixed(0);
      const coreR = (radiusPx * 0.92).toFixed(0);

      // Outer tinted halo + lagging afterglow trail
      tintLayer.style.backgroundImage = hasTint
        ? [
            `radial-gradient(${outerR}px circle at ${sx}px ${sy}px, rgba(${tintRgb}, 0.98) 0%, rgba(${tintRgb}, 0.65) 42%, rgba(${tintRgb}, 0) 78%)`,
            `radial-gradient(${trailR}px circle at ${tx}px ${ty}px, rgba(${tintRgb}, 0.72) 0%, rgba(${tintRgb}, 0.25) 48%, rgba(${tintRgb}, 0) 80%)`,
          ].join(', ')
        : [
            `radial-gradient(${outerR}px circle at ${sx}px ${sy}px, rgba(255, 255, 255, 0.75) 0%, rgba(255, 255, 255, 0) 75%)`,
            `radial-gradient(${trailR}px circle at ${tx}px ${ty}px, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 78%)`,
          ].join(', ');

      // Bright luminous white core blending smoothly into #0075ff tint edge
      coreLayer.style.backgroundImage = hasTint
        ? `radial-gradient(${coreR}px circle at ${sx}px ${sy}px, #ffffff 0%, rgba(235, 245, 255, 0.96) 26%, rgba(${tintRgb}, 0.88) 58%, rgba(${tintRgb}, 0) 88%)`
        : `radial-gradient(${coreR}px circle at ${sx}px ${sy}px, #ffffff 0%, rgba(255, 255, 255, 0.7) 42%, rgba(255, 255, 255, 0) 85%)`;

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [follow, hasTint, radius, tintRgb, trail]);

  const alignClass =
    align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';

  const handlePointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    hoverRef.current = {
      active: true,
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handlePointerLeave = () => {
    hoverRef.current.active = false;
  };

  return (
    <Tag
      ref={rootRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative block ${alignClass} ${className}`}
      style={{ color: `rgba(255, 255, 255, ${baseOpacity})` }}
    >
      {/* Dimmed accessible base text */}
      <span>{text}</span>

      {/* Tinted outer halo + afterglow trail clipped to glyphs */}
      <span
        ref={tintLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-clip-text text-transparent select-none"
        style={{
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          filter: hasTint ? `drop-shadow(0 0 18px rgba(${tintRgb}, 0.45))` : undefined,
        }}
      >
        {text}
      </span>

      {/* Crisp white spotlight core clipped to glyphs */}
      <span
        ref={coreLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-clip-text text-transparent select-none"
        style={{
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}
      >
        {text}
      </span>
    </Tag>
  );
}
