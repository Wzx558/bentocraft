import type {
  CardItem,
  CardSize,
  CardType,
  ClockCardItem,
  CountdownCardItem,
  EmbedCardItem,
  FaqCardItem,
  GalleryCardItem,
  GithubCardItem,
  ImageCardItem,
  LinkCardItem,
  MapCardItem,
  MusicCardItem,
  NoteCardItem,
  ProfileCardItem,
  ProjectCardItem,
  QrCodeCardItem,
  SectionCardItem,
  SkillsCardItem,
  SpacerCardItem,
  StatsCardItem,
  TimelineCardItem,
  VideoCardItem,
} from '../types/page';
import { findPlatformPreset } from '../data/platforms';
import { getDefaultDimensions } from '../utils/layout';

export interface CardSizeOption {
  size: CardSize;
  label: string;
  code: string;
  hint: string;
}

export interface CardModuleMeta {
  type: CardType;
  monogram: string;
  color: string;
  name: string;
  description: string;
  defaultSize: CardSize;
  allowedSizes: CardSizeOption[];
  createCard: () => CardItem;
}

export const SIZE_LABELS: Record<CardSize, string> = {
  '1x1': '1×1',
  '2x1': '2×1',
  '3x1': '3×1',
  '4x1': '4×1',
  '1x2': '1×2',
  '2x2': '2×2',
  '2x3': '2×3',
};

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function baseFields(type: CardType, size: CardSize) {
  const dims = getDefaultDimensions(type, size, 'rect');
  return {
    id: makeId(type),
    type,
    size,
    shape: 'rect' as const,
    align: 'left' as const,
    pinned: false,
    x: 48,
    y: 48,
    w: dims.w,
    h: dims.h,
  };
}

export function createProfileCard(): ProfileCardItem {
  const dims = getDefaultDimensions('profile', '2x2', 'rect');
  return {
    id: makeId('profile'),
    type: 'profile',
    size: '2x2',
    shape: 'rect',
    align: 'left',
    pinned: false,
    x: 32,
    y: 32,
    w: dims.w,
    h: dims.h,
    data: {
      name: '你的名字',
      role: '一句话介绍你的身份与方向',
      bio: '点击这里编辑你的自我介绍，支持上传照片头像、设置封面底图，也可随时拖动或切换自由画布。',
      location: '所在城市',
      statusText: '欢迎来访与交流',
      avatar: '',
      avatarEmoji: 'ME',
      accentColor: '#141517',
      cardBg: '',
      coverImage: '',
      showBio: true,
      showTags: true,
      showStatus: true,
      tags: ['独立创作', '摄影'],
    },
  };
}

export function createLinkCard(platformId = 'website'): LinkCardItem {
  const preset = findPlatformPreset(platformId);
  const size: CardSize = preset?.actionType === 'copy' ? '1x1' : '2x1';
  return {
    ...(baseFields('link', size) as Omit<LinkCardItem, 'data'>),
    data: {
      platform: preset?.id || 'website',
      title: preset?.defaultTitle || '常用网站',
      subtitle: preset?.defaultSubtitle || '点击访问这个网址',
      actionType: preset?.actionType || 'url',
      url: preset?.defaultUrl || '',
      copyValue: preset?.actionType === 'copy' ? '在此填写你的微信号或邮箱' : '',
      modalTitle: '',
      modalBody: '',
      modalImage: '',
      buttonLabel: preset?.defaultButton || '访问',
      iconMode: 'monogram',
      lucideIcon: 'globe',
      icon: '',
      iconEmoji: preset?.monogram || 'WEB',
      accentColor: preset?.accentColor || '#266df0',
      cardBg: preset?.cardBg || '',
      coverImage: '',
      showSubtitle: true,
      showButton: true,
    },
  };
}

export function createSectionCard(): SectionCardItem {
  return {
    ...(baseFields('section', '4x1') as Omit<SectionCardItem, 'data'>),
    x: 32,
    y: 32,
    data: {
      title: '新的分组标题',
      subtitle: '把同类型的社交账号或作品卡片归类到一起',
    },
  };
}

export function createImageCard(): ImageCardItem {
  return {
    ...(baseFields('image', '2x2') as Omit<ImageCardItem, 'data'>),
    data: {
      image: '',
      title: '精选作品 / 摄影瞬间',
      caption: '点击右侧上传图片，访客点击可弹出高清大图',
      linkUrl: '',
      fit: 'cover',
      actionType: 'lightbox',
      showCaption: true,
      cardBg: '',
    },
  };
}

export function createNoteCard(): NoteCardItem {
  return {
    ...(baseFields('note', '2x1') as Omit<NoteCardItem, 'data'>),
    data: {
      kicker: 'NOW · 近期动态',
      title: '少即是多，保持好奇与克制。',
      content: '- 正在用 BentoCraft 打磨我的个人主页\n- 持续记录设计与摄影灵感',
      highlight: true,
      cardBg: '',
    },
  };
}

export function createQrCodeCard(): QrCodeCardItem {
  return {
    ...(baseFields('qrcode', '2x1') as Omit<QrCodeCardItem, 'data'>),
    data: {
      title: '扫码加我微信',
      subtitle: '点击弹出高清二维码，支持一键复制微信号',
      qrImage: '',
      accountText: 'your_wechat_id',
      buttonLabel: '扫码',
      accentColor: '#0e8345',
      cardBg: '',
    },
  };
}

export function createSpacerCard(): SpacerCardItem {
  return {
    ...(baseFields('spacer', '1x1') as Omit<SpacerCardItem, 'data'>),
    data: {
      label: '呼吸留白',
    },
  };
}

// --- Pack 1: Live Micro-Widgets ---
export function createClockCard(): ClockCardItem {
  return {
    ...(baseFields('clock', '2x1') as Omit<ClockCardItem, 'data'>),
    data: {
      title: '上海 · Shanghai',
      timezone: 'Asia/Shanghai',
      format24h: true,
      showSeconds: true,
      statusText: '在线 · 欢迎交流',
      statusColor: '#16a34a',
      accentColor: '#266df0',
      cardBg: '',
    },
  };
}

export function createMapCard(): MapCardItem {
  return {
    ...(baseFields('map', '2x2') as Omit<MapCardItem, 'data'>),
    data: {
      title: '上海 · 静安',
      subtitle: '31.23°N, 121.47°E',
      lat: 31.23,
      lng: 121.47,
      pinLabel: '常驻城市',
      mapTheme: 'light',
      linkUrl: '',
      accentColor: '#266df0',
      cardBg: '',
    },
  };
}

export function createStatsCard(): StatsCardItem {
  return {
    ...(baseFields('stats', '2x1') as Omit<StatsCardItem, 'data'>),
    data: {
      title: '关键数据 · HIGHLIGHTS',
      items: [
        { label: '从业经验', value: '5年+', note: '全栈与设计' },
        { label: '开源项目', value: '28', note: 'GitHub' },
        { label: '全网关注', value: '42K', note: '持续创作' },
      ],
      accentColor: '#266df0',
      cardBg: '',
    },
  };
}

export function createCountdownCard(): CountdownCardItem {
  const futureDate = new Date(Date.now() + 18 * 86400000).toISOString().slice(0, 10);
  return {
    ...(baseFields('countdown', '2x1') as Omit<CountdownCardItem, 'data'>),
    data: {
      title: '新作品正式发布倒计时',
      subtitle: '2027 全新版本打磨中',
      mode: 'countdown',
      targetDate: futureDate,
      progress: 76,
      progressLabel: '已完成 76%',
      accentColor: '#ea580c',
      cardBg: '',
    },
  };
}

// --- Pack 2: Media & Gallery ---
export function createMusicCard(): MusicCardItem {
  return {
    ...(baseFields('music', '2x1') as Omit<MusicCardItem, 'data'>),
    data: {
      title: '晴天',
      artist: '周杰伦 · 叶惠美',
      albumCover: '',
      platform: 'netease',
      listenUrl: 'https://music.163.com',
      embedUrl: '',
      playingLabel: 'NOW PLAYING',
      accentColor: '#e11d48',
      cardBg: '',
    },
  };
}

export function createVideoCard(): VideoCardItem {
  return {
    ...(baseFields('video', '2x2') as Omit<VideoCardItem, 'data'>),
    data: {
      title: '精选视频展示',
      subtitle: '粘贴 B站 或 YouTube 链接，自动嵌入高清播放器',
      videoUrl: '',
      posterImage: '',
      autoEmbed: true,
      cardBg: '',
    },
  };
}

export function createGalleryCard(): GalleryCardItem {
  return {
    ...(baseFields('gallery', '2x2') as Omit<GalleryCardItem, 'data'>),
    data: {
      title: '多图照片墙 / 轮播作品',
      subtitle: '支持上传多张图片，左右切换或拼图展示',
      layout: 'carousel',
      images: [],
      cardBg: '',
    },
  };
}

// --- Pack 3: Portfolio & Resume ---
export function createProjectCard(): ProjectCardItem {
  return {
    ...(baseFields('project', '2x2') as Omit<ProjectCardItem, 'data'>),
    data: {
      title: 'BentoCraft 拼图主页',
      badge: '精选开源',
      description: '零代码模块化个人网站搭建器，支持拖拽排版、自动域名分配与一键导出。',
      coverImage: '',
      tags: ['React', 'TypeScript', 'Cloudflare'],
      demoUrl: 'https://github.com',
      repoUrl: 'https://github.com',
      demoLabel: '在线体验',
      repoLabel: '源码',
      accentColor: '#266df0',
      cardBg: '',
    },
  };
}

export function createTimelineCard(): TimelineCardItem {
  return {
    ...(baseFields('timeline', '2x2') as Omit<TimelineCardItem, 'data'>),
    data: {
      title: '经历与履历',
      subtitle: 'EXPERIENCE',
      items: [
        { period: '2024 - 至今', role: '独立开发者 & 设计师', org: '自创工作室', detail: '打造极简效率工具与开源项目' },
        { period: '2021 - 2024', role: '高级产品设计师', org: '某科技公司', detail: '主导设计系统与核心桌面客户端' },
        { period: '2019 - 2021', role: '前端工程师', org: '互联网创业团队', detail: '负责 Web 应用架构与交互动画' },
      ],
      accentColor: '#266df0',
      cardBg: '',
    },
  };
}

export function createSkillsCard(): SkillsCardItem {
  return {
    ...(baseFields('skills', '2x2') as Omit<SkillsCardItem, 'data'>),
    data: {
      title: '技能树与常用工具',
      subtitle: 'SKILLS & STACK',
      displayMode: 'bars',
      items: [
        { name: 'UI / 交互设计 (Figma)', level: 94 },
        { name: 'React / TypeScript', level: 90 },
        { name: '摄影与调色', level: 82 },
        { name: 'Cloudflare / 全栈部署', level: 78 },
      ],
      accentColor: '#0f766e',
      cardBg: '',
    },
  };
}

// --- Pack 4: Developer & Conversion ---
export function createGithubCard(): GithubCardItem {
  return {
    ...(baseFields('github', '2x2') as Omit<GithubCardItem, 'data'>),
    data: {
      title: 'GitHub 开源活跃度',
      username: 'Wzx558',
      tagline: '持续开源极简好用的效率软件',
      starsText: '1.2k Stars',
      reposText: '24 Repos',
      highlightRepo: 'bentocraft',
      showHeatmap: true,
      accentColor: '#16a34a',
      cardBg: '',
    },
  };
}

export function createFaqCard(): FaqCardItem {
  return {
    ...(baseFields('faq', '2x2') as Omit<FaqCardItem, 'data'>),
    data: {
      title: '合作报价与常见问题',
      mode: 'pricing',
      items: [
        { question: '品牌官网 / 个人主页定制', answer: '包含视觉设计、响应式开发与域名上线部署，7 天交付。', price: '¥2,800 起', tag: '热门' },
        { question: 'UI / 设计系统咨询', answer: '1 对 1 审稿、组件库规范梳理与体验优化建议。', price: '¥500 / 小时', tag: '预约' },
        { question: '开源项目定制与私有化部署', answer: '按需求二次开发并协助配置自有域名与 Cloudflare。', price: '面议', tag: '企业' },
      ],
      ctaLabel: '联系我聊需求',
      ctaUrl: 'mailto:hello@example.com',
      accentColor: '#7c3aed',
      cardBg: '',
    },
  };
}

export function createEmbedCard(): EmbedCardItem {
  return {
    ...(baseFields('embed', '2x2') as Omit<EmbedCardItem, 'data'>),
    data: {
      title: '万能嵌入小组件',
      embedUrl: '',
      showHeader: true,
      cardBg: '',
    },
  };
}

export const CARD_REGISTRY: Record<CardType, CardModuleMeta> = {
  profile: {
    type: 'profile',
    monogram: 'ID',
    color: '#141517',
    name: '个人名片卡片',
    description: '展示头像/徽标、封面图、姓名、头衔、简介、在线状态与兴趣标签',
    defaultSize: '2x2',
    allowedSizes: [
      { size: '2x2', label: '标准大卡', code: '2×2', hint: '完整名片展示' },
      { size: '2x1', label: '横向简卡', code: '2×1', hint: '紧凑横向排版' },
      { size: '3x1', label: '宽幅名片', code: '3×1', hint: '三列主视觉' },
      { size: '4x1', label: '通栏横幅', code: '4×1', hint: '顶部全宽招牌' },
    ],
    createCard: createProfileCard,
  },
  link: {
    type: 'link',
    monogram: 'LN',
    color: '#266df0',
    name: '社交 / 网址卡片',
    description: '支持 14+ 平台预设、图标库、封面底图、一键复制或弹窗详情',
    defaultSize: '2x1',
    allowedSizes: [
      { size: '1x1', label: '小方块', code: '1×1', hint: '紧凑图标格' },
      { size: '2x1', label: '标准宽卡', code: '2×1', hint: '带简介推荐' },
      { size: '3x1', label: '长条宽卡', code: '3×1', hint: '三列重点展示' },
      { size: '1x2', label: '竖向卡片', code: '1×2', hint: '纵向留白感' },
      { size: '2x2', label: '重点大卡', code: '2×2', hint: '适合封面图' },
    ],
    createCard: () => createLinkCard('website'),
  },
  clock: {
    type: 'clock',
    monogram: 'CLK',
    color: '#2563eb',
    name: '实时时钟与城市状态',
    description: '按时区实时跳动时间，带城市定位与呼吸状态绿点',
    defaultSize: '2x1',
    allowedSizes: [
      { size: '1x1', label: '方表盘', code: '1×1', hint: '极简时钟格' },
      { size: '2x1', label: '宽幅时钟', code: '2×1', hint: '带城市与状态' },
      { size: '2x2', label: '大号时钟', code: '2×2', hint: '醒目主视觉' },
    ],
    createCard: createClockCard,
  },
  map: {
    type: 'map',
    monogram: 'MAP',
    color: '#0284c7',
    name: '地图坐标定位卡',
    description: '极简雷达地图 + 呼吸定位光点，标注你的常驻城市与经纬度',
    defaultSize: '2x2',
    allowedSizes: [
      { size: '1x1', label: '迷你坐标', code: '1×1', hint: '小地图' },
      { size: '2x1', label: '横向地图', code: '2×1', hint: '宽幅地图条' },
      { size: '2x2', label: '标准地图', code: '2×2', hint: 'Bento 招牌比例' },
    ],
    createCard: createMapCard,
  },
  stats: {
    type: 'stats',
    monogram: 'NUM',
    color: '#4f46e5',
    name: '大数字指标 / 成就卡',
    description: '用超大等宽数字突出经验年限、粉丝数、作品数等关键亮点',
    defaultSize: '2x1',
    allowedSizes: [
      { size: '1x1', label: '单数字卡', code: '1×1', hint: '单个核心数字' },
      { size: '2x1', label: '多指标条', code: '2×1', hint: '2~3 项横向排列' },
      { size: '3x1', label: '宽幅看板', code: '3×1', hint: '3~4 项并排' },
      { size: '4x1', label: '通栏成就条', code: '4×1', hint: '整行数字看板' },
      { size: '2x2', label: '四宫格指标', code: '2×2', hint: '大数字方阵' },
    ],
    createCard: createStatsCard,
  },
  countdown: {
    type: 'countdown',
    monogram: 'CD',
    color: '#ea580c',
    name: '倒计时 / 进度条卡',
    description: '支持目标日期实时天/时/分/秒倒计时，或年度目标进度条',
    defaultSize: '2x1',
    allowedSizes: [
      { size: '2x1', label: '标准横卡', code: '2×1', hint: '推荐比例' },
      { size: '3x1', label: '宽幅条', code: '3×1', hint: '突出显示' },
      { size: '2x2', label: '大号展示', code: '2×2', hint: '重点倒计时' },
    ],
    createCard: createCountdownCard,
  },
  music: {
    type: 'music',
    monogram: 'BGM',
    color: '#e11d48',
    name: '音乐黑胶 / 正在听卡',
    description: '黑胶旋转封面动效 + 歌名歌手，支持直达网易云/Spotify/播客',
    defaultSize: '2x1',
    allowedSizes: [
      { size: '1x1', label: '迷你黑胶', code: '1×1', hint: '纯封面转盘' },
      { size: '2x1', label: '横幅播放器', code: '2×1', hint: '经典音乐条' },
      { size: '2x2', label: '大号唱片卡', code: '2×2', hint: '可嵌真实播放器' },
    ],
    createCard: createMusicCard,
  },
  video: {
    type: 'video',
    monogram: 'VID',
    color: '#db2777',
    name: 'B站 / YouTube 视频卡',
    description: '粘贴 B站 BV 号或 YouTube 链接，自动识别并嵌入视频播放器',
    defaultSize: '2x2',
    allowedSizes: [
      { size: '2x1', label: '紧凑视频', code: '2×1', hint: '横条视频' },
      { size: '2x2', label: '标准视频窗', code: '2×2', hint: '最佳观影比例' },
      { size: '3x1', label: '宽屏视频', code: '3×1', hint: '三列宽屏' },
      { size: '4x1', label: '通栏大片', code: '4×1', hint: '整行展示' },
    ],
    createCard: createVideoCard,
  },
  gallery: {
    type: 'gallery',
    monogram: 'ALB',
    color: '#0d9488',
    name: '多图轮播 / 照片墙卡',
    description: '上传多张摄影或设计作品，支持左右轮播切换与网格拼图大图查看',
    defaultSize: '2x2',
    allowedSizes: [
      { size: '2x1', label: '横幅画廊', code: '2×1', hint: '横向轮播' },
      { size: '2x2', label: '标准画廊', code: '2×2', hint: '轮播或四宫格' },
      { size: '2x3', label: '竖向展柜', code: '2×3', hint: '大画幅浏览' },
      { size: '4x1', label: '通栏胶片墙', code: '4×1', hint: '整行照片流' },
    ],
    createCard: createGalleryCard,
  },
  project: {
    type: 'project',
    monogram: 'PRJ',
    color: '#2563eb',
    name: '精选项目展示卡',
    description: '项目封面 + 状态徽章 + 技术栈标签 + 在线体验与源码双按钮',
    defaultSize: '2x2',
    allowedSizes: [
      { size: '2x1', label: '紧凑项目条', code: '2×1', hint: '精简项目卡' },
      { size: '2x2', label: '标准项目卡', code: '2×2', hint: '带封面图推荐' },
      { size: '2x3', label: '大号作品卡', code: '2×3', hint: '深度项目展示' },
      { size: '3x1', label: '宽幅项目条', code: '3×1', hint: '横向主推' },
    ],
    createCard: createProjectCard,
  },
  timeline: {
    type: 'timeline',
    monogram: 'CV',
    color: '#334155',
    name: '经历与履历时间轴',
    description: '像 Read.cv 一样清晰展示工作经历、教育背景与关键里程碑',
    defaultSize: '2x2',
    allowedSizes: [
      { size: '2x2', label: '标准履历卡', code: '2×2', hint: '3~4 段经历' },
      { size: '2x3', label: '长履历卡', code: '2×3', hint: '完整职业时间轴' },
      { size: '3x1', label: '宽幅时间线', code: '3×1', hint: '精简横向' },
      { size: '4x1', label: '通栏履历', code: '4×1', hint: '整行展示' },
    ],
    createCard: createTimelineCard,
  },
  skills: {
    type: 'skills',
    monogram: 'SKL',
    color: '#0f766e',
    name: '技能树 / 工具栈卡',
    description: '支持熟练度进度条与彩色胶囊标签云两种风格，展示擅长能力',
    defaultSize: '2x2',
    allowedSizes: [
      { size: '2x1', label: '精简标签云', code: '2×1', hint: '适合胶囊模式' },
      { size: '2x2', label: '技能进度条', code: '2×2', hint: '适合进度条模式' },
      { size: '3x1', label: '宽幅工具栈', code: '3×1', hint: '三列平铺' },
    ],
    createCard: createSkillsCard,
  },
  github: {
    type: 'github',
    monogram: 'GH',
    color: '#16a34a',
    name: 'GitHub 绿格子 / 开发者卡',
    description: '展示 GitHub 贡献绿格子热力图、Star/Repo 亮点与一键直达主页',
    defaultSize: '2x2',
    allowedSizes: [
      { size: '2x1', label: '紧凑热力图', code: '2×1', hint: '横条绿格子' },
      { size: '2x2', label: '完整开发者卡', code: '2×2', hint: '热力图 + 亮点仓库' },
      { size: '3x1', label: '宽幅活跃度', code: '3×1', hint: '三列热力图' },
    ],
    createCard: createGithubCard,
  },
  faq: {
    type: 'faq',
    monogram: 'PRO',
    color: '#7c3aed',
    name: '服务报价 / FAQ 折叠卡',
    description: '支持自由职业服务报价单与点击展开 FAQ 问答两种模式，适合接单转化',
    defaultSize: '2x2',
    allowedSizes: [
      { size: '2x2', label: '标准面板', code: '2×2', hint: '2~3 项服务/问答' },
      { size: '2x3', label: '详细报价单', code: '2×3', hint: '完整清单与按钮' },
      { size: '4x1', label: '通栏说明', code: '4×1', hint: '整行平铺' },
    ],
    createCard: createFaqCard,
  },
  embed: {
    type: 'embed',
    monogram: 'WEB',
    color: '#475569',
    name: '万能 iframe 嵌入卡',
    description: '嵌入 Calendly 预约、Figma 原型、Tally 表单等任意第三方网页组件',
    defaultSize: '2x2',
    allowedSizes: [
      { size: '2x1', label: '横条嵌入', code: '2×1', hint: '音频/小型挂件' },
      { size: '2x2', label: '标准窗口', code: '2×2', hint: '通用组件比例' },
      { size: '2x3', label: '竖向窗口', code: '2×3', hint: '适合表单与日历' },
      { size: '4x1', label: '通栏嵌入', code: '4×1', hint: '全宽展示' },
    ],
    createCard: createEmbedCard,
  },
  image: {
    type: 'image',
    monogram: 'IMG',
    color: '#0f766e',
    name: '单图 / 作品集卡片',
    description: '上传摄影作品、海报或产品截图，支持点击弹出高清大图或跳转',
    defaultSize: '2x2',
    allowedSizes: [
      { size: '1x1', label: '方形小图', code: '1×1', hint: '精致缩略图' },
      { size: '2x1', label: '横幅图片', code: '2×1', hint: '宽屏视野' },
      { size: '2x2', label: '作品大图', code: '2×2', hint: '主展位推荐' },
      { size: '1x2', label: '竖版海报', code: '1×2', hint: '人像/手机截图' },
      { size: '2x3', label: '长画幅', code: '2×3', hint: '杂志封面比例' },
      { size: '4x1', label: '通栏画廊', code: '4×1', hint: '全宽视觉条' },
    ],
    createCard: createImageCard,
  },
  note: {
    type: 'note',
    monogram: 'NT',
    color: '#8e6f3e',
    name: '文字便签 / 签名卡',
    description: '展示座右铭、个人公告、近期动态或清单一览，支持杂志大字排版',
    defaultSize: '2x1',
    allowedSizes: [
      { size: '1x1', label: '小便签', code: '1×1', hint: '短句金句' },
      { size: '2x1', label: '标准便签', code: '2×1', hint: '动态与清单' },
      { size: '3x1', label: '宽幅签名', code: '3×1', hint: '横向宣言' },
      { size: '2x2', label: '长文卡片', code: '2×2', hint: '完整介绍' },
      { size: '4x1', label: '通栏公告', code: '4×1', hint: '置顶通知条' },
    ],
    createCard: createNoteCard,
  },
  qrcode: {
    type: 'qrcode',
    monogram: 'QR',
    color: '#0e8345',
    name: '二维码弹窗卡片',
    description: '上传微信/公众号/赞赏码，访客点击弹出高清扫码框并支持复制账号',
    defaultSize: '2x1',
    allowedSizes: [
      { size: '1x1', label: '迷你扫码格', code: '1×1', hint: '紧凑方卡' },
      { size: '2x1', label: '标准扫码卡', code: '2×1', hint: '带文字与缩略码' },
      { size: '2x2', label: '大号扫码卡', code: '2×2', hint: '醒目突出' },
    ],
    createCard: createQrCodeCard,
  },
  spacer: {
    type: 'spacer',
    monogram: 'SP',
    color: '#868c98',
    name: '空白留白卡',
    description: '编辑态显示虚线框，预览与导出时完全透明，用于网格中自由留白',
    defaultSize: '1x1',
    allowedSizes: [
      { size: '1x1', label: '1 格留白', code: '1×1', hint: '单列留白' },
      { size: '2x1', label: '2 格留白', code: '2×1', hint: '半行留白' },
      { size: '3x1', label: '3 格留白', code: '3×1', hint: '三列留白' },
      { size: '1x2', label: '纵向留白', code: '1×2', hint: '竖直呼吸感' },
    ],
    createCard: createSpacerCard,
  },
  section: {
    type: 'section',
    monogram: 'HD',
    color: '#525866',
    name: '分组标题条',
    description: '用克制的标题分隔「联系方式」「作品集」等模块',
    defaultSize: '4x1',
    allowedSizes: [
      { size: '4x1', label: '通栏标题', code: '4×1', hint: '占满整行' },
      { size: '2x1', label: '半宽标题', code: '2×1', hint: '局部标题' },
    ],
    createCard: createSectionCard,
  },
};
