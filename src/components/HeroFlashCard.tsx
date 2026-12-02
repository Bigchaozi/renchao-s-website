import { useState, type MouseEvent } from 'react';

const STARS = [
  { top: '14%', left: '24%', size: 2, opacity: 0.75 },
  { top: '20%', left: '71%', size: 3, opacity: 0.9 },
  { top: '31%', left: '54%', size: 2, opacity: 0.55 },
  { top: '38%', left: '19%', size: 2.5, opacity: 0.8 },
  { top: '44%', left: '78%', size: 2, opacity: 0.65 },
  { top: '53%', left: '36%', size: 3, opacity: 0.85 },
  { top: '59%', left: '66%', size: 2, opacity: 0.7 },
  { top: '67%', left: '28%', size: 2, opacity: 0.6 },
  { top: '72%', left: '58%', size: 2.5, opacity: 0.8 },
  { top: '79%', left: '43%', size: 2, opacity: 0.7 },
  { top: '26%', left: '41%', size: 1.5, opacity: 0.65 },
  { top: '48%', left: '50%', size: 2, opacity: 0.9 },
];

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
        className="pointer-events-none absolute w-[132%] max-w-[540px] opacity-85"
        style={{
          transform: `rotateX(${tilt.rx * 0.45}deg) rotateY(${tilt.ry * 0.45}deg) rotate(-14deg)`,
          transition: tilt.active ? 'transform 120ms ease-out' : 'transform 500ms ease-out',
        }}
      >
        <defs>
          <linearGradient id="orbitStroke" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.06)" />
            <stop offset="35%" stopColor="rgba(22,119,255,0.65)" />
            <stop offset="68%" stopColor="rgba(255,255,255,0.85)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.08)" />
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
          <animateMotion dur="9s" repeatCount="indefinite" path="M 28,210 A 252,84 0 1,0 532,210 A 252,84 0 1,0 28,210" />
          <path
            d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2 Z"
            fill="#ffffff"
          />
        </g>
      </svg>

      {/* Interactive 3:4 cosmic layered flash card */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative aspect-[3/4] w-[min(78vw,340px)] sm:w-[350px] lg:w-[min(29vw,400px)] rounded-[24px] select-none"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: tilt.active ? 'transform 90ms ease-out' : 'transform 550ms cubic-bezier(0.22, 1, 0.36, 1)',
          boxShadow: '0 32px 80px rgba(0, 0, 0, 0.78), 0 0 60px rgba(22, 119, 255, 0.18)',
        }}
      >
        {/* Cosmic gradient base */}
        <div
          className="absolute inset-0 overflow-hidden rounded-[24px] border border-white/20"
          style={{
            background:
              'radial-gradient(circle at 50% 28%, #2855c9 0%, #10205c 42%, #050817 78%, #020309 100%)',
          }}
        >
          {/* Nebular aura rings */}
          <div
            className="absolute -top-10 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full opacity-55 blur-2xl"
            style={{
              background:
                'radial-gradient(circle, rgba(132, 180, 255, 0.55) 0%, rgba(22, 119, 255, 0.25) 50%, transparent 75%)',
              transform: `translate3d(${tilt.ry * 0.9}px, ${-tilt.rx * 0.9}px, 20px)`,
            }}
          />

          {/* Starfield dots */}
          {STARS.map((star, idx) => (
            <span
              key={idx}
              className="absolute rounded-full bg-white"
              style={{
                top: star.top,
                left: star.left,
                width: `${star.size}px`,
                height: `${star.size}px`,
                opacity: star.opacity,
                boxShadow: '0 0 8px rgba(255,255,255,0.8)',
              }}
            />
          ))}

          {/* Stylised cosmic silhouette + geometric AI emblem */}
          <svg
            viewBox="0 0 360 480"
            className="absolute inset-0 h-full w-full"
            style={{
              transform: `translate3d(${tilt.ry * 1.15}px, ${-tilt.rx * 1.15}px, 36px)`,
              transition: tilt.active ? 'transform 90ms ease-out' : 'transform 550ms ease-out',
            }}
          >
            <defs>
              <linearGradient id="rimGlow" x1="20%" y1="0%" x2="80%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                <stop offset="45%" stopColor="#7cb8ff" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#1677ff" stopOpacity="0.2" />
              </linearGradient>
              <linearGradient id="silhouetteFill" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#080d22" />
                <stop offset="100%" stopColor="#02040d" />
              </linearGradient>
            </defs>

            {/* Atmospheric halo rings */}
            <ellipse
              cx="180"
              cy="195"
              rx="118"
              ry="74"
              fill="none"
              stroke="rgba(162, 204, 255, 0.26)"
              strokeWidth="1.2"
              transform="rotate(-16 180 195)"
            />
            <ellipse
              cx="180"
              cy="195"
              rx="92"
              ry="52"
              fill="none"
              stroke="rgba(255, 255, 255, 0.22)"
              strokeWidth="1"
              transform="rotate(14 180 195)"
            />

            {/* Minimalist side-profile bust silhouette filled with night-sky stars */}
            <path
              d="M 102 480 C 106 392 132 346 156 322 C 160 300 156 286 142 278 C 122 268 118 242 128 228 L 116 218 L 130 202 C 126 164 146 124 186 116 C 228 108 264 138 262 184 C 260 218 244 246 226 268 C 222 292 232 324 252 350 C 276 382 288 428 292 480 Z"
              fill="url(#silhouetteFill)"
              stroke="url(#rimGlow)"
              strokeWidth="1.75"
            />

            {/* Internal constellation nodes inside silhouette */}
            <g stroke="rgba(124, 184, 255, 0.35)" strokeWidth="0.9">
              <line x1="176" y1="168" x2="212" y2="196" />
              <line x1="212" y1="196" x2="188" y2="238" />
              <line x1="188" y1="238" x2="220" y2="294" />
              <line x1="176" y1="168" x2="158" y2="214" />
              <line x1="158" y1="214" x2="188" y2="238" />
            </g>
            {[
              [176, 168, 2.2],
              [212, 196, 2.5],
              [188, 238, 2],
              [158, 214, 1.8],
              [220, 294, 2.2],
              [200, 362, 1.8],
              [162, 396, 2],
              [236, 412, 2.2],
            ].map(([cx, cy, r], i) => (
              <circle key={i} cx={cx} cy={cy} r={r} fill="#ffffff" opacity="0.88" />
            ))}
          </svg>

          {/* Moving cursor glare sheen */}
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: tilt.active ? 0.55 : 0.22,
              background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 255, 255, 0.28) 0%, rgba(22, 119, 255, 0.08) 32%, transparent 65%)`,
            }}
          />

          {/* Subtle top/bottom card caption */}
          <div className="absolute inset-x-5 top-5 flex items-center justify-between text-[11px] font-medium tracking-[0.14em] text-white/60 uppercase">
            <span>AI × UI/UX</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1677ff]" />
              2026
            </span>
          </div>
          <div className="absolute inset-x-5 bottom-5 flex items-end justify-between">
            <div>
              <p className="text-xs font-medium text-white/50">Design Engineer</p>
              <p className="text-sm font-bold tracking-wide text-white">Bigchaozi</p>
            </div>
            <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-white/85 backdrop-blur-md">
              10Y+
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
