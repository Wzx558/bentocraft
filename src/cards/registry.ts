import type { CardItem, CardSize, CardType, LinkCardItem, ProfileCardItem, SectionCardItem } from '../types/page';
import { findPlatformPreset } from '../data/platforms';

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
  '1x2': '1×2',
  '2x2': '2×2',
  '4x1': '4×1',
};

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createProfileCard(): ProfileCardItem {
  return {
    id: makeId('profile'),
    type: 'profile',
    size: '2x2',
    data: {
      name: '你的名字',
      role: '一句话介绍你的身份与方向',
      bio: '点击这里编辑你的自我介绍，支持上传照片头像或使用字母徽标，也可随时拖动调整位置。',
      location: '所在城市',
      statusText: '欢迎来访与交流',
      avatar: '',
      avatarEmoji: 'ME',
      accentColor: '#141517',
      cardBg: '',
      tags: ['独立创作', '摄影'],
    },
  };
}

export function createLinkCard(platformId = 'website'): LinkCardItem {
  const preset = findPlatformPreset(platformId);
  return {
    id: makeId('link'),
    type: 'link',
    size: preset?.actionType === 'copy' ? '1x1' : '2x1',
    data: {
      platform: preset?.id || 'website',
      title: preset?.defaultTitle || '常用网站',
      subtitle: preset?.defaultSubtitle || '点击访问这个网址',
      actionType: preset?.actionType || 'url',
      url: preset?.defaultUrl || '',
      copyValue: preset?.actionType === 'copy' ? '在此填写你的微信号或邮箱' : '',
      buttonLabel: preset?.defaultButton || '访问',
      icon: '',
      iconEmoji: preset?.monogram || 'WEB',
      accentColor: preset?.accentColor || '#266df0',
      cardBg: preset?.cardBg || '',
    },
  };
}

export function createSectionCard(): SectionCardItem {
  return {
    id: makeId('section'),
    type: 'section',
    size: '4x1',
    data: {
      title: '新的分组标题',
      subtitle: '把同类型的社交账号或作品卡片归类到一起',
    },
  };
}

/**
 * Modular Card Registry
 * Open-source contributors can register new card types here.
 */
export const CARD_REGISTRY: Record<CardType, CardModuleMeta> = {
  profile: {
    type: 'profile',
    monogram: 'ID',
    color: '#141517',
    name: '个人名片卡片',
    description: '展示头像/徽标、姓名、身份头衔、简介、在线状态与兴趣标签',
    defaultSize: '2x2',
    allowedSizes: [
      { size: '2x2', label: '标准大卡', code: '2×2', hint: '完整名片展示' },
      { size: '2x1', label: '横向简卡', code: '2×1', hint: '紧凑横向排版' },
      { size: '4x1', label: '通栏横幅', code: '4×1', hint: '顶部全宽招牌' },
    ],
    createCard: createProfileCard,
  },
  link: {
    type: 'link',
    monogram: 'LN',
    color: '#266df0',
    name: '社交 / 网址卡片',
    description: '小红书、微信、B站、GitHub 或任意网站（自动抓图标、一键复制号码）',
    defaultSize: '2x1',
    allowedSizes: [
      { size: '1x1', label: '小方块', code: '1×1', hint: '紧凑图标格' },
      { size: '2x1', label: '标准宽卡', code: '2×1', hint: '带简介推荐' },
      { size: '1x2', label: '竖向卡片', code: '1×2', hint: '纵向留白感' },
      { size: '2x2', label: '重点大卡', code: '2×2', hint: '核心入口突出' },
    ],
    createCard: () => createLinkCard('website'),
  },
  section: {
    type: 'section',
    monogram: 'HD',
    color: '#525866',
    name: '分组标题条',
    description: '用克制的标题与小蓝点分隔「联系方式」「作品与项目」',
    defaultSize: '4x1',
    allowedSizes: [{ size: '4x1', label: '通栏标题', code: '4×1', hint: '自动占满整行' }],
    createCard: createSectionCard,
  },
};
