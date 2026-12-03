import { useState, type MouseEvent } from 'react';

const HERO_CARD_IMAGE = `${import.meta.env.BASE_URL}hero-card.jpg`;

export default function HeroFlashCard() {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 14,
      ry: (px - 0.5) * 16,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });
  };

  return (
    <div
      className="relative flex items-center justify-center py-6 md:py-0"
      style={{ perspective: '1300px' }}
    >
      {/* Ambient orbital halo extending around the card */}
      <svg
        viewBox="0 0 560 420"
        aria-hidden="true"
        className="pointer-events-none absolute w-[132%] max-w-[540px] opacity-90"
        style={{
          transform: `rotateX(${tilt.rx * 0.45}deg) rotateY(${tilt.ry * 0.45}deg) rotate(-14deg)`,
          transition: tilt.active ? 'transform 120ms ease-out' : 'transform 500ms ease-out',
        }}
      >
        <defs>
          <linearGradient id="orbitStroke" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.08)" />
            <stop offset="35%" stopColor="rgba(22,119,255,0.7)" />
            <stop offset="68%" stopColor="rgba(255,255,255,0.9)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.1)" />
          </linearGradient>
        </defs>
        <ellipse
          cx="280"
          cy="210"
          rx="252"
          ry="84"
          fill="none"
          stroke="url(#orbitStroke)"
          strokeWidth="1.25"
        />
        {/* 4-point star travelling along orbital ellipse */}
        <g>
          <animateMotion
            dur="9s"
            repeatCount="indefinite"
            path="M 28,210 A 252,84 0 1,0 532,210 A 252,84 0 1,0 28,210"
          />
          <path d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2 Z" fill="#ffffff" />
        </g>
      </svg>

      {/* Interactive 3:4 cosmic portrait flash card */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative aspect-[3/4] w-[min(66vw,48svh,300px)] md:w-[min(34vw,48svh,380px)] lg:w-[min(30vw,50svh,430px)] rounded-[24px] select-none"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: tilt.active
            ? 'transform 90ms ease-out'
            : 'transform 550ms cubic-bezier(0.22, 1, 0.36, 1)',
          boxShadow: '0 32px 80px rgba(0, 0, 0, 0.78), 0 0 60px rgba(22, 119, 255, 0.22)',
        }}
      >
        {/* Artwork container */}
        <div className="relative h-full w-full overflow-hidden rounded-[24px] border border-white/25 bg-[#050817]">
          <img
            src={HERO_CARD_IMAGE}
            alt="Renchao cosmic portrait"
            className="h-full w-full object-cover transition-transform duration-300 ease-out"
            style={{
              transform: tilt.active
                ? `scale(1.04) translate3d(${tilt.ry * 0.6}px, ${-tilt.rx * 0.6}px, 0)`
                : 'scale(1.02)',
            }}
          />

          {/* Subtle inner glass rim border matching the reference card aesthetic */}
          <div className="pointer-events-none absolute inset-[8px] rounded-[18px] border border-white/15" />

          {/* Moving cursor glare sheen */}
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: tilt.active ? 0.52 : 0.16,
              background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 255, 255, 0.28) 0%, rgba(22, 119, 255, 0.1) 34%, transparent 66%)`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
