import type { CardItem, CardSize } from '../types/page';
import { PLATFORM_PRESETS } from './platforms';
import {
  createImageCard,
  createLinkCard,
  createNoteCard,
  createProfileCard,
  createQrCodeCard,
  createSectionCard,
  createSpacerCard,
} from '../cards/registry';

export interface LibraryTemplateItem {
  id: string;
  category: 'basic' | 'creative' | 'social' | 'contact' | 'work';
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
  id: 'basic' | 'creative' | 'social' | 'contact' | 'work';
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
  {
    id: 'tpl-image',
    category: 'creative',
    monogram: 'IMG',
    accentColor: '#0f766e',
    label: '图片 / 作品集卡',
    description: '上传摄影作品/海报，点开大图',
    defaultSize: '2x2',
    badgeText: '作品',
    keywords: 'image photo gallery 图片 相册 作品集 海报 摄影',
    create: () => createImageCard(),
  },
  {
    id: 'tpl-note',
    category: 'creative',
    monogram: 'NT',
    accentColor: '#8e6f3e',
    label: '文字便签 / 签名',
    description: '座右铭、近期动态或待办清单',
    defaultSize: '2x1',
    badgeText: '便签',
    keywords: 'note text quote now 文字 便签 座右铭 签名 动态 公告',
    create: () => createNoteCard(),
  },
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
    id: 'basic',
    code: '01',
    title: '基础与排版',
    subtitle: '个人名片、标题条与留白占位',
    items: LIBRARY_TEMPLATES.filter((t) => t.category === 'basic'),
  },
  {
    id: 'creative',
    code: '02',
    title: '内容与作品展示',
    subtitle: '图片作品集与文字便签签名',
    items: LIBRARY_TEMPLATES.filter((t) => t.category === 'creative'),
  },
  {
    id: 'contact',
    code: '03',
    title: '联系、扫码与复制',
    subtitle: '微信二维码弹窗、微信号与邮箱',
    items: LIBRARY_TEMPLATES.filter((t) => t.category === 'contact'),
  },
  {
    id: 'social',
    code: '04',
    title: '社交与内容平台',
    subtitle: '小红书、B站、抖音、知乎等',
    items: LIBRARY_TEMPLATES.filter((t) => t.category === 'social'),
  },
  {
    id: 'work',
    code: '05',
    title: '作品与常用网站',
    subtitle: 'GitHub、博客与任意网址识别',
    items: LIBRARY_TEMPLATES.filter((t) => t.category === 'work'),
  },
];

export function findLibraryTemplate(id: string): LibraryTemplateItem | undefined {
  return LIBRARY_TEMPLATES.find((t) => t.id === id);
}
