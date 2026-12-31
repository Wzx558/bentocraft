import type {
  CanvasPatternId,
  CardStyleId,
  FontStyleId,
  HoverEffectId,
  PageCanvasBg,
  RadiusPresetId,
  ThemePresetId,
} from '../types/page';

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
      pageBgImage: 'radial-gradient(rgba(19, 21, 23, 0.06) 1px, transparent 1px)',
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
  pill: { label: '柔和圆角', code: '18px', value: '18px' },
};

export const CARD_STYLES: { id: CardStyleId; label: string; hint: string }[] = [
  { id: 'solid', label: '经典实底', hint: '干净留白 + 精致细边' },
  { id: 'wireframe', label: '极简线框', hint: '无填充透明 + 黑白线条' },
  { id: 'glass', label: '毛玻璃', hint: '半透明模糊 + 柔光高光' },
  { id: 'brutal', label: '新粗野风', hint: '粗描边 + 硬偏移阴影' },
];

export const FONT_STYLES: { id: FontStyleId; label: string; sample: string; family: string }[] = [
  {
    id: 'sans',
    label: '现代无衬线',
    sample: 'Aa 现代',
    family:
      'Inter, -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
  },
  {
    id: 'serif',
    label: '刊物衬线体',
    sample: 'Aa 刊物',
    family:
      '"New York", Georgia, "Songti SC", "Noto Serif SC", "Source Han Serif CN", "STSong", serif',
  },
  {
    id: 'mono',
    label: '极客等宽体',
    sample: 'Aa 01',
    family:
      '"SF Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "PingFang SC", monospace',
  },
];

export const HOVER_EFFECTS: { id: HoverEffectId; label: string; hint: string }[] = [
  { id: 'lift', label: '轻浮上移', hint: '经典悬浮微抬' },
  { id: 'tilt', label: '微倾缩放', hint: '灵动 3D 倾斜' },
  { id: 'glow', label: '边框高亮', hint: '聚焦描边发光' },
  { id: 'none', label: '无动效', hint: '安静克制静止' },
];

export const CANVAS_PATTERNS: { id: CanvasPatternId; label: string }[] = [
  { id: 'none', label: '无纹理' },
  { id: 'dots', label: '建筑点阵' },
  { id: 'grid', label: '坐标方格' },
  { id: 'noise', label: '细微纸感' },
];

export const GRADIENT_PRESETS: { id: string; label: string; value: string; dark?: boolean }[] = [
  {
    id: 'mist',
    label: '晨雾蓝白',
    value: 'linear-gradient(135deg, #f8fafc 0%, #e0ecff 52%, #f5f3ff 100%)',
  },
  {
    id: 'warm-sand',
    label: '暖沙日光',
    value: 'linear-gradient(135deg, #fdfbf7 0%, #f7ead9 55%, #f3e8ff 100%)',
  },
  {
    id: 'sage',
    label: '青岚薄雾',
    value: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 48%, #e0f2fe 100%)',
  },
  {
    id: 'sunset',
    label: '晚霞绯橙',
    value: 'linear-gradient(135deg, #fff1f2 0%, #ffedd5 52%, #fef9c3 100%)',
  },
  {
    id: 'obsidian',
    label: '深空曜石',
    value: 'linear-gradient(135deg, #090b10 0%, #151b2b 55%, #1e1b2e 100%)',
    dark: true,
  },
  {
    id: 'aurora-dark',
    label: '极夜极光',
    value: 'linear-gradient(135deg, #0a0f18 0%, #0f293a 52%, #1d1636 100%)',
    dark: true,
  },
];

export const DEFAULT_CANVAS_BG: PageCanvasBg = {
  mode: 'theme',
  color: '#fbfbfd',
  gradient: GRADIENT_PRESETS[0].value,
  image: '',
  overlayOpacity: 20,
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

export function resolveFontFamily(fontStyle?: FontStyleId): string {
  const found = FONT_STYLES.find((f) => f.id === fontStyle);
  return found ? found.family : FONT_STYLES[0].family;
}

export function buildPatternBackground(pattern: CanvasPatternId, isDark: boolean): {
  image: string;
  size?: string;
} {
  if (pattern === 'dots') {
    const dot = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(19,21,23,0.1)';
    return {
      image: `radial-gradient(${dot} 1px, transparent 1px)`,
      size: '18px 18px',
    };
  }
  if (pattern === 'grid') {
    const line = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(19,21,23,0.06)';
    return {
      image: `linear-gradient(to right, ${line} 1px, transparent 1px), linear-gradient(to bottom, ${line} 1px, transparent 1px)`,
      size: '28px 28px',
    };
  }
  if (pattern === 'noise') {
    const dotA = isDark ? 'rgba(255,255,255,0.045)' : 'rgba(19,21,23,0.04)';
    const dotB = isDark ? 'rgba(255,255,255,0.025)' : 'rgba(19,21,23,0.025)';
    return {
      image: `radial-gradient(${dotA} 1px, transparent 0), radial-gradient(${dotB} 1px, transparent 0)`,
      size: '12px 12px',
    };
  }
  return { image: 'none' };
}
