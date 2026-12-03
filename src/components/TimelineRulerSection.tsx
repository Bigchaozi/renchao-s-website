import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import { Sparkles } from 'lucide-react';
import { withBase } from '../data/portfolio';

const MIN_AGE = 5;
const MAX_AGE = 99;
const TOTAL_TICKS = MAX_AGE - MIN_AGE + 1; // 95 ticks
const TICK_STEP_PX = 22;
const TARGET_AGE = 30;

const MILESTONES: Array<{ range: [number, number]; label: string }> = [
  { range: [5, 17], label: '好奇与画笔：对秩序、图形与交互产生最初的兴趣' },
  { range: [18, 22], label: '设计系统启蒙：打下平面构成、字体排印与视觉基础' },
  { range: [23, 25], label: '苏宁易购 4.0 视觉规范：主导标准化组件库，提效 30%+' },
  { range: [26, 28], label: '全端与行业数字化：覆盖 Web / APP / 智慧高速与电力大屏' },
  { range: [29, 31], label: 'AI 产品设计师 & Design Engineer：AIGC 与智能体落地实践' },
  { range: [32, 99], label: '持续进化：连接人类意图与 AI 原生体验的下一个十年' },
];

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export default function TimelineRulerSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const portraitWrapRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const rulerWrapRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<'mono' | 'color'>('color');
  const [ageFloat, setAgeFloat] = useState(TARGET_AGE);
  const [birthdayMode, setBirthdayMode] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const dragRef = useRef<{
    active: boolean;
    captured: boolean;
    startX: number;
    startAge: number;
  }>({
    active: false,
    captured: false,
    startX: 0,
    startAge: TARGET_AGE,
  });

  const roundedAge = Math.round(clamp(ageFloat, MIN_AGE, MAX_AGE));
  const isTargetSelected = roundedAge === TARGET_AGE;
  const isSilhouette = roundedAge >= 45;

  const milestoneText =
    MILESTONES.find((m) => roundedAge >= m.range[0] && roundedAge <= m.range[1])?.label ?? '';

  // Staggered scroll-entry reveal (opacity, blur, scale, ruler clip-path)
  useEffect(() => {
    let rafId = 0;

    const updateReveal = () => {
      rafId = 0;
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const base = clamp((vh * 0.92 - rect.top) / (vh * 0.72), 0, 1);

      const portraitT = clamp((base - 0.0) / 0.45, 0, 1);
      const modeT = clamp((base - 0.14) / 0.42, 0, 1);
      const labelT = clamp((base - 0.28) / 0.42, 0, 1);
      const rulerT = clamp((base - 0.4) / 0.5, 0, 1);

      if (portraitWrapRef.current) {
        portraitWrapRef.current.style.opacity = portraitT.toFixed(3);
        portraitWrapRef.current.style.filter = `blur(${((1 - portraitT) * 8).toFixed(1)}px)`;
        portraitWrapRef.current.style.transform = `translate3d(0, ${((1 - portraitT) * 28).toFixed(1)}px, 0) scale(${(0.94 + portraitT * 0.06).toFixed(4)})`;
      }
      if (modeRef.current) {
        modeRef.current.style.opacity = modeT.toFixed(3);
        modeRef.current.style.filter = `blur(${((1 - modeT) * 5).toFixed(1)}px)`;
      }
      if (labelRef.current) {
        labelRef.current.style.opacity = labelT.toFixed(3);
        labelRef.current.style.filter = `blur(${((1 - labelT) * 5).toFixed(1)}px)`;
      }
      if (rulerWrapRef.current) {
        const insetX = ((1 - rulerT) * 44).toFixed(1);
        rulerWrapRef.current.style.opacity = rulerT.toFixed(3);
        rulerWrapRef.current.style.clipPath = `inset(0 ${insetX}% 0 ${insetX}%)`;
      }
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(updateReveal);
    };

    updateReveal();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  // Subtle portrait cursor parallax
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 14;
      const ny = (e.clientY / window.innerHeight - 0.5) * 10;
      setParallax({ x: nx, y: ny });
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, []);

  const handleRulerPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      active: true,
      captured: false,
      startX: e.clientX,
      startAge: ageFloat,
    };
  };

  const handleRulerPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    if (!dragRef.current.captured && Math.abs(dx) > 4) {
      dragRef.current.captured = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (!dragRef.current.captured) return;
    const nextAge = clamp(dragRef.current.startAge - dx / TICK_STEP_PX, MIN_AGE, MAX_AGE);
    setAgeFloat(nextAge);
    if (Math.round(nextAge) !== TARGET_AGE && birthdayMode) {
      setBirthdayMode(false);
    }
  };

  const handleRulerPointerUp = () => {
    if (!dragRef.current.active) return;
    const wasDragging = dragRef.current.captured;
    dragRef.current.active = false;
    dragRef.current.captured = false;
    if (wasDragging) {
      setAgeFloat((prev) => Math.round(clamp(prev, MIN_AGE, MAX_AGE)));
    }
  };

  const handleRulerKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = clamp(roundedAge - 1, MIN_AGE, MAX_AGE);
      setAgeFloat(next);
      if (next !== TARGET_AGE && birthdayMode) setBirthdayMode(false);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = clamp(roundedAge + 1, MIN_AGE, MAX_AGE);
      setAgeFloat(next);
      if (next !== TARGET_AGE && birthdayMode) setBirthdayMode(false);
    }
  };

  const handleWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      e.preventDefault();
      const next = clamp(ageFloat + e.deltaX / (TICK_STEP_PX * 1.5), MIN_AGE, MAX_AGE);
      setAgeFloat(next);
    }
  };

  const trackOffsetPx = (ageFloat - MIN_AGE) * TICK_STEP_PX;

  return (
    <section
      ref={sectionRef}
      id="timeline"
      data-light-section="true"
      className="relative h-[135svh] bg-white text-[#101010] lg:h-[165svh]"
    >
      <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center overflow-hidden bg-white px-5 py-[72px]">
        {/* Top-Right Mono / Color Mode Switcher */}
        <div
          ref={modeRef}
          className="absolute top-[102px] right-[max(24px,4vw)] z-20 flex items-center gap-1 rounded-full border border-black/10 bg-[#f5f5f2] p-1"
        >
          {(['mono', 'color'] as const).map((item) => {
            const active = mode === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setMode(item)}
                className={`min-h-[28px] rounded-full px-3 text-[11px] font-medium capitalize transition ${
                  active ? 'bg-[#111] text-white' : 'text-[#555] hover:text-[#111]'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        {/* Centered Portrait + Spark/Birthday Toggle + Age Pill + Interactive Drag Ruler */}
        <div className="flex w-full max-w-2xl -translate-y-[2svh] flex-col items-center">
          {/* Portrait Container */}
          <div ref={portraitWrapRef} className="relative mb-6">
            <div
              className={`relative h-[220px] w-[220px] overflow-hidden rounded-[36px] border-4 border-[#f5f5f2] bg-[#0a0f24] shadow-[0_24px_60px_rgba(0,0,0,0.14)] transition-all duration-300 sm:h-[260px] sm:w-[260px] ${
                birthdayMode ? 'ring-4 ring-[#1677ff]/35' : ''
              }`}
              style={{
                opacity: isSilhouette ? 0.35 : 1,
              }}
            >
              <img
                src={withBase('hero-card.jpg')}
                alt="Renchao portrait timeline"
                className={`h-full w-full object-cover transition-all duration-200 ease-out ${
                  mode === 'mono' ? 'grayscale' : ''
                }`}
                style={{
                  filter: mode === 'mono' ? 'grayscale(100%)' : 'none',
                  transform: `scale(1.08) translate3d(${parallax.x.toFixed(1)}px, ${parallax.y.toFixed(1)}px, 0)`,
                }}
              />
              {birthdayMode && (
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#1677ff]/30 via-transparent to-amber-300/25" />
              )}
            </div>

            {/* iOS-style Birthday / AI Spark Toggle at bottom-right */}
            {isTargetSelected && (
              <button
                type="button"
                role="switch"
                aria-checked={birthdayMode}
                aria-label="切换 AI 灵感庆祝模式"
                onClick={() => setBirthdayMode((prev) => !prev)}
                className={`absolute -right-3 bottom-1 flex h-[32px] w-[52px] items-center rounded-full p-[3px] shadow-md transition-colors duration-200 ${
                  birthdayMode ? 'bg-[#1677ff]' : 'bg-[#e5e6eb]'
                }`}
              >
                <span
                  className={`flex h-[26px] w-[26px] items-center justify-center rounded-full bg-white text-[#1677ff] shadow-xs transition-transform duration-200 ${
                    birthdayMode ? 'translate-x-[20px]' : 'translate-x-0'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
              </button>
            )}
          </div>

          {/* Age Readout Pill + Milestone Caption */}
          <div ref={labelRef} className="flex flex-col items-center text-center">
            <span className="inline-flex min-h-[31px] min-w-[92px] items-center justify-center rounded-full bg-[#111] px-5 text-xs font-semibold text-white">
              Age: {roundedAge}
            </span>
            <p className="mt-3 max-w-md text-xs font-medium text-[#6f716e] sm:text-sm">
              {milestoneText}
            </p>
          </div>

          {/* Interactive Drag Ruler (95 ticks, 22px spacing, edge mask fade) */}
          <div
            ref={rulerWrapRef}
            onPointerDown={handleRulerPointerDown}
            onPointerMove={handleRulerPointerMove}
            onPointerUp={handleRulerPointerUp}
            onPointerCancel={handleRulerPointerUp}
            onWheel={handleWheel}
            onKeyDown={handleRulerKeyDown}
            role="slider"
            aria-label="拖动时间刻度尺查看成长阶段"
            aria-valuemin={MIN_AGE}
            aria-valuemax={MAX_AGE}
            aria-valuenow={roundedAge}
            tabIndex={0}
            className="relative mt-6 h-[128px] w-[min(520px,100%)] cursor-grab touch-pan-y select-none active:cursor-grabbing"
            style={{
              WebkitMaskImage:
                'linear-gradient(90deg, transparent 0%, #000 12%, #000 88%, transparent 100%)',
              maskImage:
                'linear-gradient(90deg, transparent 0%, #000 12%, #000 88%, transparent 100%)',
            }}
          >
            {/* Fixed 4x84px Center Indicator */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute top-1/2 left-1/2 z-10 h-[84px] w-[4px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#111] transition-opacity duration-200 ${
                isTargetSelected ? 'opacity-0' : 'opacity-100'
              }`}
            />

            {/* Scrolling 95-tick Track */}
            <div
              className="absolute top-0 left-1/2 flex h-full items-center"
              style={{
                width: `${(TOTAL_TICKS - 1) * TICK_STEP_PX}px`,
                transform: `translate3d(${-trackOffsetPx}px, 0, 0)`,
              }}
            >
              {Array.from({ length: TOTAL_TICKS }, (_, idx) => {
                const age = MIN_AGE + idx;
                const dist = Math.abs(age - ageFloat);
                const tickHeight = Math.max(10, 78 - dist * 7);
                const isTarget = age === TARGET_AGE;

                return (
                  <button
                    key={age}
                    type="button"
                    onClick={() => setAgeFloat(age)}
                    aria-label={`Age ${age}`}
                    style={{ left: `${idx * TICK_STEP_PX}px` }}
                    className="absolute top-1/2 flex h-[100px] w-[20px] -translate-x-1/2 -translate-y-1/2 items-center justify-center bg-transparent p-0"
                  >
                    {isTarget ? (
                      <span
                        className={`flex items-center justify-center rounded-full transition-transform duration-200 ${
                          isTargetSelected
                            ? 'h-9 w-9 scale-125 bg-[#1677ff] text-white shadow-md'
                            : 'h-7 w-7 bg-[#1677ff]/15 text-[#1677ff]'
                        }`}
                      >
                        <Sparkles className="h-4 w-4" />
                      </span>
                    ) : (
                      <span
                        className="block w-[3px] rounded-full transition-colors"
                        style={{
                          height: `${tickHeight.toFixed(1)}px`,
                          backgroundColor: dist < 0.6 ? '#111111' : '#e3e3e3',
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-1 text-[11px] text-[#8c8e8a]">
            左右拖动或点击刻度尺浏览历程（刻度 {TARGET_AGE} 可切换交互状态）
          </p>
        </div>
      </div>
    </section>
  );
}
