import type {
  CardItem,
  CardSize,
  CardType,
  ImageCardItem,
  LinkCardItem,
  NoteCardItem,
  ProfileCardItem,
  QrCodeCardItem,
  SectionCardItem,
  SpacerCardItem,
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
  const dims = getDefaultDimensions('link', size, 'rect');
  return {
    id: makeId('link'),
    type: 'link',
    size,
    shape: 'rect',
    align: 'left',
    pinned: false,
    x: 48,
    y: 48,
    w: dims.w,
    h: dims.h,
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
  const dims = getDefaultDimensions('section', '4x1', 'rect');
  return {
    id: makeId('section'),
    type: 'section',
    size: '4x1',
    shape: 'rect',
    align: 'left',
    pinned: false,
    x: 32,
    y: 32,
    w: dims.w,
    h: dims.h,
    data: {
      title: '新的分组标题',
      subtitle: '把同类型的社交账号或作品卡片归类到一起',
    },
  };
}

export function createImageCard(): ImageCardItem {
  const dims = getDefaultDimensions('image', '2x2', 'rect');
  return {
    id: makeId('image'),
    type: 'image',
    size: '2x2',
    shape: 'rect',
    align: 'left',
    pinned: false,
    x: 48,
    y: 48,
    w: dims.w,
    h: dims.h,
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
  const dims = getDefaultDimensions('note', '2x1', 'rect');
  return {
    id: makeId('note'),
    type: 'note',
    size: '2x1',
    shape: 'rect',
    align: 'left',
    pinned: false,
    x: 48,
    y: 48,
    w: dims.w,
    h: dims.h,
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
  const dims = getDefaultDimensions('qrcode', '2x1', 'rect');
  return {
    id: makeId('qrcode'),
    type: 'qrcode',
    size: '2x1',
    shape: 'rect',
    align: 'left',
    pinned: false,
    x: 48,
    y: 48,
    w: dims.w,
    h: dims.h,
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
  const dims = getDefaultDimensions('spacer', '1x1', 'rect');
  return {
    id: makeId('spacer'),
    type: 'spacer',
    size: '1x1',
    shape: 'rect',
    align: 'left',
    pinned: false,
    x: 48,
    y: 48,
    w: dims.w,
    h: dims.h,
    data: {
      label: '呼吸留白',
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
  image: {
    type: 'image',
    monogram: 'IMG',
    color: '#0f766e',
    name: '图片 / 作品集卡片',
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
