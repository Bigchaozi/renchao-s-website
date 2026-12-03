import { useEffect, useState } from 'react';
import { X, CheckCircle2, RotateCcw, Code2, Sparkles, ShieldCheck } from 'lucide-react';

interface AgentLabModalProps {
  open: boolean;
  onClose: () => void;
  initialScenario?: 'audit' | 'prototype';
}

const SCENARIOS = {
  audit: {
    title: '多端设计规范巡检 Agent',
    subtitle: 'Design System × Human-in-the-Loop',
    prompt: '检查新版商品详情页 H5 与 iOS 的色板 Token 与间距规范一致性，并自动生成修复 PR。',
    steps: [
      { label: '01 意图解析', detail: '识别目标范围：H5 + iOS 详情页模块，对齐苏宁 4.0 基础 Token 规范。' },
      { label: '02 工具调用', detail: '扫描 24 个界面组件，发现 3 处非标准灰度值与 2 处 10px 非栅格间距。' },
      { label: '03 人工审批门控', detail: '等待设计师确认是否将 #F6F7F9 统一映射为 var(--surface-subtle)。' },
    ],
    output: {
      agent: 'design-system-auditor',
      matched_tokens: 21,
      proposed_fixes: 5,
      requires_human_approval: true,
      target_branch: 'fix/token-alignment',
    },
  },
  prototype: {
    title: '需求到高保真原型 Agent',
    subtitle: 'ASCII Layout × Vibe Coding',
    prompt: '根据高速隧道运维监控业务需求，输出大屏信息架构与可运行 React 原型骨架。',
    steps: [
      { label: '01 业务拆解', detail: '提炼核心指标：隧道设备在线率、告警分级、实时车流热力分布。' },
      { label: '02 结构生成', detail: '生成三栏栅格 ASCII 布局并匹配暗色大屏数据可视化组件规范。' },
      { label: '03 人工审批门控', detail: '确认告警卡片交互优先级：一级告警置顶 + 一键联动视频画面。' },
    ],
    output: {
      agent: 'ui-prototype-builder',
      layout: '3-column-cockpit',
      components: ['MetricCard', 'TunnelMap', 'AlertStream'],
      requires_human_approval: true,
      preview_ready: true,
    },
  },
};

export default function AgentLabModal({
  open,
  onClose,
  initialScenario = 'audit',
}: AgentLabModalProps) {
  const [scenario, setScenario] = useState<'audit' | 'prototype'>(initialScenario);
  const [approved, setApproved] = useState(false);
  const [showJson, setShowJson] = useState(false);

  useEffect(() => {
    if (open) {
      setScenario(initialScenario);
      setApproved(false);
      setShowJson(false);
    }
  }, [open, initialScenario]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const current = SCENARIOS[scenario];

  const handleSelectScenario = (key: 'audit' | 'prototype') => {
    setScenario(key);
    setApproved(false);
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl overflow-hidden rounded-[28px] border border-black/10 bg-[#f5f5f2] text-[#111211] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1677ff] text-white">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <div>
              <h3 className="text-sm font-bold tracking-tight">AI Agent Interactive Lab</h3>
              <p className="text-[11px] text-[#6f716e]">超越纯聊天框的可控智能体交互演示</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭实验室"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white text-[#111211] transition hover:bg-black hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scenario switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 bg-white/70 px-6 py-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleSelectScenario('audit')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                scenario === 'audit'
                  ? 'bg-[#111211] text-white'
                  : 'border border-black/10 bg-white text-[#52525b] hover:border-black/30'
              }`}
            >
              01 · 规范巡检 Agent
            </button>
            <button
              type="button"
              onClick={() => handleSelectScenario('prototype')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                scenario === 'prototype'
                  ? 'bg-[#111211] text-white'
                  : 'border border-black/10 bg-white text-[#52525b] hover:border-black/30'
              }`}
            >
              02 · 原型构建 Agent
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowJson((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-1.5 text-[11px] font-semibold text-[#111211] transition hover:border-[#1677ff] hover:text-[#1677ff]"
          >
            <Code2 className="h-3.5 w-3.5" />
            {showJson ? '视图模式' : 'JSON Spec'}
          </button>
        </div>

        {/* Content body */}
        <div className="space-y-4 p-6">
          <div className="rounded-2xl border border-black/10 bg-white p-4">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-[11px] font-semibold tracking-wider text-[#1677ff] uppercase">
                {current.subtitle}
              </span>
              <span className="rounded-full bg-[#f5f5f2] px-2.5 py-0.5 text-[11px] font-medium text-[#6f716e]">
                {approved ? '已批准执行' : '待人工确认'}
              </span>
            </div>
            <p className="text-sm font-semibold text-[#111211]">{current.title}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6f716e]">“{current.prompt}”</p>
          </div>

          {showJson ? (
            <pre className="overflow-x-auto rounded-2xl bg-[#111211] p-4 text-xs leading-relaxed text-[#e5e7eb]">
              {JSON.stringify(
                { ...current.output, human_approved: approved },
                null,
                2
              )}
            </pre>
          ) : (
            <div className="space-y-2.5">
              {current.steps.map((step, idx) => {
                const isGate = idx === current.steps.length - 1;
                return (
                  <div
                    key={step.label}
                    className={`rounded-2xl border p-3.5 transition ${
                      isGate
                        ? approved
                          ? 'border-emerald-500/40 bg-emerald-50'
                          : 'border-[#1677ff]/40 bg-[#1677ff]/[0.06]'
                        : 'border-black/10 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#111211]">{step.label}</span>
                      {isGate ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1677ff]">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Human Gate
                        </span>
                      ) : (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#52525b]">{step.detail}</p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Action footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs text-[#6f716e]">
              {approved
                ? '✓ 已触发下游执行链路，完整变更可控可回溯。'
                : '点击确认批准，演示 Human-in-the-Loop 门控流转。'}
            </p>
            <div className="flex items-center gap-2">
              {approved && (
                <button
                  type="button"
                  onClick={() => setApproved(false)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-semibold text-[#111211] transition hover:bg-black/5"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  重置
                </button>
              )}
              <button
                type="button"
                onClick={() => setApproved(true)}
                disabled={approved}
                className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
                  approved
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#1677ff] text-white hover:bg-[#1262d6]'
                }`}
              >
                {approved ? '已确认执行 ✓' : '批准并执行'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
