import type { RadiusPresetId, ThemePresetId } from '../types/page';

export interface ThemePreset {
  id: ThemePresetId;
  code: string;
  name: string;
  tagline: string;
  isDark: boolean;
  previewSwatches: [string, string, string];
  vars: {
    pageBg: string;
    pageBgImage: string;
    cardBg: string;
    cardBorder: string;
    cardShadow: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    chipBg: string;
    chipText: string;
    accent: string;
    accentSoft: string;
  };
}

export const THEME_PRESETS: Record<ThemePresetId, ThemePreset> = {
  cream: {
    id: 'cream',
    code: 'SWISS',
    name: '瑞士纯白',
    tagline: '纯白建筑细线与炭黑字阶，极简利落',
    isDark: false,
    previewSwatches: ['#ffffff', '#fbfbfd', '#131517'],
    vars: {
      pageBg: '#fbfbfd',
      pageBgImage:
        'radial-gradient(rgba(19, 21, 23, 0.06) 1px, transparent 1px)',
      cardBg: '#ffffff',
      cardBorder: '#e6e8ec',
      cardShadow: '0 1px 2px rgba(16, 24, 40, 0.04)',
      textPrimary: '#131517',
      textSecondary: '#525866',
      textMuted: '#868c98',
      chipBg: '#f4f5f7',
      chipText: '#525866',
      accent: '#266df0',
      accentSoft: 'rgba(38, 109, 240, 0.08)',
    },
  },
  midnight: {
    id: 'midnight',
    code: 'CARBON',
    name: '炭黑极客',
    tagline: '深邃炭黑表面与低噪细边框，沉稳高级',
    isDark: true,
    previewSwatches: ['#111315', '#1a1d21', '#266df0'],
    vars: {
      pageBg: '#111315',
      pageBgImage:
        'radial-gradient(640px 320px at 85% 0%, rgba(38, 109, 240, 0.16), transparent 68%)',
      cardBg: '#181b1f',
      cardBorder: 'rgba(255, 255, 255, 0.1)',
      cardShadow: '0 4px 16px rgba(0, 0, 0, 0.3)',
      textPrimary: '#f7f8f9',
      textSecondary: '#a6adb9',
      textMuted: '#737b89',
      chipBg: 'rgba(255, 255, 255, 0.08)',
      chipText: '#d6dbe3',
      accent: '#4f8bff',
      accentSoft: 'rgba(79, 139, 255, 0.16)',
    },
  },
  aurora: {
    id: 'aurora',
    code: 'SLATE',
    name: '冷灰工坊',
    tagline: '克制冷雾灰蓝底色，高可读性仪表盘质感',
    isDark: false,
    previewSwatches: ['#f3f5f9', '#ffffff', '#266df0'],
    vars: {
      pageBg: '#f3f5f9',
      pageBgImage:
        'radial-gradient(700px 340px at 15% 0%, rgba(38, 109, 240, 0.07), transparent 65%)',
      cardBg: '#ffffff',
      cardBorder: '#dfe4ec',
      cardShadow: '0 2px 6px -1px rgba(16, 24, 40, 0.05)',
      textPrimary: '#111827',
      textSecondary: '#4b5563',
      textMuted: '#828b99',
      chipBg: '#eef2f8',
      chipText: '#334155',
      accent: '#266df0',
      accentSoft: 'rgba(38, 109, 240, 0.09)',
    },
  },
  paper: {
    id: 'paper',
    code: 'MONOGRAPH',
    name: '暖调刊物',
    tagline: '温润象牙纸面与墨黑细线，杂志排版气质',
    isDark: false,
    previewSwatches: ['#f6f4ef', '#fdfcf9', '#1f1d1a'],
    vars: {
      pageBg: '#f6f4ef',
      pageBgImage: 'none',
      cardBg: '#fdfcf9',
      cardBorder: '#e5e0d6',
      cardShadow: '0 1px 2px rgba(31, 29, 26, 0.04)',
      textPrimary: '#1f1d1a',
      textSecondary: '#59534a',
      textMuted: '#8a8275',
      chipBg: '#efeae0',
      chipText: '#474139',
      accent: '#1f1d1a',
      accentSoft: 'rgba(31, 29, 26, 0.07)',
    },
  },
  peach: {
    id: 'peach',
    code: 'MINT',
    name: '青苔森屿',
    tagline: '低饱和灰绿纸感，安静克制的自然气息',
    isDark: false,
    previewSwatches: ['#f3f6f4', '#ffffff', '#0e8345'],
    vars: {
      pageBg: '#f3f6f4',
      pageBgImage:
        'radial-gradient(650px 320px at 85% 0%, rgba(14, 131, 69, 0.06), transparent 68%)',
      cardBg: '#ffffff',
      cardBorder: '#dde5df',
      cardShadow: '0 1px 2px rgba(16, 36, 24, 0.04)',
      textPrimary: '#141e18',
      textSecondary: '#4d5d53',
      textMuted: '#7c8c82',
      chipBg: '#eaf1ec',
      chipText: '#234230',
      accent: '#0e8345',
      accentSoft: 'rgba(14, 131, 69, 0.09)',
    },
  },
};

export const THEME_LIST: ThemePreset[] = Object.values(THEME_PRESETS);

export const RADIUS_PRESETS: Record<RadiusPresetId, { label: string; code: string; value: string }> = {
  sharp: { label: '建筑微角', code: '8px', value: '8px' },
  rounded: { label: '标准精角', code: '12px', value: '12px' },
  pill: { label: '柔和圆角', code: '16px', value: '16px' },
};

export const CARD_COLOR_SWATCHES = [
  { label: '跟随主题', value: '' },
  { label: '纯白', value: '#ffffff' },
  { label: '浅灰', value: '#f8f9fb' },
  { label: '淡蓝', value: '#f2f6ff' },
  { label: '淡绿', value: '#effaf3' },
  { label: '淡暖', value: '#fcf8f2' },
  { label: '淡红', value: '#fff5f5' },
  { label: '炭黑', value: '#141517' },
];

export const ACCENT_COLOR_SWATCHES = [
  '#141517',
  '#266df0',
  '#0e8345',
  '#d44527',
  '#e11d48',
  '#006dae',
  '#8e6f3e',
  '#51247a',
  '#0f766e',
];
