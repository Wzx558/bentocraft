import type { CardItem, CardSize } from '../types/page';
import { PLATFORM_PRESETS } from './platforms';
import { createLinkCard, createProfileCard, createSectionCard } from '../cards/registry';

export interface LibraryTemplateItem {
  id: string;
  category: 'basic' | 'social' | 'contact' | 'work';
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
  id: 'basic' | 'social' | 'contact' | 'work';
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
    id: 'basic',
    code: '01',
    title: '基础与名片',
    subtitle: '个人形象、身份与分区标题',
    items: LIBRARY_TEMPLATES.filter((t) => t.category === 'basic'),
  },
  {
    id: 'contact',
    code: '02',
    title: '联系与一键复制',
    subtitle: '点击即可复制微信号或邮箱',
    items: LIBRARY_TEMPLATES.filter((t) => t.category === 'contact'),
  },
  {
    id: 'social',
    code: '03',
    title: '社交与内容平台',
    subtitle: '小红书、B站、抖音、知乎等',
    items: LIBRARY_TEMPLATES.filter((t) => t.category === 'social'),
  },
  {
    id: 'work',
    code: '04',
    title: '作品与常用网站',
    subtitle: 'GitHub、博客与任意网址识别',
    items: LIBRARY_TEMPLATES.filter((t) => t.category === 'work'),
  },
];

export function findLibraryTemplate(id: string): LibraryTemplateItem | undefined {
  return LIBRARY_TEMPLATES.find((t) => t.id === id);
}
