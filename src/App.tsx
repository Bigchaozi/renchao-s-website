/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Sparkles, Layers, Code, Mail, Download, Github, Dribbble, Briefcase, Monitor, TrendingUp, Brain, Phone, MessageCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import CursorGlow from './components/CursorGlow';

gsap.registerPlugin(ScrollTrigger);

const withBase = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

const PROJECTS = [
  {
    id: 1,
    title: "Website案例合集",
    description: "高端奢品寐MINE品牌官网，结合Figma与Gemini大模型结合，定页面设计调性，基于现有Web端快速适配输出H5设计。某茶园管理系统门户页。德必旗下智慧园区管理系统。",
    image: withBase("cover1-1.png"),
    tags: ["Responsive Design", "Figma&Gemini"],
    color: "emerald",
    downloadUrl: withBase("web-portfolio.zip")
  },
  {
    id: 2,
    title: "大数据可视化合集",
    description: "行业数字化解决方案设计包含高速公路设备、电力、隧道、数字化智慧运维管理系统等... 利用GPT、形成ascii码生成低保真原型布局参考，既梦做风格脑爆。",
    image: withBase("cover2.png"),
    tags: ["Big Data Visual", "GPT"],
    color: "purple",
    downloadUrl: withBase("data-viz.zip")
  },
  {
    id: 3,
    title: "APP/小程序案例合集",
    description: "农业电商平台惠农网（B to C）移动端APP设计，桂林出行网（to C）移动端APP设计，MaaS智慧出行（to C）移动端APP设计。",
    image: withBase("cover3.png"),
    tags: ["App design", "Sketch"],
    color: "indigo",
    downloadUrl: withBase("app-portfolio.zip")
  },
  {
    id: 4,
    title: "苏宁易购客户端 4.0 视觉规范",
    description: "参与定制苏宁易购客户端4.0视觉基础规范说明的编写，建立标准化组件库与设计模板，减少重复造轮子，设计效率提升 30% 以上，成为苏宁零售生态视觉体系的重要基础。",
    image: withBase("cover4.png"),
    tags: ["Design system", "Sketch"],
    color: "cyan",
    downloadUrl: withBase("design-system.zip")
  }
];

function ProjectCard({ title, description, image, tags, color, downloadUrl }: typeof PROJECTS[0]) {
  const colorMap: Record<string, string> = {
    emerald: "group-hover:text-emerald-400 bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    purple: "group-hover:text-purple-400 bg-purple-500/20 text-purple-400 border-purple-500/30",
    indigo: "group-hover:text-indigo-400 bg-indigo-500/20 text-indigo-400 border-indigo-500/30",
    cyan: "group-hover:text-cyan-400 bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  };

  const hoverColor = colorMap[color].split(' ')[0];
  const tagStyle = colorMap[color].split(' ').slice(1).join(' ');

  return (
    <motion.div 
      whileHover={{ y: -10 }}
      className="group cursor-pointer relative hover:z-20 transition-all"
    >
      <div className="aspect-[16/10] rounded-3xl liquid-glass overflow-hidden mb-8 relative group-hover:neon-glow transition-all duration-500">
        <img 
          src={image} 
          alt={title} 
          className="w-full h-full object-cover transition-transform duration-1000"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
        <div className="absolute top-6 right-6">
          <motion.a 
            href={downloadUrl} 
            download 
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={(e) => downloadUrl === "#" && e.preventDefault()}
            className="group/dl relative w-12 h-12 rounded-full bg-black/30 backdrop-blur-xl border border-white/10 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0 hover:bg-white hover:text-emerald-500 hover:border-white shadow-[0_0_20px_rgba(255,255,255,0.15)]"
          >
            <Download className="w-5 h-5 transition-transform duration-300 group-hover/dl:translate-y-0.5" />
          </motion.a>
        </div>
      </div>
      <div className="flex items-center gap-3 mb-4">
        <span className={`text-xs font-bold tracking-widest uppercase px-3 py-1 rounded-md ${tagStyle}`}>
          {tags[0]}
        </span>
        <span className="text-xs font-bold tracking-widest uppercase px-3 py-1 rounded-md bg-white/5 text-zinc-400 border border-white/10">
          {tags[1]}
        </span>
      </div>
      <h3 className={`text-3xl font-display font-bold mb-3 ${hoverColor} transition-colors`}>
        {title}
      </h3>
      <p className="text-zinc-400 text-base leading-relaxed">
        {description}
      </p>
    </motion.div>
  );
}

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero Text Reveal
      gsap.from('.hero-title span', {
        y: 100,
        opacity: 0,
        duration: 1.2,
        ease: 'power4.out',
        stagger: 0.1
      });

      // Scroll Triggered Reveals
      const sections = ['#work', '#workflow', '#about-me', '#contact'];
      sections.forEach(section => {
        gsap.from(`${section} .section-header`, {
          scrollTrigger: {
            trigger: section,
            start: 'top 85%',
            toggleActions: 'play none none none'
          },
          y: 30,
          opacity: 0,
          duration: 1,
          ease: 'power3.out'
        });
      });

      // Project Cards Stagger
      gsap.from('.project-card', {
        scrollTrigger: {
          trigger: '#work',
          start: 'top 70%',
          toggleActions: 'play none none none'
        },
        y: 60,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: 'power3.out'
      });

      // Workflow Cards Stagger - Explicit fromTo for reliability
      gsap.fromTo('.workflow-card', 
        { opacity: 0, y: 40 },
        {
          scrollTrigger: {
            trigger: '#workflow',
            start: 'top 75%',
            toggleActions: 'play none none none'
          },
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.2,
          ease: 'power2.out',
          clearProps: 'all' // Ensures no leftover styles after animation
        }
      );

      // Parallax Grid
      gsap.to('.web3-grid', {
        scrollTrigger: {
          trigger: 'body',
          start: 'top top',
          end: 'bottom bottom',
          scrub: true
        },
        y: -100,
        ease: 'none'
      });

      // Force refresh after a small delay to catch layout shifts
      setTimeout(() => {
        ScrollTrigger.refresh();
      }, 500);
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="min-h-screen text-zinc-50 font-sans selection:bg-emerald-500/30 selection:text-white">
      {/* Background Cursor Glow */}
      <CursorGlow color="#1DCD91" opacity={0.3} size={600} />

      {/* Background Grid */}
      <div className="fixed inset-0 web3-grid pointer-events-none opacity-40" />
      
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/10 bg-black/40 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="font-display font-bold text-xl tracking-tight flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 via-teal-500 to-emerald-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-gradient-web3">DESIGN.AI</span>
          </span>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
            <a href="#work" className="hover:text-emerald-400 transition-colors">作品</a>
            <a href="#workflow" className="hover:text-emerald-400 transition-colors">AI 工作流</a>
            <a href="#about-me" className="hover:text-emerald-400 transition-colors">关于我</a>
            <motion.a 
              href="#contact" 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="group relative px-4 py-2 rounded-full liquid-glass text-emerald-400 overflow-hidden transition-all"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              <span className="relative z-10 group-hover:text-white transition-colors">联系我</span>
            </motion.a>
          </div>
        </div>
      </nav>

      <main className="relative">
        {/* Hero Section */}
        <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 px-6 overflow-hidden">
          <div className="max-w-7xl mx-auto relative z-10">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-card text-sm text-emerald-300 mb-8"
            >
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>资深 UI/UX 设计师 & AIGC 探索者</span>
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="hero-title text-6xl md:text-8xl lg:text-9xl font-display font-bold tracking-tighter leading-[1.0] mb-8"
            >
              <span className="inline-block">Designing</span> <br className="hidden md:block" />
              <span className="inline-block">the</span>{' '}
              <span className="text-gradient-web3 inline-block">
                AI-Native Future.
              </span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg md:text-2xl text-zinc-400 max-w-3xl mb-12 leading-relaxed font-light"
            >
              连接人类需求与人工智能的桥梁。我致力于用 <span className="text-white font-medium">AI 产品</span> 打造直观的交互体验，并利用 <span className="text-white font-medium">AIGC 技术</span> 为产品设计工作流全面赋能。
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-wrap items-center gap-6"
            >
              <motion.a 
                href="#work" 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="group relative h-14 px-8 rounded-xl bg-white text-zinc-950 font-bold flex items-center gap-2 overflow-hidden transition-all"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="relative z-10 flex items-center gap-2 group-hover:text-white transition-colors">
                  查看项目 <ArrowRight className="w-5 h-5" />
                </span>
              </motion.a>
              <motion.a 
                href="#contact" 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="group relative h-14 px-8 rounded-xl liquid-glass text-white font-bold flex items-center gap-2 overflow-hidden transition-all"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="relative z-10 flex items-center gap-2 transition-colors">
                  联系我
                </span>
              </motion.a>
            </motion.div>
          </div>
        </section>

        {/* Selected Works */}
        <section id="work" className="py-32 px-6 relative">
          <div className="max-w-7xl mx-auto">
            <div className="section-header flex flex-col md:flex-row md:items-end justify-between mb-20 gap-6">
              <div>
                <h2 className="text-4xl md:text-6xl font-display font-bold mb-6 tracking-tight">精选作品</h2>
                <p className="text-zinc-400 text-lg max-w-xl">展示 AI 产品体验设计与 AIGC 辅助创作的项目案例。</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-20 pt-10 pb-12">
              {PROJECTS.map((project) => (
                <div key={project.id} className="project-card">
                  <ProjectCard {...project} />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* AI Workflow Section */}
        <section id="workflow" className="py-32 px-6 bg-white/[0.02]">
          <div className="max-w-7xl mx-auto">
            <div className="section-header flex flex-col md:flex-row md:items-end justify-between mb-20 gap-6">
              <div>
                <h2 className="text-4xl md:text-6xl font-display font-bold mb-6 tracking-tight">我的 AIGC 工作流</h2>
                <p className="text-zinc-400 text-lg max-w-xl">我如何将人工智能融入端到端的产品设计流程中。</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Card 1 */}
              <div className="workflow-card p-10 rounded-3xl liquid-glass group hover:bg-white/[0.05] transition-all duration-500">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                  <Layers className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-display font-bold mb-4">1. 调研与构思</h3>
                <p className="text-zinc-400 text-base leading-relaxed mb-8">
                  使用大语言模型 (ChatGPT, Google AI Studio) 综合用户调研、生成用户画像，并快速进行功能脑暴。
                </p>
                <div className="pt-6 border-t border-white/10">
                  <div className="text-xs font-bold tracking-widest uppercase text-zinc-500 mb-2">常用工具</div>
                  <div className="text-sm text-emerald-400">ChatGPT，Google AI Studio</div>
                </div>
              </div>

              {/* Card 2 */}
              <div className="workflow-card p-10 rounded-3xl liquid-glass group hover:bg-white/[0.05] transition-all duration-500">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-400 to-pink-600 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-display font-bold mb-4">2. 视觉与资产生成</h3>
                <p className="text-zinc-400 text-base leading-relaxed mb-8">
                  通过精准提示词工程，运用ASCII码同AI阐述需求，设计构思、脑爆方案与内容生成
                </p>
                <div className="pt-6 border-t border-white/10">
                  <div className="text-xs font-bold tracking-widest uppercase text-zinc-500 mb-2">常用工具</div>
                  <div className="text-sm text-purple-400">Google AI Studio，Stitch，Lovart</div>
                </div>
              </div>

              {/* Card 3 */}
              <div className="workflow-card p-10 rounded-3xl liquid-glass group hover:bg-white/[0.05] transition-all duration-500">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-400 to-purple-600 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                  <Code className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-display font-bold mb-4">3. AI赋能及交付</h3>
                <p className="text-zinc-400 text-base leading-relaxed mb-8">
                  AI工具深度融合需求原型与设计交付全流程，实现设计效率与交付质量的双重提升。
                </p>
                <div className="pt-6 border-t border-white/10">
                  <div className="text-xs font-bold tracking-widest uppercase text-zinc-500 mb-2">常用工具</div>
                  <div className="text-sm text-indigo-400">Lovable，Figma&make</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About Me Section */}
        <section id="about-me" className="py-32 px-6 relative">
          <div className="max-w-7xl mx-auto">
            <div className="section-header flex flex-col md:flex-row md:items-end justify-between mb-20 gap-6">
              <div>
                <h2 className="text-4xl md:text-6xl font-display font-bold mb-6 tracking-tight">关于我</h2>
                <p className="text-zinc-400 text-lg max-w-xl">深耕设计领域多年，致力于将商业价值与极致体验完美结合。</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="p-8 rounded-3xl liquid-glass border-white/5 hover:border-emerald-500/30 transition-all group"
              >
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-6 group-hover:bg-emerald-500/20 transition-colors">
                  <Briefcase className="w-6 h-6 text-emerald-400" />
                </div>
                <h3 className="text-xl font-display font-bold mb-2">10+工作经验</h3>
                <p className="text-zinc-500 text-sm leading-relaxed">
                  十余年 UI/UX 设计沉淀，见证并参与了多个从 0 到 1 的产品孵化与迭代。
                </p>
              </motion.div>

              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="p-8 rounded-3xl liquid-glass border-white/5 hover:border-emerald-500/30 transition-all group"
              >
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-6 group-hover:bg-emerald-500/20 transition-colors">
                  <Monitor className="w-6 h-6 text-emerald-400" />
                </div>
                <h3 className="text-xl font-display font-bold mb-2">多端经验</h3>
                <p className="text-zinc-500 text-sm leading-relaxed">
                  精通 Web、iOS、Android 及大屏端设计规范，具备全平台产品体验把控能力。
                </p>
              </motion.div>

              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="p-8 rounded-3xl liquid-glass border-white/5 hover:border-emerald-500/30 transition-all group"
              >
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-6 group-hover:bg-emerald-500/20 transition-colors">
                  <TrendingUp className="w-6 h-6 text-emerald-400" />
                </div>
                <h3 className="text-xl font-display font-bold mb-2">业务理解</h3>
                <p className="text-zinc-500 text-sm leading-relaxed">
                  能够快速拆解复杂业务需求，通过设计手段解决商业痛点，助力业务增长。
                </p>
              </motion.div>

              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="p-8 rounded-3xl liquid-glass border-white/5 hover:border-emerald-500/30 transition-all group"
              >
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-6 group-hover:bg-emerald-500/20 transition-colors">
                  <Brain className="w-6 h-6 text-emerald-400" />
                </div>
                <h3 className="text-xl font-display font-bold mb-2">产品思维</h3>
                <p className="text-zinc-500 text-sm leading-relaxed">
                  不局限于视觉，更关注产品逻辑与用户路径，以全局视角驱动设计决策。
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* CTA / Contact */}
        <section id="contact" className="py-40 px-6 relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[100%] h-[100%] bg-cyan-500/10 rounded-full blur-[150px] pointer-events-none" />
          
          <div className="max-w-4xl mx-auto text-center relative z-10">
            <h2 className="text-5xl md:text-8xl font-display font-bold mb-8 tracking-tighter">打造卓越产品体验<br />极速提升工作效率</h2>
            <p className="text-zinc-400 text-xl md:text-2xl mb-16 font-light leading-relaxed">
              我目前正在寻找新的工作机会。无论是探讨合作还是简单交流，都欢迎随时联系我！
            </p>
            <div className="flex items-center justify-center">
              <div className="relative group">
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="group relative h-16 px-12 rounded-2xl bg-white text-zinc-950 font-bold overflow-hidden transition-all text-xl flex items-center gap-3 shadow-[0_0_30px_rgba(255,255,255,0.1)]"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span className="relative z-10 flex items-center gap-3 group-hover:text-white transition-colors">
                    Hover here
                  </span>
                </motion.button>

                {/* QR Code Popup */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-6 opacity-0 translate-y-4 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 z-50">
                  <div className="glass-card p-4 rounded-3xl border border-white/20 shadow-2xl backdrop-blur-2xl">
                    <div className="w-48 h-48 rounded-2xl overflow-hidden bg-white p-2">
                      <img 
                        src={withBase("coverQRcode.png")} 
                        alt="WeChat QR Code" 
                        className="w-full h-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="mt-3 text-center">
                      <p className="text-xs font-bold text-emerald-400 tracking-widest uppercase">扫码添加微信</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-12 text-center border-t border-white/5 text-zinc-600 text-sm tracking-widest uppercase font-bold">
        <p>© 2026 AIGC • 任超｜UI/UX产品设计师｜作品集 • 未来已来</p>
      </footer>
    </div>
  );
}
