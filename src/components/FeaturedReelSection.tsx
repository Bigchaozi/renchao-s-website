import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS } from '../data/portfolio';

interface FeaturedReelSectionProps {
  activeProjectIdx: number;
  onSelectProject: (index: number) => void;
  onJumpToPractice: () => void;
}

export default function FeaturedReelSection({
  activeProjectIdx,
  onSelectProject,
  onJumpToPractice,
}: FeaturedReelSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [tabsOpen, setTabsOpen] = useState(false);

  const activeProject = PROJECTS[activeProjectIdx];

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const section = sectionRef.current;
      const frame = frameRef.current;
      if (!section || !frame) return;

      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      // Interpolates 0 -> 1 as section top travels from 85% vh up to 0
      const t = Math.min(1, Math.max(0, (vh * 0.85 - rect.top) / (vh * 0.85)));
      const maxScale = 1.18;
      const scale = maxScale - (maxScale - 1) * t;
      const radius = 40 * t;

      frame.style.setProperty('--reel-scale', scale.toFixed(4));
      frame.style.setProperty('--reel-radius', `${radius.toFixed(1)}px`);
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="works"
      className="relative h-[165svh] min-h-[1080px] bg-[#080808] sm:h-[180svh] sm:min-h-[1200px]"
    >
      <div className="sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden">
        <div
          className="relative flex w-[calc(100vw-32px)] max-w-[1200px] -translate-y-[21px] flex-col items-center sm:w-[min(1200px,calc(100vw-64px))] sm:-translate-y-[30px]"
        >
          {/* Main 16:9 Scaled Stage */}
          <div
            ref={frameRef}
            style={
              {
                '--reel-scale': 1,
                '--reel-radius': '40px',
                transform: 'scale(var(--reel-scale))',
                borderRadius: 'var(--reel-radius)',
              } as CSSProperties
            }
            className="relative aspect-[16/9] w-full overflow-hidden bg-[#111] shadow-[0_36px_70px_rgba(0,0,0,0.65)] will-change-transform"
          >
            <img
              src={activeProject.image}
              alt={activeProject.title}
              className="h-full w-full object-cover transition-all duration-500"
              referrerPolicy="no-referrer"
            />

            {/* Top bar inside stage */}
            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/70 via-black/25 to-transparent p-5 sm:p-8">
              <span className="text-xs font-semibold tracking-wider text-white/90 sm:text-sm">
                Bigchaozi · UIUX
              </span>
              <div className="flex flex-wrap gap-2">
                {activeProject.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/25 bg-black/35 px-3 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Bottom legibility scrim + case summary (NO zip downloads) */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent px-5 pt-16 pb-12 sm:px-10 sm:pb-14">
              <div className="max-w-2xl">
                <p className="mb-1.5 text-xs font-semibold tracking-widest text-[#1677ff] uppercase">
                  0{activeProject.id} / Selected Work
                </p>
                <h3 className="text-xl font-bold tracking-tight text-white sm:text-3xl">
                  {activeProject.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/75 sm:text-sm">
                  {activeProject.description}
                </p>
              </div>
            </div>
          </div>

          {/* Overlapping Bottom Thumbnail Switcher (Collapses to tilted 20px slots -> opens to 80px slots on hover/focus) */}
          <div
            onMouseEnter={() => setTabsOpen(true)}
            onMouseLeave={() => setTabsOpen(false)}
            onFocus={() => setTabsOpen(true)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setTabsOpen(false);
            }}
            className={`featured-reel-tabs relative z-20 -mt-10 sm:-mt-[54px] ${
              tabsOpen ? 'is-open' : ''
            }`}
          >
            {PROJECTS.map((proj, idx) => {
              const isActive = idx === activeProjectIdx;
              return (
                <div key={proj.id} className="featured-reel-tab-slot">
                  <button
                    type="button"
                    onClick={() => {
                      if (!tabsOpen) setTabsOpen(true);
                      onSelectProject(idx);
                    }}
                    aria-label={`切换到 ${proj.title}`}
                    style={{ '--thumb-angle': `${proj.tiltDeg}deg` } as CSSProperties}
                    className={`featured-reel-thumb glare-sweep relative overflow-hidden bg-[#151616] shadow-[0_8px_20px_rgba(0,0,0,0.38)] ${
                      isActive
                        ? 'ring-2 ring-[#1677ff] ring-offset-2 ring-offset-[#080808]'
                        : ''
                    }`}
                  >
                    <img
                      src={proj.image}
                      alt={proj.shortTitle}
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </button>
                </div>
              );
            })}

            {/* 5th Card: AI Lab CTA */}
            <div className="featured-reel-tab-slot">
              <button
                type="button"
                onClick={onJumpToPractice}
                className="featured-reel-more flex flex-col justify-between bg-[#080808] p-2 text-left text-white shadow-[0_8px_20px_rgba(0,0,0,0.38)] hover:bg-white hover:text-[#080808] sm:p-2.5"
              >
                <ArrowUpRight className="ml-auto h-4 w-4 sm:h-5 sm:w-5" />
                <span className="text-[11px] leading-[1.05] font-medium sm:text-xs">
                  AI Lab
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
