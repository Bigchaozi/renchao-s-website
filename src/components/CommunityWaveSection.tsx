import { useEffect, useRef } from 'react';
import { Briefcase, Brain, Layers, Monitor, Sparkles, TrendingUp } from 'lucide-react';
import { PROJECTS, withBase } from '../data/portfolio';

type WaveTile =
  | { kind: 'image'; src: string; alt: string }
  | { kind: 'badge'; label: string; sub: string; icon: typeof Sparkles; dark?: boolean };

const TOP_TILES: WaveTile[] = [
  { kind: 'image', src: PROJECTS[0].image, alt: PROJECTS[0].shortTitle },
  { kind: 'badge', label: '10+ Years', sub: 'UI / UX Craft', icon: Briefcase },
  { kind: 'image', src: PROJECTS[1].image, alt: PROJECTS[1].shortTitle },
  { kind: 'badge', label: 'Multi-端', sub: 'Web · App · 大屏', icon: Monitor, dark: true },
  { kind: 'image', src: withBase('hero-card.jpg'), alt: 'Cosmic Portrait' },
  { kind: 'badge', label: 'AI Native', sub: 'Agent Workflow', icon: Sparkles },
  { kind: 'image', src: PROJECTS[2].image, alt: PROJECTS[2].shortTitle },
  { kind: 'badge', label: 'Systems', sub: 'Token &规范', icon: Layers, dark: true },
];

const BOTTOM_TILES: WaveTile[] = [
  { kind: 'image', src: PROJECTS[3].image, alt: PROJECTS[3].shortTitle },
  { kind: 'badge', label: 'Business', sub: '复杂业务拆解', icon: TrendingUp },
  { kind: 'image', src: PROJECTS[0].image, alt: PROJECTS[0].shortTitle },
  { kind: 'badge', label: 'Product', sub: '产品全局思维', icon: Brain, dark: true },
  { kind: 'image', src: PROJECTS[2].image, alt: PROJECTS[2].shortTitle },
  { kind: 'badge', label: 'Vibe Coding', sub: '设计直出代码', icon: Sparkles },
  { kind: 'image', src: PROJECTS[1].image, alt: PROJECTS[1].shortTitle },
  { kind: 'badge', label: 'Design Eng', sub: '可控智能体', icon: Layers, dark: true },
];

const PITCH = 136; // 112px tile + 24px gap
const SETS_TOP = [...TOP_TILES, ...TOP_TILES];
const SETS_BOTTOM = [...BOTTOM_TILES, ...BOTTOM_TILES];

function FourPointStar({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
    </svg>
  );
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export default function CommunityWaveSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const topContainerRef = useRef<HTMLDivElement>(null);
  const bottomContainerRef = useRef<HTMLDivElement>(null);
  const topRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bottomRefs = useRef<(HTMLDivElement | null)[]>([]);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let time = 0;

    const updateScrollReveals = () => {
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const travel = Math.max(1, section.offsetHeight - vh);
      const entry = clamp01((vh * 0.9 - rect.top) / (vh * 0.6));
      const prog = clamp01(-rect.top / travel);

      const t1 = clamp01(entry * 0.6 + prog * 1.4);
      const t2 = clamp01((prog - 0.16) / 0.42);
      const t3 = clamp01((prog - 0.44) / 0.36);

      if (line1Ref.current) {
        line1Ref.current.style.opacity = (0.18 + 0.82 * t1).toFixed(3);
        line1Ref.current.style.filter = `blur(${((1 - t1) * 10).toFixed(1)}px)`;
        line1Ref.current.style.transform = `translate3d(0, ${((1 - t1) * 38).toFixed(1)}px, 0)`;
      }
      if (line2Ref.current) {
        line2Ref.current.style.opacity = t2.toFixed(3);
        line2Ref.current.style.filter = `blur(${((1 - t2) * 10).toFixed(1)}px)`;
        line2Ref.current.style.transform = `translate3d(0, ${((1 - t2) * 44).toFixed(1)}px, 0)`;
      }
      if (descRef.current) {
        descRef.current.style.opacity = t3.toFixed(3);
        descRef.current.style.filter = `blur(${((1 - t3) * 8).toFixed(1)}px)`;
        descRef.current.style.transform = `translate3d(0, ${((1 - t3) * 28).toFixed(1)}px, 0)`;
      }
    };

    const animateWaves = () => {
      if (!reduced) {
        time += 0.016;
      }

      const topWidth = topContainerRef.current?.clientWidth || 1280;
      const bottomWidth = bottomContainerRef.current?.clientWidth || 1280;
      const totalTop = SETS_TOP.length * PITCH;
      const totalBottom = SETS_BOTTOM.length * PITCH;

      for (let i = 0; i < SETS_TOP.length; i++) {
        const el = topRefs.current[i];
        if (!el) continue;
        const rawX = (i * PITCH - time * 28) % totalTop;
        const x = (rawX < -PITCH ? rawX + totalTop : rawX) - PITCH;
        const normX = x / Math.max(1, topWidth);
        const y = Math.sin(normX * Math.PI * 2.2 + time * 0.7) * 36;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }

      for (let i = 0; i < SETS_BOTTOM.length; i++) {
        const el = bottomRefs.current[i];
        if (!el) continue;
        const rawX = (i * PITCH + time * 26) % totalBottom;
        const x = (rawX > totalBottom - PITCH ? rawX - totalBottom : rawX) - PITCH;
        const normX = x / Math.max(1, bottomWidth);
        const y = Math.cos(normX * Math.PI * 2.2 - time * 0.65) * 36;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }

      updateScrollReveals();
      if (!reduced) {
        rafId = requestAnimationFrame(animateWaves);
      }
    };

    rafId = requestAnimationFrame(animateWaves);
    window.addEventListener('scroll', updateScrollReveals, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateScrollReveals);
    };
  }, []);

  const renderTile = (tile: WaveTile) => {
    if (tile.kind === 'image') {
      return (
        <img
          src={tile.src}
          alt={tile.alt}
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
        />
      );
    }
    const Icon = tile.icon;
    return (
      <div
        className={`flex h-full w-full flex-col justify-between p-3 ${
          tile.dark ? 'bg-[#151615] text-white' : 'bg-white text-[#111211]'
        }`}
      >
        <Icon className={`h-4 w-4 ${tile.dark ? 'text-[#1677ff]' : 'text-[#1677ff]'}`} />
        <div>
          <p className="text-[11px] leading-tight font-bold">{tile.label}</p>
          <p
            className={`mt-0.5 text-[9px] leading-tight ${
              tile.dark ? 'text-white/65' : 'text-[#6f716e]'
            }`}
          >
            {tile.sub}
          </p>
        </div>
      </div>
    );
  };

  return (
    <section
      ref={sectionRef}
      data-light-section="true"
      className="relative h-[130svh] bg-[#ededeb] px-3 py-6 text-[#111211] sm:px-6 lg:h-[165svh] lg:py-0"
    >
      <div className="sticky top-[28px] mx-auto flex h-[calc(100svh-56px)] min-h-[620px] max-w-[1440px] flex-col justify-between overflow-hidden rounded-[28px] bg-[#f5f5f2] py-10 shadow-[0_26px_70px_rgba(0,0,0,0.08)] sm:rounded-[34px] sm:py-12">
        {/* Top Sinusoidal Wave Row */}
        <div
          ref={topContainerRef}
          className="relative h-[168px] w-full overflow-hidden py-6"
          aria-hidden="true"
        >
          {SETS_TOP.map((tile, idx) => (
            <div
              key={`top-${idx}`}
              ref={(node) => {
                topRefs.current[idx] = node;
              }}
              className="absolute top-9 left-0 h-[104px] w-[104px] overflow-hidden rounded-[24px] border-4 border-white shadow-[0_16px_40px_rgba(0,0,0,0.12)] will-change-transform sm:h-[112px] sm:w-[112px]"
            >
              {renderTile(tile)}
            </div>
          ))}
        </div>

        {/* Centered Editorial Blur-to-Sharp Statement */}
        <div className="relative z-10 mx-auto w-[min(940px,100%-40px)] text-center">
          <div className="mx-auto mb-6 flex h-9 w-9 items-center justify-center rounded-full border border-[#d9dad6] text-[#111211]">
            <FourPointStar className="h-4 w-4" />
          </div>

          <h2 className="text-[clamp(34px,5.2vw,72px)] leading-none font-medium tracking-tight text-[#111211]">
            <span ref={line1Ref} className="block will-change-transform">
              Everything outside design
            </span>
            <span ref={line2Ref} className="mt-2 block will-change-transform">
              shapes how I <span className="text-[#1677ff]">design.</span>
            </span>
          </h2>

          <p
            ref={descRef}
            className="mt-6 text-sm text-[#8c8e8a] will-change-transform sm:text-base"
          >
            10+ years across retail, mobility, data visualization, and AI-native workflows.
          </p>
        </div>

        {/* Bottom Sinusoidal Wave Row */}
        <div
          ref={bottomContainerRef}
          className="relative h-[168px] w-full overflow-hidden py-6"
          aria-hidden="true"
        >
          {SETS_BOTTOM.map((tile, idx) => (
            <div
              key={`bot-${idx}`}
              ref={(node) => {
                bottomRefs.current[idx] = node;
              }}
              className="absolute top-9 left-0 h-[104px] w-[104px] overflow-hidden rounded-[24px] border-4 border-white shadow-[0_16px_40px_rgba(0,0,0,0.12)] will-change-transform sm:h-[112px] sm:w-[112px]"
            >
              {renderTile(tile)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
