export const withBase = (path: string) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

export interface ProjectItem {
  id: number;
  title: string;
  shortTitle: string;
  description: string;
  image: string;
  tags: [string, string];
  tiltDeg: number;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 1,
    title: 'Website 案例合集',
    shortTitle: 'Website',
    description:
      '高端奢品寐 MINE 品牌官网，结合 Figma 与 Gemini 定调性并快速适配 H5；涵盖茶园管理系统门户页及德必智慧园区管理系统。',
    image: withBase('cover1-1.png'),
    tags: ['Responsive Design', 'Figma & Gemini'],
    tiltDeg: -10,
  },
  {
    id: 2,
    title: '大数据可视化合集',
    shortTitle: 'Data Viz',
    description:
      '覆盖高速公路设备、电力、隧道与智慧运维数字化大屏；利用 GPT 生成 ASCII 低保真布局参考并结合 AIGC 探索视觉风格。',
    image: withBase('cover2.png'),
    tags: ['Big Data Visual', 'GPT & AIGC'],
    tiltDeg: 6,
  },
  {
    id: 3,
    title: 'APP / 小程序案例合集',
    shortTitle: 'Mobile App',
    description:
      '农业电商平台惠农网（B to C）移动端 APP、桂林出行网与 MaaS 智慧出行移动端核心体验与产品架构设计。',
    image: withBase('cover3.png'),
    tags: ['App Design', 'Multi-platform'],
    tiltDeg: -7,
  },
  {
    id: 4,
    title: '苏宁易购客户端 4.0 视觉规范',
    shortTitle: 'System 4.0',
    description:
      '参与定制苏宁易购客户端 4.0 视觉基础规范并建立标准化组件库与设计模板，设计交付效率提升 30% 以上。',
    image: withBase('cover4.png'),
    tags: ['Design System', 'Component Lib'],
    tiltDeg: 7,
  },
];

export const MARQUEE_ROW_1 = [
  '苏宁易购 4.0',
  '寐 MINE 品牌官网',
  '惠农网 APP',
  '桂林出行网',
  'MaaS 智慧出行',
  '德必智慧园区',
  'Design System 4.0',
];

export const MARQUEE_ROW_2 = [
  '智慧高速数字化',
  '电力运维可视化',
  '茶园管理系统',
  '智联合创',
  'AI Agent Workflow',
  'Vibe Coding Lab',
  'Multi-platform UI',
];

export const CAPABILITY_PILLS = [
  { label: 'Product Strategy', accent: false },
  { label: 'Experience Design', accent: false },
  { label: 'Multi-platform', accent: false },
  { label: 'Design Systems', accent: false },
  { label: 'AI Agent Workflow', accent: true },
  { label: 'Prototyping', accent: false },
];
