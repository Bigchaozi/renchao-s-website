import { useEffect, useRef, type CSSProperties } from 'react';
import { MARQUEE_ROW_1, MARQUEE_ROW_2 } from '../data/portfolio';

const TITLE_TEXT = "Products I've Shaped";

export default function LogoWallSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      // Ramps 0 -> 1 as section enters from bottom (vh * 0.92) to top (vh * 0.24)
      const base = Math.min(1, Math.max(0, (vh * 0.94 - rect.top) / (vh * 0.68)));

      const chars = charRefs.current;
      const totalChars = chars.length;
      for (let i = 0; i < totalChars; i++) {
        const span = chars[i];
        if (!span) continue;
        const offset = (i / Math.max(1, totalChars - 1)) * 0.42;
        const r = Math.min(1, Math.max(0, (base - offset) / 0.58));
        const ty = 32 - (i / Math.max(1, totalChars - 1)) * 24;
        span.style.setProperty('--r', r.toFixed(4));
        span.style.setProperty('--ty', `${ty.toFixed(2)}px`);
      }

      const items = itemRefs.current;
      const rowProgress = Math.min(1, Math.max(0, (base - 0.14) / 0.86));
      for (let i = 0; i < items.length; i++) {
        const li = items[i];
        if (!li) continue;
        const idxInSet = i % 7;
        const stagger = idxInSet * 0.06;
        const ir = Math.min(1, Math.max(0, (rowProgress - stagger) / 0.64));
        const wy = idxInSet * 9;
        li.style.setProperty('--ir', ir.toFixed(4));
        li.style.setProperty('--wy', `${wy}px`);
      }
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

  const renderTrack = (items: string[], rowIndex: number, reverse = false) => {
    const duplicated = [...items, ...items];
    return (
      <div className="overflow-hidden">
        <ul
          className={`${
            reverse ? 'marquee-track-right' : 'marquee-track-left'
          } m-0 list-none p-0`}
        >
          {duplicated.map((item, idx) => {
            const globalIdx = rowIndex * 14 + idx;
            return (
              <li
                key={`row-${rowIndex}-${idx}`}
                ref={(node) => {
                  itemRefs.current[globalIdx] = node;
                }}
                style={{ '--ir': 1, '--wy': '0px' } as CSSProperties}
                className="story-logo-item flex h-[42px] shrink-0 items-center gap-3 pr-[clamp(42px,5.2vw,92px)] text-sm font-medium text-[#92958f] transition-colors hover:text-white sm:h-[52px] sm:text-[15px]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-[11px] font-bold text-white/75">
                  {rowIndex === 0 ? item.slice(0, 1) : '✦'}
                </span>
                <span className="whitespace-nowrap">{item}</span>
              </li>
            );
          })}
        </ul>
      </div>
    );
  };

  return (
    <section
      ref={sectionRef}
      className="overflow-hidden bg-[#080808] py-[96px] sm:py-[120px]"
    >
      <div className="shell mb-[clamp(48px,7vw,94px)]">
        <h2
          aria-label={TITLE_TEXT}
          className="text-[clamp(32px,3.2vw,52px)] leading-none font-[560] tracking-tight text-[#f1f1ed]"
        >
          {Array.from(TITLE_TEXT).map((ch, idx) => (
            <span
              key={idx}
              ref={(node) => {
                charRefs.current[idx] = node;
              }}
              style={{ '--r': 1, '--ty': '0px' } as CSSProperties}
              className="story-logo-title-character"
            >
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          ))}
        </h2>
      </div>

      <div className="marquee-wrap flex flex-col gap-[22px] sm:gap-[30px]">
        {renderTrack(MARQUEE_ROW_1, 0, false)}
        {renderTrack(MARQUEE_ROW_2, 1, true)}
      </div>
    </section>
  );
}
