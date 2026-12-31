import type { CardItem, CardSize } from '../types/page';
import { PLATFORM_PRESETS } from './platforms';
import {
  createClockCard,
  createCountdownCard,
  createEmbedCard,
  createFaqCard,
  createGalleryCard,
  createGithubCard,
  createImageCard,
  createLinkCard,
  createMapCard,
  createMusicCard,
  createNoteCard,
  createProfileCard,
  createProjectCard,
  createQrCodeCard,
  createSectionCard,
  createSkillsCard,
  createSpacerCard,
  createStatsCard,
  createTimelineCard,
  createVideoCard,
} from '../cards/registry';

export type LibraryCategoryId =
  | 'live'
  | 'media'
  | 'portfolio'
  | 'dev'
  | 'basic'
  | 'contact'
  | 'social'
  | 'work';

export interface LibraryTemplateItem {
  id: string;
  category: LibraryCategoryId;
  monogram: string;
  accentColor: string;
  label: string;
  description: string;
  defaultSize: CardSize;
  badgeText: string;
  keywords: string;
  create: () => CardItem;
}

export interface LibraryCategoryGroup {
  id: LibraryCategoryId;
  code: string;
  title: string;
  subtitle: string;
  items: LibraryTemplateItem[];
}

function makeProfileVariant(size: CardSize, title: string, desc: string): LibraryTemplateItem {
  return {
    id: `tpl-profile-${size}`,
    category: 'basic',
    monogram: 'ID',
    accentColor: '#141517',
    label: title,
    description: desc,
    defaultSize: size,
    badgeText: size.replace('x', '×'),
    keywords: `profile 个人 名片 头像 简介 ${title} ${size}`,
    create: () => {
      const card = createProfileCard();
      card.size = size;
      return card;
    },
  };
}

export const LIBRARY_TEMPLATES: LibraryTemplateItem[] = [
  // 01 Live Micro-Widgets
  {
    id: 'tpl-clock',
    category: 'live',
    monogram: 'CLK',
    accentColor: '#2563eb',
    label: '实时时钟与城市状态',
    description: '实时跳动本地时间 + 在线呼吸灯',
    defaultSize: '2x1',
    badgeText: '实时',
    keywords: 'clock time timezone city status 时钟 时间 时区 城市 状态 在线',
    create: () => createClockCard(),
  },
  {
    id: 'tpl-map',
    category: 'live',
    monogram: 'MAP',
    accentColor: '#0284c7',
    label: '地图坐标定位卡',
    description: '极简地图 + 呼吸光点标出所在城市',
    defaultSize: '2x2',
    badgeText: '定位',
    keywords: 'map location city gps pin 地图 定位 城市 坐标',
    create: () => createMapCard(),
  },
  {
    id: 'tpl-stats',
    category: 'live',
    monogram: 'NUM',
    accentColor: '#4f46e5',
    label: '大数字指标 / 成就卡',
    description: '超大数字展示经验、粉丝或作品数',
    defaultSize: '2x1',
    badgeText: '数据',
    keywords: 'stats metrics kpi number 数字 指标 成就 粉丝 数据',
    create: () => createStatsCard(),
  },
  {
    id: 'tpl-countdown',
    category: 'live',
    monogram: 'CD',
    accentColor: '#ea580c',
    label: '倒计时 / 目标进度条',
    description: '重要日期倒计时或年度目标进度条',
    defaultSize: '2x1',
    badgeText: '动态',
    keywords: 'countdown progress timer goal 倒计时 进度条 目标 里程碑',
    create: () => createCountdownCard(),
  },

  // 02 Media & Gallery
  {
    id: 'tpl-music',
    category: 'media',
    monogram: 'BGM',
    accentColor: '#e11d48',
    label: '音乐黑胶 / 正在听卡',
    description: '黑胶旋转动效，支持网易云/Spotify',
    defaultSize: '2x1',
    badgeText: '音乐',
    keywords: 'music spotify netease bgm vinyl 音乐 黑胶 网易云 播客 正在听',
    create: () => createMusicCard(),
  },
  {
    id: 'tpl-video',
    category: 'media',
    monogram: 'VID',
    accentColor: '#db2777',
    label: 'B站 / YouTube 视频卡',
    description: '粘贴链接自动嵌入高清视频播放器',
    defaultSize: '2x2',
    badgeText: '视频',
    keywords: 'video bilibili youtube player 视频 b站 播放 嵌入',
    create: () => createVideoCard(),
  },
  {
    id: 'tpl-gallery',
    category: 'media',
    monogram: 'ALB',
    accentColor: '#0d9488',
    label: '多图轮播 / 照片墙卡',
    description: '最多 6 张图滑动切换或拼图展示',
    defaultSize: '2x2',
    badgeText: '相册',
    keywords: 'gallery photos carousel album 相册 照片墙 轮播 多图 摄影',
    create: () => createGalleryCard(),
  },
  {
    id: 'tpl-image',
    category: 'media',
    monogram: 'IMG',
    accentColor: '#0f766e',
    label: '单图 / 作品海报卡',
    description: '上传单张摄影作品或海报，点击看大图',
    defaultSize: '2x2',
    badgeText: '单图',
    keywords: 'image photo gallery 图片 海报 作品 摄影',
    create: () => createImageCard(),
  },

  // 03 Portfolio & Resume
  {
    id: 'tpl-project',
    category: 'portfolio',
    monogram: 'PRJ',
    accentColor: '#2563eb',
    label: '精选项目展示卡',
    description: '项目封面、标签与体验/源码双按钮',
    defaultSize: '2x2',
    badgeText: '作品',
    keywords: 'project portfolio showcase work 项目 作品集 案例 开源',
    create: () => createProjectCard(),
  },
  {
    id: 'tpl-timeline',
    category: 'portfolio',
    monogram: 'CV',
    accentColor: '#334155',
    label: '经历与履历时间轴',
    description: '工作经历、教育背景与成长时间线',
    defaultSize: '2x2',
    badgeText: '履历',
    keywords: 'timeline resume cv experience 履历 简历 经历 时间轴',
    create: () => createTimelineCard(),
  },
  {
    id: 'tpl-skills',
    category: 'portfolio',
    monogram: 'SKL',
    accentColor: '#0f766e',
    label: '技能树 / 工具栈卡',
    description: '熟练度进度条或彩色胶囊标签云',
    defaultSize: '2x2',
    badgeText: '技能',
    keywords: 'skills stack tools tech 技能 工具 熟练度 标签云',
    create: () => createSkillsCard(),
  },
  {
    id: 'tpl-note',
    category: 'portfolio',
    monogram: 'NT',
    accentColor: '#8e6f3e',
    label: '文字便签 / 签名卡',
    description: '座右铭、近期动态或待办清单',
    defaultSize: '2x1',
    badgeText: '便签',
    keywords: 'note text quote now 文字 便签 座右铭 签名 动态 公告',
    create: () => createNoteCard(),
  },

  // 04 Developer & Conversion
  {
    id: 'tpl-github',
    category: 'dev',
    monogram: 'GH',
    accentColor: '#16a34a',
    label: 'GitHub 绿格子 / 开发者卡',
    description: '贡献热力图 + Star/Repo 数据亮点',
    defaultSize: '2x2',
    badgeText: '极客',
    keywords: 'github code heatmap contributions repo 开源 绿格子 程序员',
    create: () => createGithubCard(),
  },
  {
    id: 'tpl-faq',
    category: 'dev',
    monogram: 'PRO',
    accentColor: '#7c3aed',
    label: '服务报价 / FAQ 折叠卡',
    description: '自由职业接单报价或点击展开问答',
    defaultSize: '2x2',
    badgeText: '转化',
    keywords: 'pricing faq service 报价 接单 服务 问答 咨询',
    create: () => createFaqCard(),
  },
  {
    id: 'tpl-embed',
    category: 'dev',
    monogram: 'WEB',
    accentColor: '#475569',
    label: '万能 iframe 嵌入卡',
    description: '嵌入预约日历、Figma、表单等任意组件',
    defaultSize: '2x2',
    badgeText: '嵌入',
    keywords: 'embed iframe widget calendly figma form 嵌入 预约 日历 表单',
    create: () => createEmbedCard(),
  },

  // 05 Basic Layout
  makeProfileVariant('2x2', '标准个人名片', '大头像、简介、状态与兴趣标签'),
  makeProfileVariant('2x1', '横向精简名片', '紧凑双列横向展示，省空间'),
  makeProfileVariant('4x1', '顶部通栏名片', '占满整行，适合放在主页最上方'),
  {
    id: 'tpl-section',
    category: 'basic',
    monogram: 'HD',
    accentColor: '#525866',
    label: '分组标题条',
    description: '把联系方式、作品集清晰分隔',
    defaultSize: '4x1',
    badgeText: '4×1',
    keywords: 'section 分组 标题 分隔 小标题',
    create: () => createSectionCard(),
  },
  {
    id: 'tpl-spacer',
    category: 'basic',
    monogram: 'SP',
    accentColor: '#868c98',
    label: '空白留白卡',
    description: '预览透明隐藏，网格自由留白',
    defaultSize: '1x1',
    badgeText: '留白',
    keywords: 'spacer 空白 留白 占位 呼吸感',
    create: () => createSpacerCard(),
  },

  // 06 Contact & Platforms
  {
    id: 'tpl-qrcode',
    category: 'contact',
    monogram: 'QR',
    accentColor: '#0e8345',
    label: '二维码弹窗卡',
    description: '点击弹出高清微信/公众号扫码框',
    defaultSize: '2x1',
    badgeText: '扫码',
    keywords: 'qrcode qr 微信 公众号 赞赏码 二维码 扫码',
    create: () => createQrCodeCard(),
  },
  ...PLATFORM_PRESETS.map<LibraryTemplateItem>((preset) => ({
    id: `tpl-platform-${preset.id}`,
    category: preset.category,
    monogram: preset.monogram,
    accentColor: preset.accentColor,
    label: preset.label,
    description: preset.actionType === 'copy' ? '访客点一下直接复制号码' : preset.enName,
    defaultSize: preset.actionType === 'copy' ? '1x1' : '2x1',
    badgeText: preset.actionType === 'copy' ? '复制' : '链接',
    keywords: `${preset.label} ${preset.enName} ${preset.id} ${preset.monogram} ${preset.defaultTitle}`,
    create: () => createLinkCard(preset.id),
  })),
];

export const LIBRARY_CATEGORY_GROUPS: LibraryCategoryGroup[] = [
  {
    id: 'live',
    code: '01',
    title: '实时动态微组件',
    subtitle: '实时时钟、地图定位、大数字与倒计时',
    items: LIBRARY_TEMPLATES.filter((t) => t.category === 'live'),
  },
  {
    id: 'media',
    code: '02',
    title: '音视频与照片画廊',
    subtitle: '黑胶音乐、B站/YouTube 视频与多图相册',
    items: LIBRARY_TEMPLATES.filter((t) => t.category === 'media'),
  },
  {
    id: 'portfolio',
    code: '03',
    title: '作品集与个人履历',
    subtitle: '精选项目、经历时间轴、技能树与便签',
    items: LIBRARY_TEMPLATES.filter((t) => t.category === 'portfolio'),
  },
  {
    id: 'dev',
    code: '04',
    title: '程序员与接单转化',
    subtitle: 'GitHub 绿格子、报价/FAQ 与万能嵌入',
    items: LIBRARY_TEMPLATES.filter((t) => t.category === 'dev'),
  },
  {
    id: 'basic',
    code: '05',
    title: '名片与基础排版',
    subtitle: '个人名片、分组标题条与留白占位',
    items: LIBRARY_TEMPLATES.filter((t) => t.category === 'basic'),
  },
  {
    id: 'contact',
    code: '06',
    title: '联系、扫码与复制',
    subtitle: '微信二维码弹窗、微信号与邮箱',
    items: LIBRARY_TEMPLATES.filter((t) => t.category === 'contact'),
  },
  {
    id: 'social',
    code: '07',
    title: '社交与内容平台',
    subtitle: '小红书、B站、抖音、知乎等',
    items: LIBRARY_TEMPLATES.filter((t) => t.category === 'social'),
  },
  {
    id: 'work',
    code: '08',
    title: '常用网址预设',
    subtitle: 'GitHub、博客与任意网址识别',
    items: LIBRARY_TEMPLATES.filter((t) => t.category === 'work'),
  },
];

export function findLibraryTemplate(id: string): LibraryTemplateItem | undefined {
  return LIBRARY_TEMPLATES.find((t) => t.id === id);
}
