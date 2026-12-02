/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUp,
  ArrowUpRight,
  Briefcase,
  Brain,
  Check,
  Copy,
  Download,
  Github,
  Layers,
  Mail,
  MessageCircle,
  Monitor,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import AeroShardsCanvas from './components/AeroShardsCanvas';
import HeroFlashCard from './components/HeroFlashCard';
import PrismaticStar from './components/PrismaticStar';
import AgentLabModal from './components/AgentLabModal';

const withBase = (path: string) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

interface ProjectItem {
  id: number;
  title: string;
  shortTitle: string;
  description: string;
  image: string;
  tags: [string, string];
  downloadUrl: string;
  tiltDeg: number;
}

const PROJECTS: ProjectItem[] = [
  {
    id: 1,
    title: 'Website 案例合集',
    shortTitle: 'Website',
    description:
      '高端奢品寐 MINE 品牌官网，结合 Figma 与 Gemini 定调性并快速适配 H5；涵盖茶园管理系统门户页及德必智慧园区管理系统。',
    image: withBase('cover1-1.png'),
    tags: ['Responsive Design', 'Figma & Gemini'],
    downloadUrl: withBase('web-portfolio.zip'),
    tiltDeg: -7,
  },
  {
    id: 2,
    title: '大数据可视化合集',
    shortTitle: 'Data Viz',
    description:
      '覆盖高速公路设备、电力、隧道与智慧运维数字化大屏；利用 GPT 生成 ASCII 低保真布局参考并结合 AIGC 探索视觉风格。',
    image: withBase('cover2.png'),
    tags: ['Big Data Visual', 'GPT & AIGC'],
    downloadUrl: withBase('data-viz.zip'),
    tiltDeg: 5,
  },
  {
    id: 3,
    title: 'APP / 小程序案例合集',
    shortTitle: 'Mobile App',
    description:
      '农业电商平台惠农网（B to C）移动端 APP、桂林出行网与 MaaS 智慧出行移动端核心体验与产品架构设计。',
    image: withBase('cover3.png'),
    tags: ['App Design', 'Multi-platform'],
    downloadUrl: withBase('app-portfolio.zip'),
    tiltDeg: -5,
  },
  {
    id: 4,
    title: '苏宁易购客户端 4.0 视觉规范',
    shortTitle: 'System 4.0',
    description:
      '参与定制苏宁易购客户端 4.0 视觉基础规范并建立标准化组件库与设计模板，设计交付效率提升 30% 以上。',
    image: withBase('cover4.png'),
    tags: ['Design System', 'Component Lib'],
    downloadUrl: withBase('design-system.zip'),
    tiltDeg: 6,
  },
];

const MARQUEE_ROW_1 = [
  '苏宁易购 4.0',
  '寐 MINE 品牌官网',
  '惠农网 APP',
  '桂林出行网',
  'MaaS 智慧出行',
  '德必智慧园区',
];

const MARQUEE_ROW_2 = [
  '智慧高速数字化',
  '电力运维可视化',
  '茶园管理系统',
  '智联合创',
  'Design System 4.0',
  'AI Agent Workflow',
];

const CAPABILITY_PILLS = [
  { label: 'Product Strategy', accent: false },
  { label: 'Experience Design', accent: false },
  { label: 'Multi-platform', accent: false },
  { label: 'Design Systems', accent: false },
  { label: 'AI Agent Workflow', accent: true },
  { label: 'Prototyping', accent: false },
];

const WAVE_TOP_CARDS = [
  { label: '10+ 年体验设计', sub: '从 0 到 1 产品孵化', icon: Briefcase, offset: 'translate-y-2' },
  { label: '全端设计规范', sub: 'Web · iOS · Android · 大屏', icon: Monitor, offset: '-translate-y-3' },
  { label: '复杂业务拆解', sub: '零售 · 出行 · 智慧运维', icon: TrendingUp, offset: 'translate-y-4' },
  { label: 'AI 原生工作流', sub: 'LLM · ASCII 原型 · Vibe Coding', icon: Sparkles, offset: '-translate-y-2' },
];

const WAVE_BOTTOM_CARDS = [
  { label: '系统化思维', sub: 'Component & Token', icon: Layers, offset: '-translate-y-2' },
  { label: '产品全局视角', sub: '体验逻辑与商业转化', icon: Brain, offset: 'translate-y-3' },
  { label: 'Human-in-the-Loop', sub: '可控智能体交互设计', icon: Sparkles, offset: '-translate-y-4' },
  { label: 'Design Engineer', sub: '设计直出可运行代码', icon: Monitor, offset: 'translate-y-2' },
];

function FourPointStar({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
    </svg>
  );
}

export default function App() {
  const [activeProjectIdx, setActiveProjectIdx] = useState(0);
  const [isHeaderOnLight, setIsHeaderOnLight] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [wechatOpen, setWechatOpen] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [labModal, setLabModal] = useState<{ open: boolean; scenario: 'audit' | 'prototype' }>({
    open: false,
    scenario: 'audit',
  });

  const practiceConstraintRef = useRef<HTMLDivElement>(null);
  const activeProject = PROJECTS[activeProjectIdx];

  // Track cursor for Hero googly eyes
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setEyeOffset({
        x: Math.max(-10, Math.min(10, nx * 10)),
        y: Math.max(-10, Math.min(10, ny * 10)),
      });
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Track scroll progress, back-to-top state, and light-section header theme inversion
  useEffect(() => {
    const updateScrollState = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setScrollProgress(progress);
      setIsScrolled(scrollTop > 220);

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

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('ellenrenchao31@gmail.com');
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard permission unavailable
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const ringCircumference = 2 * Math.PI * 24;

  return (
    <div className="min-h-screen bg-black text-[#f1f1ed] selection:bg-[#1677ff] selection:text-white">
      {/* Fixed Header (adapts color between dark and light editorial sections) */}
      <header
        className={`fixed inset-x-0 top-0 z-[900] h-[88px] transition-colors duration-200 ${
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

          <nav aria-label="Primary Navigation" className="flex items-center gap-6 sm:gap-9">
            <a
              href="#works"
              className="group inline-flex items-baseline gap-1 text-sm font-medium italic transition-opacity hover:opacity-75"
            >
              <span className="text-xs not-italic opacity-55">「</span>
              <span>Work</span>
            </a>
            <a
              href="#practice"
              className="group inline-flex items-baseline gap-1 text-sm font-medium italic transition-opacity hover:opacity-75"
            >
              <span className="text-xs not-italic opacity-55">「</span>
              <span>Practice</span>
            </a>
            <a
              href="#contact"
              className="group inline-flex items-baseline gap-1 text-sm font-medium italic transition-opacity hover:opacity-75"
            >
              <span className="text-xs not-italic opacity-55">「</span>
              <span>Contact</span>
            </a>
          </nav>
        </div>
      </header>

      {/* Right-Edge Vertical Scroll Progress Rail (Desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-1/2 right-4 z-[850] hidden -translate-y-1/2 md:block"
      >
        <div
          className={`relative h-36 w-[5px] overflow-hidden rounded-full transition-colors ${
            isHeaderOnLight ? 'bg-black/15' : 'bg-white/20'
          }`}
        >
          <div
            className={`w-full rounded-full transition-all duration-150 ${
              isHeaderOnLight ? 'bg-black' : 'bg-white'
            }`}
            style={{
              height: '28px',
              transform: `translateY(${scrollProgress * (144 - 28)}px)`,
            }}
          />
        </div>
      </div>

      {/* Bottom-Right Expanding Back-to-Top Progress Ring */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="回到顶部"
        className={`fixed right-6 bottom-6 z-[860] flex items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 ${
          isScrolled
            ? 'h-14 w-14 scale-100 border-white/25 bg-black/55 text-white shadow-xl hover:scale-105'
            : 'h-7 w-7 scale-90 border-white/40 bg-transparent text-transparent hover:border-white/75'
        } ${isHeaderOnLight && isScrolled ? '!border-black/15 !bg-white/85 !text-black shadow-lg' : ''}`}
      >
        {isScrolled && (
          <>
            <svg viewBox="0 0 56 56" className="absolute inset-0 h-full w-full -rotate-90">
              <circle
                cx="28"
                cy="28"
                r="24"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.14"
                strokeWidth="2.5"
              />
              <circle
                cx="28"
                cy="28"
                r="24"
                fill="none"
                stroke="#1677ff"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringCircumference * (1 - scrollProgress)}
              />
            </svg>
            <ArrowUp className="relative h-4 w-4" />
          </>
        )}
      </button>

      <main>
        {/* 1. HERO SECTION (#000000) */}
        <section
          id="top"
          className="relative flex min-h-[100svh] items-center overflow-hidden bg-black pt-24 pb-12"
        >
          <AeroShardsCanvas />

          <div className="shell relative z-10 grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1.12fr)_minmax(340px,0.88fr)] lg:gap-12">
            {/* Left Copy Column */}
            <div className="flex flex-col justify-between">
              <div>
                {/* Cursor-following Googly Eyes */}
                <div className="mb-7 flex items-center gap-2" aria-hidden="true">
                  {[0, 1].map((eye) => (
                    <div
                      key={eye}
                      className="relative flex h-[62px] w-[56px] items-center justify-center rounded-full bg-white shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
                    >
                      <div
                        className="relative h-[27px] w-[27px] rounded-full bg-[#090a10] transition-transform duration-100 ease-out"
                        style={{
                          transform: `translate3d(${eyeOffset.x}px, ${eyeOffset.y}px, 0)`,
                        }}
                      >
                        <span className="absolute top-1.5 left-1.5 h-1.5 w-1.5 rounded-full bg-white" />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Handwritten Greeting + Crescent Moon */}
                <div className="mb-7 inline-flex items-center gap-2.5 sm:mb-9">
                  <span className="font-hand text-[32px] leading-none font-semibold tracking-wide text-white sm:text-[38px]">
                    hello, I&apos;m Renchao
                  </span>
                  <svg
                    viewBox="0 0 28 28"
                    aria-hidden="true"
                    className="h-6 w-6 text-[#ffd666] drop-shadow-[0_0_10px_rgba(255,214,102,0.45)]"
                  >
                    <path
                      fill="currentColor"
                      d="M19.8 18.2A8.8 8.8 0 0 1 9.8 8.2c0-1.4.33-2.72.92-3.9A9.5 9.5 0 1 0 23.7 17.28a8.75 8.75 0 0 1-3.9.92Z"
                    />
                  </svg>
                </div>

                {/* Display Headline */}
                <h1 className="hero-headline-gradient text-[clamp(34px,4.1vw,52px)] leading-[1.09] font-extrabold tracking-tight">
                  Turning complex ideas
                  <br />
                  into clear experiences.
                </h1>

                {/* Brand Gradient Rule */}
                <div
                  aria-hidden="true"
                  className="mt-7 h-1 w-48 rounded-full sm:mt-9 sm:w-56"
                  style={{ background: 'var(--brand-gradient)' }}
                />
              </div>

              {/* Bottom Descriptor Row */}
              <div className="mt-12 flex flex-col gap-4 sm:mt-16 sm:flex-row sm:items-start sm:gap-10">
                <strong className="hero-role-gradient shrink-0 text-lg leading-snug font-medium">
                  AI &amp; UI/UX
                  <br />
                  Design
                </strong>
                <p className="max-w-[440px] text-sm leading-relaxed text-white/45 sm:text-[15px]">
                  10+ years crafting digital products, design systems, and AI agent workflows into
                  clear, working experiences.
                </p>
              </div>
            </div>

            {/* Right Interactive 3D Cosmic Flash Card */}
            <div className="flex justify-center lg:justify-end">
              <HeroFlashCard />
            </div>
          </div>
        </section>

        {/* 2. CASE LOGO WALL (#080808) */}
        <section className="overflow-hidden bg-[#080808] py-24 sm:py-28">
          <div className="shell mb-14 sm:mb-16">
            <h2 className="text-[clamp(30px,3.2vw,48px)] leading-tight font-semibold tracking-tight text-[#f1f1ed]">
              Products I&apos;ve Shaped
            </h2>
          </div>

          <div className="marquee-wrap space-y-6">
            {/* Track 1: Leftward */}
            <div className="overflow-hidden">
              <div className="marquee-track-left gap-12 sm:gap-16">
                {[...MARQUEE_ROW_1, ...MARQUEE_ROW_1].map((item, idx) => (
                  <div
                    key={`r1-${idx}`}
                    className="flex h-12 shrink-0 items-center gap-3 px-2 text-sm font-medium text-[#92958f] transition-colors hover:text-white sm:text-[15px]"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-[11px] font-bold text-white/75">
                      {item.slice(0, 1)}
                    </span>
                    <span className="whitespace-nowrap">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Track 2: Rightward */}
            <div className="overflow-hidden">
              <div className="marquee-track-right gap-12 sm:gap-16">
                {[...MARQUEE_ROW_2, ...MARQUEE_ROW_2].map((item, idx) => (
                  <div
                    key={`r2-${idx}`}
                    className="flex h-12 shrink-0 items-center gap-3 px-2 text-sm font-medium text-[#92958f] transition-colors hover:text-white sm:text-[15px]"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[10px] font-bold text-white/75">
                      ✦
                    </span>
                    <span className="whitespace-nowrap">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3. FEATURED WORK SHOWCASE (#080808) */}
        <section id="works" className="bg-[#080808] pt-6 pb-32 sm:pb-36">
          <div className="shell">
            <div className="relative mx-auto max-w-[1120px]">
              {/* Main 16:9 Showcase Stage */}
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[24px] bg-[#111] shadow-[0_36px_70px_rgba(0,0,0,0.65)] sm:aspect-[16/9] sm:rounded-[30px]">
                <img
                  src={activeProject.image}
                  alt={activeProject.title}
                  className="h-full w-full object-cover transition-all duration-500"
                  referrerPolicy="no-referrer"
                />

                {/* Top Subtle Header inside Showcase */}
                <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/70 via-black/25 to-transparent p-5 sm:p-8">
                  <span className="text-xs font-semibold tracking-wider text-white/85 sm:text-sm">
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

                {/* Bottom Legibility Scrim + Case Info & Download */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/75 to-transparent px-5 pt-16 pb-12 sm:px-9 sm:pb-14">
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                    <div className="max-w-2xl">
                      <p className="mb-1.5 text-xs font-semibold tracking-widest text-[#1677ff] uppercase">
                        0{activeProject.id} / Selected Work
                      </p>
                      <h3 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                        {activeProject.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/75 sm:text-sm">
                        {activeProject.description}
                      </p>
                    </div>
                    <a
                      href={activeProject.downloadUrl}
                      download
                      className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-white/25 bg-white px-4 py-2 text-xs font-semibold text-black transition hover:bg-[#1677ff] hover:border-[#1677ff] hover:text-white md:self-auto"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>下载作品集 .zip</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Overlapping Fanned Bottom Thumbnail Switcher */}
              <div className="relative z-20 -mt-9 flex flex-wrap items-center justify-center gap-3 sm:-mt-11 sm:gap-4">
                {PROJECTS.map((proj, idx) => {
                  const isActive = idx === activeProjectIdx;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => setActiveProjectIdx(idx)}
                      aria-label={`切换到 ${proj.title}`}
                      style={{
                        transform: isActive
                          ? 'translateY(-10px) rotate(0deg) scale(1.06)'
                          : `rotate(${proj.tiltDeg}deg)`,
                      }}
                      className={`glare-sweep relative h-16 w-16 overflow-hidden rounded-[18px] border-[3.5px] border-white bg-[#151616] shadow-[0_10px_24px_rgba(0,0,0,0.45)] transition-all duration-300 hover:-translate-y-3 hover:rotate-0 sm:h-20 sm:w-20 sm:rounded-[20px] sm:border-4 ${
                        isActive ? 'ring-2 ring-[#1677ff] ring-offset-2 ring-offset-[#080808]' : ''
                      }`}
                    >
                      <img
                        src={proj.image}
                        alt={proj.shortTitle}
                        className="h-full w-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </button>
                  );
                })}

                {/* 5th Square CTA Card: AI Lab */}
                <button
                  type="button"
                  onClick={() => scrollToSection('practice')}
                  className="group flex h-16 w-16 flex-col justify-between rounded-[18px] border-[3.5px] border-white bg-[#080808] p-2 text-left text-white shadow-[0_10px_24px_rgba(0,0,0,0.45)] transition-all duration-300 hover:-translate-y-2 hover:bg-white hover:text-[#080808] sm:h-20 sm:w-20 sm:rounded-[20px] sm:border-4 sm:p-2.5"
                >
                  <ArrowUpRight className="ml-auto h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  <span className="text-[11px] leading-tight font-semibold">AI Lab</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 4. LIGHT EDITORIAL STAGE (#ededeb outer + #f5f5f2 paper stage) */}
        <section
          data-light-section="true"
          className="bg-[#ededeb] px-3 py-8 text-[#111211] sm:px-6 sm:py-10"
        >
          <div className="mx-auto max-w-[1360px] space-y-24 rounded-[28px] bg-[#f5f5f2] px-5 py-20 shadow-[0_26px_70px_rgba(0,0,0,0.09)] sm:space-y-32 sm:rounded-[36px] sm:px-10 sm:py-28 lg:px-16">
            {/* Part A: Centered Statement + Speech Pills + Fanned Deck */}
            <div className="relative mx-auto max-w-4xl py-8 text-center">
              {/* Tilted Speech Bubbles */}
              <div className="mb-8 flex items-center justify-center gap-8 sm:gap-20">
                <span className="inline-block -rotate-4 rounded-full bg-[#151615] px-4 py-1.5 text-xs font-medium text-white shadow-md sm:text-sm">
                  @Bigchaozi
                </span>
                <span className="inline-block rotate-5 rounded-full bg-[#1677ff] px-4 py-1.5 text-xs font-medium text-white shadow-md sm:text-sm">
                  AI × UX
                </span>
              </div>

              <h2 className="text-[clamp(28px,4.2vw,54px)] leading-[1.14] font-medium tracking-tight text-[#111211]">
                Some ideas begin with a business problem.
                <br />
                Some begin with <span className="text-[#1677ff]">curiosity.</span>
                <br />
                <span className="text-[#b8b9b5]">I design, build, and explore both.</span>
              </h2>

              {/* Fanned Mini Deck */}
              <div className="mt-14 flex items-center justify-center -space-x-4 sm:-space-x-5">
                {PROJECTS.map((proj, idx) => (
                  <button
                    key={`fan-${proj.id}`}
                    type="button"
                    onClick={() => {
                      setActiveProjectIdx(idx);
                      scrollToSection('works');
                    }}
                    style={{ transform: `rotate(${proj.tiltDeg * 1.1}deg)` }}
                    className="glare-sweep relative h-32 w-24 overflow-hidden rounded-[18px] border-4 border-white bg-white shadow-[0_18px_40px_rgba(0,0,0,0.18)] transition-all duration-300 hover:z-20 hover:-translate-y-3 hover:rotate-0 sm:h-44 sm:w-32 sm:rounded-[22px] sm:border-[5px]"
                  >
                    <img
                      src={proj.image}
                      alt={proj.shortTitle}
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Part B: Practice 2-Column Split + Draggable Pills + Dark 3x2 Gallery */}
            <div
              id="practice"
              className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16"
            >
              {/* Left Copy & Draggable Capability Pills */}
              <div>
                <div className="mb-6 flex h-9 w-9 items-center justify-center rounded-full border border-[#d9dad6] text-[#111211]">
                  <FourPointStar className="h-4 w-4" />
                </div>

                <h2 className="text-[clamp(32px,3.8vw,54px)] leading-[1.04] font-medium tracking-tight text-[#111211]">
                  My practice lives between products, systems and AI.
                </h2>

                <p className="mt-6 max-w-xl text-[15px] leading-[1.7] text-[#6f716e]">
                  深耕 UI/UX 与多端产品体验设计十余年，我将设计系统、复杂业务拆解与 AI 智能体工作流融合，既能把控商业级交付规范，也能通过 Vibe Coding 将灵感直出为可交互原型。
                </p>

                {/* Physics-feel Draggable Capability Pills */}
                <div
                  ref={practiceConstraintRef}
                  className="mt-8 flex flex-wrap gap-3 rounded-3xl border border-dashed border-[#d9dad6] bg-white/40 p-4"
                >
                  {CAPABILITY_PILLS.map((pill) => (
                    <motion.div
                      key={pill.label}
                      drag
                      dragConstraints={practiceConstraintRef}
                      dragElastic={0.35}
                      dragSnapToOrigin
                      whileHover={{ scale: 1.04 }}
                      whileDrag={{ scale: 1.08, cursor: 'grabbing' }}
                      className={`inline-flex h-12 cursor-grab items-center rounded-full border px-5 text-sm font-medium shadow-xs select-none ${
                        pill.accent
                          ? 'border-[#1677ff]/30 bg-[#1677ff] text-white'
                          : 'border-[#e5e5e2] bg-white text-[#111211]'
                      }`}
                    >
                      {pill.label}
                    </motion.div>
                  ))}
                  <p className="mt-1 w-full text-[11px] text-[#8c8e8a]">
                    提示：以上能力标签可拖拽把玩，点击右侧 AI Lab 卡片可体验智能体交互原型。
                  </p>
                </div>
              </div>

              {/* Right Dark #171817 Panel with 3x2 Gallery Grid */}
              <div className="mx-auto w-full max-w-[540px] rounded-[28px] bg-[#171817] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.2)] sm:p-5">
                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4">
                  {PROJECTS.map((proj, idx) => (
                    <button
                      key={`grid-${proj.id}`}
                      type="button"
                      onClick={() => {
                        setActiveProjectIdx(idx);
                        scrollToSection('works');
                      }}
                      className="glare-sweep group relative aspect-[3/4] overflow-hidden rounded-[20px] border-4 border-white bg-[#0d0e0e] text-left shadow-md transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.02] hover:shadow-[0_15px_24px_rgba(22,119,255,0.28)]"
                    >
                      <img
                        src={proj.image}
                        alt={proj.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-3">
                        <span className="block text-[10px] font-semibold tracking-wider text-white/70 uppercase">
                          0{proj.id}
                        </span>
                        <span className="line-clamp-1 text-xs font-semibold text-white">
                          {proj.shortTitle}
                        </span>
                      </div>
                    </button>
                  ))}

                  {/* AI Lab Card 1: Agent Human-in-the-Loop */}
                  <button
                    type="button"
                    onClick={() => setLabModal({ open: true, scenario: 'audit' })}
                    className="glare-sweep group relative flex aspect-[3/4] flex-col justify-between overflow-hidden rounded-[20px] border-4 border-white bg-gradient-to-br from-[#0f172a] via-[#10265c] to-[#1677ff] p-3.5 text-left text-white shadow-md transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.02] hover:shadow-[0_15px_24px_rgba(22,119,255,0.38)]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold">
                        AI Lab 01
                      </span>
                      <ArrowUpRight className="h-4 w-4 opacity-80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-blue-200">Interactive</p>
                      <p className="mt-0.5 text-sm leading-tight font-bold">规范巡检 Agent</p>
                      <p className="mt-1.5 text-[10px] leading-snug text-white/75">
                        点击体验人机审批流 →
                      </p>
                    </div>
                  </button>

                  {/* AI Lab Card 2: Prototype Agent */}
                  <button
                    type="button"
                    onClick={() => setLabModal({ open: true, scenario: 'prototype' })}
                    className="glare-sweep group relative flex aspect-[3/4] flex-col justify-between overflow-hidden rounded-[20px] border-4 border-white bg-gradient-to-br from-[#18181b] via-[#1f2430] to-[#0f172a] p-3.5 text-left text-white shadow-md transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.02] hover:shadow-[0_15px_24px_rgba(22,119,255,0.32)]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-[#1677ff]/35 px-2 py-0.5 text-[10px] font-semibold text-blue-200">
                        AI Lab 02
                      </span>
                      <ArrowUpRight className="h-4 w-4 opacity-80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-zinc-400">Vibe Coding</p>
                      <p className="mt-0.5 text-sm leading-tight font-bold">原型构建 Agent</p>
                      <p className="mt-1.5 text-[10px] leading-snug text-white/75">
                        点击查看结构化输出 →
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. BEYOND DESIGN / CAPABILITY WAVE SECTION (#f5f5f2 -> #ffffff) */}
        <section
          data-light-section="true"
          className="overflow-hidden bg-gradient-to-b from-[#f5f5f2] to-white py-24 text-[#111211] sm:py-32"
        >
          <div className="shell">
            {/* Top Wave Row */}
            <div className="mb-16 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {WAVE_TOP_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.label}
                    className={`rounded-[22px] border-4 border-white bg-[#f5f5f2] p-5 shadow-[0_16px_40px_rgba(0,0,0,0.08)] transition-transform duration-300 hover:-translate-y-1 ${card.offset}`}
                  >
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#1677ff] shadow-xs">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="text-sm font-bold text-[#111211]">{card.label}</h3>
                    <p className="mt-1 text-xs text-[#6f716e]">{card.sub}</p>
                  </div>
                );
              })}
            </div>

            {/* Centered Editorial Statement */}
            <div className="mx-auto my-12 max-w-3xl text-center sm:my-16">
              <div className="mx-auto mb-7 flex h-9 w-9 items-center justify-center rounded-full border border-[#d9dad6] text-[#111211]">
                <FourPointStar className="h-4 w-4" />
              </div>
              <h2 className="text-[clamp(34px,5vw,68px)] leading-[1.03] font-medium tracking-tight text-[#111211]">
                Everything outside design
                <br />
                shapes how I <span className="text-[#1677ff]">design.</span>
              </h2>
              <p className="mt-6 text-sm text-[#8c8e8a] sm:text-base">
                10+ years across retail, mobility, data visualization, and AI-native workflows.
              </p>
            </div>

            {/* Bottom Wave Row */}
            <div className="mt-16 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {WAVE_BOTTOM_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.label}
                    className={`rounded-[22px] border-4 border-white bg-[#f5f5f2] p-5 shadow-[0_16px_40px_rgba(0,0,0,0.08)] transition-transform duration-300 hover:-translate-y-1 ${card.offset}`}
                  >
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#111211] shadow-xs">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="text-sm font-bold text-[#111211]">{card.label}</h3>
                    <p className="mt-1 text-xs text-[#6f716e]">{card.sub}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 6. CONTACT & FOOTER (#000000) */}
        <section
          id="contact"
          className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden border-t border-white/10 bg-black pt-28 pb-10 text-[#f1f1ed]"
        >
          {/* Subtle vertical falling meteor streaks */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <span className="footer-meteor left-[14%]" style={{ animationDelay: '0s' }} />
            <span className="footer-meteor left-[46%]" style={{ animationDelay: '2.2s' }} />
            <span className="footer-meteor left-[78%]" style={{ animationDelay: '4.1s' }} />
          </div>

          <div className="shell relative z-10 my-auto grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(320px,460px)] lg:gap-16">
            {/* Left Copy & Email CTA */}
            <div>
              <h2 className="leading-[1.02] tracking-tight">
                <span className="block text-[clamp(36px,4vw,60px)] font-light text-[#f1f1ed]">
                  Let&apos;s talk—see
                </span>
                <span className="mt-2 inline-flex flex-wrap items-center gap-3 text-[clamp(48px,5.8vw,86px)] font-extrabold">
                  <span>what</span>
                  <span className="figma-selection-box">sparks</span>
                </span>
              </h2>

              <p className="mt-8 max-w-xl text-[15px] leading-relaxed text-[#f4f5f2]/60 sm:text-lg">
                Have a product, an AI idea, or an opportunity worth exploring?
                <br className="hidden sm:inline" /> Drop me a line and let&apos;s see where it goes.
              </p>

              <div className="mt-12">
                <span className="say-hello-pill">Say hello</span>

                {/* Prominent Email Link + Copy Action */}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href="mailto:ellenrenchao31@gmail.com"
                    className="group inline-flex max-w-full items-center gap-2.5 text-[clamp(20px,2.7vw,36px)] leading-tight font-bold text-[#f1f1ed] transition-colors"
                  >
                    <Mail className="h-6 w-6 shrink-0 text-white/85 transition-transform group-hover:-translate-y-0.5 sm:h-8 sm:w-8" />
                    <span className="relative break-all">
                      ellenrenchao31@gmail.com
                      <span className="absolute right-0 -bottom-1 left-0 h-[2px] origin-left scale-x-0 bg-[#1677ff] transition-transform duration-300 group-hover:scale-x-100" />
                    </span>
                    <ArrowUpRight className="h-6 w-6 shrink-0 text-white/60 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-white" />
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="复制邮箱地址"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/75 transition hover:border-white/35 hover:bg-white/10 hover:text-white"
                  >
                    {emailCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="mt-3 text-xs text-[#f4f5f2]/55 sm:text-[13px]">
                  Email me directly or find me on the platforms below
                </p>

                {/* Social Row: WeChat QR Popover + GitHub */}
                <div className="mt-6 flex items-center gap-5">
                  <div
                    className="relative"
                    onMouseEnter={() => setWechatOpen(true)}
                    onMouseLeave={() => setWechatOpen(false)}
                  >
                    <button
                      type="button"
                      onClick={() => setWechatOpen((prev) => !prev)}
                      aria-label="查看微信二维码"
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white transition hover:border-white/40 hover:bg-white/10"
                    >
                      <MessageCircle className="h-5 w-5" />
                    </button>

                    {wechatOpen && (
                      <div className="absolute bottom-full left-0 z-30 mb-3 w-56 rounded-3xl border border-white/15 bg-[#161717]/95 p-4 shadow-2xl backdrop-blur-xl">
                        <div className="overflow-hidden rounded-2xl bg-white p-2">
                          <img
                            src={withBase('coverQRcode.png')}
                            alt="WeChat QR Code"
                            className="aspect-square w-full object-contain"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <p className="mt-2.5 text-center text-xs font-semibold tracking-wider text-white/80">
                          扫码添加微信
                        </p>
                      </div>
                    )}
                  </div>

                  <a
                    href="https://github.com/Bigchaozi"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="GitHub 主页"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white transition hover:border-white/40 hover:bg-white/10"
                  >
                    <Github className="h-5 w-5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right Prismatic 8-point Diffraction Star */}
            <div className="flex justify-center lg:justify-end">
              <PrismaticStar />
            </div>
          </div>

          {/* Bottom Copyright Bar */}
          <footer className="shell relative z-10 mt-16 flex items-center justify-between border-t border-white/10 pt-6 text-[11px] font-medium tracking-[0.08em] text-[#555753]">
            <span>Bigchaozi © 2026</span>
            <span>Renchao · AI &amp; UI/UX Design</span>
          </footer>
        </section>
      </main>

      {/* Interactive AI Agent Lab Modal */}
      <AgentLabModal
        open={labModal.open}
        initialScenario={labModal.scenario}
        onClose={() => setLabModal((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
