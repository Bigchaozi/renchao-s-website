import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { ArrowUp } from 'lucide-react';

export default function GlobalChrome() {
  const [isHeaderOnLight, setIsHeaderOnLight] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const draggingRef = useRef(false);
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

      setScrollProgress(progress);
      setIsExpanded(scrollTop > 60);

      const lightSections = document.querySelectorAll<HTMLElement>('[data-light-section="true"]');
      let overLight = false;
      lightSections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= 60 && rect.bottom >= 60) {
          overLight = true;
        }
      });
      setIsHeaderOnLight(overLight);
    };

    const scheduleUpdate = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  const scrubToClientY = (clientY: number) => {
    const rail = railRef.current;
    if (!rail) return;
    const rect = rail.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: ratio * maxScroll, behavior: 'auto' });
  };

  const handleRailPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    scrubToClientY(e.clientY);
  };

  const handleRailPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    scrubToClientY(e.clientY);
  };

  const handleRailPointerUp = () => {
    draggingRef.current = false;
  };

  const thumbY = 6 + scrollProgress * 168;
  const ringCircumference = 182.212373908208; // 2 * PI * 29

  return (
    <>
      {/* Fixed Top Navigation (height: 92px, adaptive ink over light sections) */}
      <header
        className={`fixed inset-x-0 top-0 z-[900] h-[92px] transition-colors duration-200 ease-out ${
          isHeaderOnLight ? 'text-black' : 'text-white'
        }`}
      >
        <div className="shell flex h-full items-center justify-between">
          <a
            href="#top"
            className="text-lg font-extrabold tracking-tight italic transition-opacity hover:opacity-80"
          >
            Bigchaozi
          </a>

          <nav aria-label="Primary Navigation" className="flex items-center gap-5 sm:gap-9">
            <a
              href="#works"
              className="inline-flex items-baseline gap-1 text-sm font-medium italic transition-opacity hover:opacity-75"
            >
              <span className="text-xs not-italic opacity-55">「</span>
              <span>Work</span>
            </a>
            <a
              href="#practice"
              className="inline-flex items-baseline gap-1 text-sm font-medium italic transition-opacity hover:opacity-75"
            >
              <span className="text-xs not-italic opacity-55">「</span>
              <span>Practice</span>
            </a>
            <a
              href="#timeline"
              className="hidden items-baseline gap-1 text-sm font-medium italic transition-opacity hover:opacity-75 sm:inline-flex"
            >
              <span className="text-xs not-italic opacity-55">「</span>
              <span>Timeline</span>
            </a>
            <a
              href="#contact"
              className="inline-flex items-baseline gap-1 text-sm font-medium italic transition-opacity hover:opacity-75"
            >
              <span className="text-xs not-italic opacity-55">「</span>
              <span>Contact</span>
            </a>
          </nav>
        </div>
      </header>

      {/* Right-Edge Interactive Vertical Scroll Progress Rail (56x200px, hidden <=720px) */}
      <div
        ref={railRef}
        onPointerDown={handleRailPointerDown}
        onPointerMove={handleRailPointerMove}
        onPointerUp={handleRailPointerUp}
        onPointerCancel={handleRailPointerUp}
        role="slider"
        aria-label="页面滚动进度"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(scrollProgress * 100)}
        tabIndex={0}
        className={`fixed top-1/2 right-0 z-[890] hidden h-[200px] w-[56px] -translate-y-1/2 cursor-grab px-[12px] opacity-70 transition-opacity hover:opacity-100 active:cursor-grabbing min-[721px]:block ${
          isHeaderOnLight ? 'text-black' : 'text-white'
        }`}
      >
        <svg viewBox="0 0 32 200" className="h-full w-full overflow-visible">
          <path
            d="M 16 6 V 194"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
            opacity="0.2"
          />
          <path
            d={`M 16 ${thumbY} V ${thumbY + 20}`}
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Bottom-Right Expanding Back-to-Top Conic Glass Progress Ring */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="回到顶部"
        className={`back-to-top ${isExpanded ? 'is-expanded' : ''} ${
          isHeaderOnLight && isExpanded
            ? 'bg-white/80 text-black shadow-lg'
            : 'bg-black/45 text-white shadow-xl'
        }`}
      >
        {isExpanded && (
          <>
            <svg viewBox="0 0 64 64" className="pointer-events-none absolute inset-0 h-full w-full -rotate-90">
              <defs>
                <linearGradient id="bttRainbowRing" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#72f7e7" />
                  <stop offset="28%" stopColor="#f7fbff" />
                  <stop offset="56%" stopColor="#267cff" />
                  <stop offset="80%" stopColor="#dba8ff" />
                  <stop offset="100%" stopColor="#efff7a" />
                </linearGradient>
              </defs>
              <circle
                cx="32"
                cy="32"
                r="29"
                fill="none"
                stroke="url(#bttRainbowRing)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringCircumference * (1 - scrollProgress)}
              />
            </svg>
            <ArrowUp className="relative z-10 h-5 w-5" />
          </>
        )}
      </button>
    </>
  );
}
