import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS } from '../data/portfolio';
import PhysicsPillsCluster from './PhysicsPillsCluster';

interface ContinuityStorySectionProps {
  onSelectProject: (index: number) => void;
  onOpenLab: (scenario: 'audit' | 'prototype') => void;
}

const STACK_OFFSETS = [
  { x: -68, y: -10, rot: -5, scale: 0.76, opacity: 0.9 },
  { x: -40, y: -6, rot: -3, scale: 0.82, opacity: 0.92 },
  { x: -14, y: -2, rot: -1, scale: 0.88, opacity: 0.94 },
  { x: 14, y: 2, rot: 1.5, scale: 0.93, opacity: 0.96 },
  { x: 42, y: 6, rot: 3.5, scale: 0.98, opacity: 0.98 },
  { x: 70, y: 10, rot: 6, scale: 1.04, opacity: 1 },
];

const FANNED_ARC = [
  { xFrac: -0.30, y: -130, rot: -5, scale: 0.94 },
  { xFrac: -0.18, y: -78, rot: -3, scale: 0.98 },
  { xFrac: -0.06, y: -26, rot: -1, scale: 1.02 },
  { xFrac: 0.06, y: 26, rot: 2, scale: 1.05 },
  { xFrac: 0.18, y: 78, rot: 4, scale: 1.07 },
  { xFrac: 0.30, y: 130, rot: 7, scale: 1.10 },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function FourPointStar({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
    </svg>
  );
}

export default function ContinuityStorySection({
  onSelectProject,
  onOpenLab,
}: ContinuityStorySectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const marketLayerRef = useRef<HTMLDivElement>(null);
  const visionCopyRef = useRef<HTMLDivElement>(null);
  const galleryPanelRef = useRef<HTMLDivElement>(null);
  const floatingCardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [cardsInteractive, setCardsInteractive] = useState(false);
  const [dropPills, setDropPills] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const section = sectionRef.current;
      const stage = stageRef.current;
      if (!section || !stage) return;

      const isDesktop = window.innerWidth >= 1024;
      if (!isDesktop) {
        setDropPills(true);
        setCardsInteractive(true);
        return;
      }

      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const maxTravel = Math.max(1, section.offsetHeight - vh);
      const scrolled = Math.max(0, -rect.top);
      const progress = clamp01(scrolled / maxTravel);

      // Phase 1 entry & exit
      const entry = clamp01((vh * 0.92 - rect.top) / (vh * 0.65));
      const exit = clamp01((progress - 0.45) / 0.16);
      const marketAlpha = entry * (1 - exit);
      const marketBlur = (1 - entry) * 12 + exit * 6;
      const marketY = (1 - entry) * 54 - exit * vh * 0.32;

      if (marketLayerRef.current) {
        marketLayerRef.current.style.opacity = marketAlpha.toFixed(4);
        marketLayerRef.current.style.filter = `blur(${marketBlur.toFixed(1)}px)`;
        marketLayerRef.current.style.transform = `translate3d(0, ${marketY.toFixed(1)}px, 0)`;
        marketLayerRef.current.style.pointerEvents = marketAlpha > 0.25 ? 'auto' : 'none';
      }

      // Phase 2 Vision left copy & right dark panel reveal
      const frameT = easeInOutCubic(clamp01((progress - 0.52) / 0.16));
      const copyT = easeInOutCubic(clamp01((progress - 0.56) / 0.16));

      if (galleryPanelRef.current) {
        galleryPanelRef.current.style.opacity = frameT.toFixed(4);
        galleryPanelRef.current.style.transform = `scale(${lerp(0.95, 1, frameT).toFixed(4)})`;
      }

      if (visionCopyRef.current) {
        visionCopyRef.current.style.opacity = copyT.toFixed(4);
        visionCopyRef.current.style.transform = `translate3d(0, ${((1 - copyT) * 72).toFixed(1)}px, 0)`;
      }

      // Trigger free-fall only after left column is clearly visible; replay on scroll up & down
      setDropPills((prev) => {
        if (progress >= 0.72) return true;
        if (progress < 0.56) return false;
        return prev;
      });
      setCardsInteractive(progress >= 0.66);

      // Morph 6 floating cards: Stack -> Fanned Arc -> Exact 3x2 Gallery Slots
      const stageRect = stage.getBoundingClientRect();
      const stageW = stageRect.width;
      const stageH = stageRect.height;

      const spreadT = easeInOutCubic(clamp01((progress - 0.03) / 0.30));

      for (let i = 0; i < 6; i++) {
        const card = floatingCardRefs.current[i];
        const slot = slotRefs.current[i];
        if (!card || !slot) continue;

        const slotRect = slot.getBoundingClientRect();
        const cardW = slotRect.width || 168;
        const cardH = slotRect.height || 224;

        const stack = STACK_OFFSETS[i];
        const fan = FANNED_ARC[i];

        // Stack -> Fanned Arc center coordinates
        const ax = stageW / 2 + stack.x - cardW / 2;
        const ay = stageH / 2 + stack.y - cardH / 2;
        const bx = stageW / 2 + fan.xFrac * stageW - cardW / 2;
        const by = stageH / 2 + fan.y - cardH / 2;

        const fanX = lerp(ax, bx, spreadT);
        const fanY = lerp(ay, by, spreadT);
        const fanRot = lerp(stack.rot, fan.rot, spreadT);
        const fanScale = lerp(stack.scale, fan.scale, spreadT);
        const fanOpacity = lerp(stack.opacity, 1, spreadT);

        // Fanned Arc -> Exact 3x2 slot inside #171817 panel
        const targetX = slotRect.left - stageRect.left;
        const targetY = slotRect.top - stageRect.top;
        const cardMorphStart = 0.45 + i * 0.015;
        const morphT = easeInOutCubic(clamp01((progress - cardMorphStart) / 0.22));

        const x = lerp(fanX, targetX, morphT);
        const y = lerp(fanY, targetY, morphT);
        const rot = lerp(fanRot, 0, morphT);
        const scale = lerp(fanScale, 1, morphT);
        const opacity = lerp(fanOpacity, 1, morphT);

        card.style.width = `${cardW}px`;
        card.style.height = `${cardH}px`;
        card.style.opacity = (entry * opacity).toFixed(4);
        card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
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

  const cards = [
    ...PROJECTS.map((proj, idx) => ({
      kind: 'project' as const,
      id: `proj-${proj.id}`,
      idx,
      title: proj.shortTitle,
      label: `0${proj.id}`,
      image: proj.image,
    })),
    {
      kind: 'lab' as const,
      id: 'lab-audit',
      scenario: 'audit' as const,
      tag: 'AI Lab 01',
      eyebrow: 'Interactive',
      title: '规范巡检 Agent',
      sub: '点击体验人机审批流 →',
      gradient: 'from-[#0f172a] via-[#10265c] to-[#1677ff]',
    },
    {
      kind: 'lab' as const,
      id: 'lab-prototype',
      scenario: 'prototype' as const,
      tag: 'AI Lab 02',
      eyebrow: 'Vibe Coding',
      title: '原型构建 Agent',
      sub: '点击查看结构化输出 →',
      gradient: 'from-[#18181b] via-[#1f2430] to-[#0f172a]',
    },
  ];

  return (
    <section
      ref={sectionRef}
      data-light-section="true"
      className="relative bg-[#f5f5f2] py-6 text-[#111211] lg:h-[380svh] lg:py-0"
    >
      {/* Unified #practice anchor: normal flow on mobile/tablet, scroll-progress 0.78 on desktop */}
      <div
        id="practice"
        aria-hidden="true"
        className="pointer-events-none lg:absolute lg:inset-x-0 lg:top-[57.5%] lg:h-px"
      />

      {/* Sticky Light Stage (Full-bleed continuous #f5f5f2 stage matching reference video) */}
      <div
        ref={stageRef}
        className="relative w-full overflow-hidden bg-[#f5f5f2] py-16 lg:sticky lg:top-0 lg:flex lg:h-[100svh] lg:items-center lg:py-0"
      >
        {/* Phase 1: Editorial Market Statement + Speech Pills */}
        <div
          ref={marketLayerRef}
          className="relative z-10 mb-16 text-center lg:pointer-events-none lg:absolute lg:inset-0 lg:mb-0 lg:flex lg:flex-col lg:items-center lg:justify-center"
        >
          <div className="mx-auto mb-5 flex w-[min(1040px,100%-48px)] items-center justify-between px-[8%] sm:px-[14%]">
            <span className="inline-block -rotate-4 rounded-full bg-[#151615] px-4 py-2 text-sm font-medium text-white shadow-md">
              @Bigchaozi
            </span>
            <span className="inline-block rotate-5 rounded-full bg-[#1677ff] px-4 py-2 text-sm font-medium text-white shadow-md">
              AI × UX
            </span>
          </div>

          <h2 className="mx-auto w-[min(1180px,100%-32px)] text-[clamp(28px,4.2vw,54px)] leading-[1.13] font-medium tracking-tight text-[#111211]">
            Some ideas begin with a business problem.
            <br />
            Some begin with <span className="text-[#1677ff]">curiosity.</span>
            <br />
            <span className="text-[#b8b9b5]">I design, build, and explore both.</span>
          </h2>
        </div>

        {/* Phase 2: Bounded 2-Column Practice Split aligned strictly inside .shell */}
        <div className="shell relative z-10 grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,min(46vw,540px))] lg:gap-12 xl:gap-16">
          {/* Left Copy & 2D Physics Capability Pills */}
          <div ref={visionCopyRef} className="min-w-0">
            <div className="mb-6 flex h-9 w-9 items-center justify-center rounded-full border border-[#d9dad6] text-[#111211]">
              <FourPointStar className="h-4 w-4" />
            </div>

            <h2 className="text-[clamp(30px,3.6vw,54px)] leading-[1.04] font-medium tracking-tight text-[#111211]">
              My practice lives between products, systems and AI.
            </h2>

            <p className="mt-5 max-w-xl text-[14px] leading-[1.65] text-[#6f716e] sm:text-[15px]">
              13 年 B/C 端产品体验与 Design System 沉淀（累计服务 500 万+ 用户、3,000+ 门店），将业务目标、AI 智能体工作流与 Vibe Coding 深度融合，推动设计从「执行导向」升级为「智能协同」与可运行交付。
            </p>

            <PhysicsPillsCluster dropActive={dropPills} />
          </div>

          {/* Right Bounded Selected Work / Bigchaozi Lab 3x2 Panel */}
          <div ref={galleryPanelRef} className="w-full max-w-[540px] justify-self-center lg:justify-self-end">
            {/* Light top bar matching reference video */}
            <div className="mb-2.5 flex items-center justify-between px-1">
              <span className="text-xs font-semibold tracking-tight text-[#111211] sm:text-sm">
                Selected Work
              </span>
              <button
                type="button"
                onClick={() => document.getElementById('works')?.scrollIntoView({ behavior: 'smooth' })}
                className="rounded-full border border-[#d9dad6] bg-white px-3 py-1 text-[11px] font-medium text-[#111211] transition hover:border-[#111211]"
              >
                View all
              </button>
            </div>

            <div className="w-full rounded-[26px] bg-[#171817] p-3.5 shadow-[0_24px_60px_rgba(0,0,0,0.2)] sm:p-4">
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="text-sm font-semibold tracking-tight text-white/95">
                  Bigchaozi Lab
                </span>
                <span className="text-[11px] text-white/45">6 Works &amp; Agents</span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-3.5">
                {cards.map((item, idx) => (
                  <div
                    key={item.id}
                    ref={(node) => {
                      slotRefs.current[idx] = node;
                    }}
                    className="aspect-[3/4] w-full"
                  >
                  {/* Mobile / Tablet direct card (hidden on desktop where floating morph card overlays exact rect) */}
                  <button
                    type="button"
                    onClick={() => {
                      if (item.kind === 'project') {
                        onSelectProject(item.idx);
                        document.getElementById('works')?.scrollIntoView({ behavior: 'smooth' });
                      } else {
                        onOpenLab(item.scenario);
                      }
                    }}
                    className={`glare-sweep group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[22px] border-[4px] border-white text-left shadow-md lg:hidden ${
                      item.kind === 'lab'
                        ? `bg-gradient-to-br ${item.gradient} p-3.5 text-white`
                        : 'bg-[#0d0e0e]'
                    }`}
                  >
                    {item.kind === 'project' ? (
                      <>
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-full w-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-3">
                          <span className="block text-[10px] font-semibold text-white/70">
                            {item.label}
                          </span>
                          <span className="text-xs font-semibold text-white">{item.title}</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold">
                            {item.tag}
                          </span>
                          <ArrowUpRight className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-[11px] text-blue-200">{item.eyebrow}</p>
                          <p className="mt-0.5 text-sm leading-tight font-bold">{item.title}</p>
                        </div>
                      </>
                    )}
                  </button>
                </div>
              ))}
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Floating Continuity Cards (Stack -> Fanned Arc -> 3x2 Slots) */}
        <div className="pointer-events-none absolute inset-0 z-20 hidden lg:block">
          {cards.map((item, idx) => (
            <button
              key={`float-${item.id}`}
              ref={(node) => {
                floatingCardRefs.current[idx] = node;
              }}
              type="button"
              onClick={() => {
                if (!cardsInteractive) return;
                if (item.kind === 'project') {
                  onSelectProject(item.idx);
                  document.getElementById('works')?.scrollIntoView({ behavior: 'smooth' });
                } else {
                  onOpenLab(item.scenario);
                }
              }}
              style={{ pointerEvents: cardsInteractive ? 'auto' : 'none' }}
              className={`glare-sweep group absolute top-0 left-0 flex origin-center flex-col justify-between overflow-hidden rounded-[24px] border-[5px] border-white text-left shadow-[0_20px_58px_rgba(0,0,0,0.2)] transition-shadow duration-300 will-change-transform ${
                cardsInteractive
                  ? 'cursor-pointer hover:z-30 hover:shadow-[0_18px_30px_rgba(22,119,255,0.28)]'
                  : 'cursor-default'
              } ${
                item.kind === 'lab'
                  ? `bg-gradient-to-br ${item.gradient} p-3.5 text-white`
                  : 'bg-[#0d0e0e]'
              }`}
            >
              {item.kind === 'project' ? (
                <>
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-3.5">
                    <span className="block text-[10px] font-semibold tracking-wider text-white/70 uppercase">
                      {item.label}
                    </span>
                    <span className="text-xs font-semibold text-white">{item.title}</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold">
                      {item.tag}
                    </span>
                    <ArrowUpRight className="h-4 w-4 opacity-80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-blue-200">{item.eyebrow}</p>
                    <p className="mt-0.5 text-sm leading-tight font-bold">{item.title}</p>
                    <p className="mt-1.5 text-[10px] leading-snug text-white/75">{item.sub}</p>
                  </div>
                </>
              )}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
