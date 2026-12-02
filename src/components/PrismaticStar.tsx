export default function PrismaticStar() {
  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[440px] items-center justify-center overflow-hidden bg-black select-none">
      {/* Radial blue/violet ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full opacity-75 blur-3xl animate-pulse"
        style={{
          background:
            'radial-gradient(circle, rgba(22,119,255,0.42) 0%, rgba(124,58,237,0.22) 45%, rgba(0,0,0,0) 75%)',
        }}
      />

      {/* Prismatic 8-point diffraction star */}
      <svg
        viewBox="0 0 400 400"
        aria-hidden="true"
        className="relative h-[88%] w-[88%]"
        style={{
          filter: 'drop-shadow(0 0 28px rgba(22, 119, 255, 0.55))',
        }}
      >
        <defs>
          <linearGradient id="raySpectrumA" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="35%" stopColor="#ffffff" />
            <stop offset="68%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#1677ff" />
          </linearGradient>
          <linearGradient id="raySpectrumB" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="30%" stopColor="#ffffff" />
            <stop offset="65%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
          <radialGradient id="coreCutout" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" />
            <stop offset="72%" stopColor="#020617" />
            <stop offset="100%" stopColor="#1677ff" stopOpacity="0.65" />
          </radialGradient>
        </defs>

        {/* Outer rotated chromatic 4-point rays */}
        <g transform="translate(200 200) rotate(22.5)">
          <path
            d="M 0 -178 L 22 -34 L 178 0 L 22 34 L 0 178 L -22 34 L -178 0 L -22 -34 Z"
            fill="none"
            stroke="url(#raySpectrumB)"
            strokeWidth="4.5"
            opacity="0.88"
          />
          <path
            d="M 0 -164 L 18 -28 L 164 0 L 18 28 L 0 164 L -18 28 L -164 0 L -18 -28 Z"
            fill="url(#raySpectrumB)"
            opacity="0.22"
          />
        </g>

        {/* Primary upright chromatic 4-point rays */}
        <g transform="translate(200 200)">
          <path
            d="M 0 -186 L 26 -36 L 186 0 L 26 36 L 0 186 L -26 36 L -186 0 L -26 -36 Z"
            fill="none"
            stroke="url(#raySpectrumA)"
            strokeWidth="5"
          />
          <path
            d="M 0 -170 L 20 -30 L 170 0 L 20 30 L 0 170 L -20 30 L -170 0 L -20 -30 Z"
            fill="url(#raySpectrumA)"
            opacity="0.28"
          />
          {/* Inner sharp crystalline rim */}
          <path
            d="M 0 -122 L 15 -22 L 122 0 L 15 22 L 0 122 L -15 22 L -122 0 L -15 -22 Z"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2"
            opacity="0.85"
          />
          {/* Dark star diffraction core */}
          <path
            d="M 0 -54 L 11 -16 L 54 0 L 11 16 L 0 54 L -11 16 L -54 0 L -11 -16 Z"
            fill="url(#coreCutout)"
            stroke="rgba(255,255,255,0.7)"
            strokeWidth="1.2"
          />
        </g>
      </svg>

      {/* Soft edge vignette into pure black */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle, transparent 48%, rgba(0,0,0,0.85) 78%, #000000 100%)',
        }}
      />
    </div>
  );
}
