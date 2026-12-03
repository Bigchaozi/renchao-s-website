/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Github, Mail, MessageCircle } from 'lucide-react';
import PointerTrailCanvas from './components/PointerTrailCanvas';
import GlobalChrome from './components/GlobalChrome';
import AeroShardsCanvas from './components/AeroShardsCanvas';
import HeroFlashCard from './components/HeroFlashCard';
import LogoWallSection from './components/LogoWallSection';
import FeaturedReelSection from './components/FeaturedReelSection';
import ContinuityStorySection from './components/ContinuityStorySection';
import CommunityWaveSection from './components/CommunityWaveSection';
import TimelineRulerSection from './components/TimelineRulerSection';
import PrismaticStar from './components/PrismaticStar';
import AgentLabModal from './components/AgentLabModal';
import { withBase } from './data/portfolio';

export default function App() {
  const [activeProjectIdx, setActiveProjectIdx] = useState(0);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [wechatOpen, setWechatOpen] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [labModal, setLabModal] = useState<{ open: boolean; scenario: 'audit' | 'prototype' }>({
    open: false,
    scenario: 'audit',
  });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setEyeOffset({
        x: Math.max(-11, Math.min(11, nx * 11)),
        y: Math.max(-11, Math.min(11, ny * 11)),
      });
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('ellenrenchao31@gmail.com');
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="min-h-screen bg-black text-[#f1f1ed] selection:bg-[#1677ff] selection:text-white">
      <PointerTrailCanvas />
      <GlobalChrome />

      <main>
        {/* 1. HERO SECTION (#000000) */}
        <section id="top" className="portfolio-hero">
          <AeroShardsCanvas />

          <div className="shell portfolio-hero-inner">
            {/* Left Column with Exact Desktop Proportions */}
            <div className="portfolio-hero-copy">
              {/* Cursor-following Googly Eyes (62x68px ovals) */}
              <div className="portfolio-eyes flex items-center gap-2" aria-hidden="true">
                {[0, 1].map((eye) => (
                  <div
                    key={eye}
                    className="relative flex h-[68px] w-[62px] items-center justify-center rounded-full bg-white shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
                  >
                    <div
                      className="relative h-[29px] w-[29px] rounded-full bg-[#090a10] transition-transform duration-100 ease-out"
                      style={{
                        transform: `translate3d(${eyeOffset.x}px, ${eyeOffset.y}px, 0)`,
                      }}
                    >
                      <span className="absolute top-1.5 left-1.5 h-1.5 w-1.5 rounded-full bg-white" />
                    </div>
                  </div>
                ))}
              </div>

              {/* Greeting + 2-Line Display Headline */}
              <div className="portfolio-hero-heading">
                <div className="mb-[clamp(24px,3.2vw,44px)] inline-flex items-center gap-2.5">
                  <span className="font-hand text-[32px] leading-none font-semibold tracking-wide text-white sm:text-[38px]">
                    hello, I&apos;m Renchao
                  </span>
                  <svg
                    viewBox="0 0 28 28"
                    aria-hidden="true"
                    className="h-7 w-7 text-[#ffd666] drop-shadow-[0_0_10px_rgba(255,214,102,0.45)]"
                  >
                    <path
                      fill="currentColor"
                      d="M19.8 18.2A8.8 8.8 0 0 1 9.8 8.2c0-1.4.33-2.72.92-3.9A9.5 9.5 0 1 0 23.7 17.28a8.75 8.75 0 0 1-3.9.92Z"
                    />
                  </svg>
                </div>

                <h1 className="hero-headline-gradient text-[clamp(28px,3.2vw,50px)] leading-[1.1] font-extrabold tracking-tight">
                  <span className="hero-title-line">Turning complex ideas</span>
                  <span className="hero-title-line">into clear experiences.</span>
                </h1>
              </div>

              {/* Brand Gradient Rule */}
              <div aria-hidden="true" className="portfolio-hero-rule" />

              {/* Bottom Descriptor Row */}
              <div className="portfolio-hero-description">
                <strong className="hero-role-gradient min-w-[132px] shrink-0 text-[18px] leading-[1.15] font-medium sm:text-[20px]">
                  AI &amp; UI/UX
                  <br />
                  Design
                </strong>
                <span className="max-w-[460px] text-[15px] leading-[1.45] text-white/35 sm:text-[16px]">
                  10+ years crafting digital products, design systems, and AI agent workflows into
                  clear, working experiences.
                </span>
              </div>
            </div>

            {/* Right Interactive 3D Cosmic Portrait Flash Card */}
            <div className="flex items-center justify-center lg:justify-end">
              <HeroFlashCard />
            </div>
          </div>
        </section>

        {/* 2. CASE LOGO WALL (#080808) */}
        <LogoWallSection />

        {/* 3. FEATURED WORK SHOWCASE (180svh sticky + scale/radius + tab fan-out) */}
        <FeaturedReelSection
          activeProjectIdx={activeProjectIdx}
          onSelectProject={setActiveProjectIdx}
          onJumpToPractice={() => {
            document.getElementById('practice')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* 4A. CONTINUITY STORY SCENE (380svh sticky + 6-card morph + physics pills) */}
        <ContinuityStorySection
          onSelectProject={setActiveProjectIdx}
          onOpenLab={(scenario) => setLabModal({ open: true, scenario })}
        />

        {/* 4B. COMMUNITY / CAPABILITY WAVE SCENE (165svh sticky + sine waves + blur reveal) */}
        <CommunityWaveSection />

        {/* 4C. INTERACTIVE TIMELINE RULER (165svh sticky + Mono/Color + 95-tick ruler) */}
        <TimelineRulerSection />

        {/* 5. CONTACT & FOOTER (#000000) */}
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

          <div className="shell relative z-10 my-auto grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(360px,520px)] lg:gap-[clamp(64px,7vw,128px)]">
            {/* Left Copy & Email CTA */}
            <div>
              <h2 className="leading-[1.02] tracking-tight">
                <span className="block text-[clamp(36px,4vw,64px)] font-light text-[#f1f1ed]">
                  Let&apos;s talk—see
                </span>
                <span className="mt-2 inline-flex flex-wrap items-center gap-3 text-[clamp(50px,6vw,92px)] leading-[0.98] font-extrabold">
                  <span>what</span>
                  <span className="figma-selection-box">sparks</span>
                </span>
              </h2>

              <p className="mt-9 max-w-[680px] text-[clamp(15px,1.35vw,20px)] leading-[1.6] text-[#f4f5f2]/58">
                Have a product, an AI idea, or an opportunity worth exploring?
                <br className="hidden sm:inline" /> Drop me a line and let&apos;s see where it goes.
              </p>

              <div className="mt-[clamp(44px,5vw,72px)]">
                <span className="say-hello-pill">Say hello</span>

                {/* Prominent Email Link + Copy Action */}
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a
                    href="mailto:ellenrenchao31@gmail.com"
                    className="group inline-flex max-w-full items-center gap-2.5 text-[clamp(18px,2.3vw,34px)] leading-[1.1] font-bold text-[#f1f1ed] transition-colors"
                  >
                    <Mail className="h-6 w-6 shrink-0 text-white/85 transition-transform group-hover:-translate-y-0.5 sm:h-8 sm:w-8" />
                    <span className="relative sm:whitespace-nowrap">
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

                <p className="mt-2.5 text-[13px] text-[#f4f5f2]/58">
                  Email me directly or find me on the platforms below
                </p>

                {/* Social Row: WeChat QR Popover + GitHub */}
                <div className="mt-6 flex items-center gap-6">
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
                      <div className="absolute bottom-full left-0 z-30 mb-3 w-56 rounded-[32px] border border-white/15 bg-[#161717]/95 p-4 shadow-2xl backdrop-blur-xl">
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
          <footer className="shell relative z-10 mt-16 flex items-center justify-between pt-6 text-[10px] font-medium tracking-[0.08em] text-[#555753]">
            <span>Bigchaozi © 2026</span>
            <span>Renchao · AI &amp; UI/UX Design</span>
          </footer>
        </section>
      </main>

      <AgentLabModal
        open={labModal.open}
        initialScenario={labModal.scenario}
        onClose={() => setLabModal((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
