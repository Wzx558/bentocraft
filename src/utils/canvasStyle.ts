import type { CSSProperties } from 'react';
import type { PageTheme } from '../types/page';
import {
  buildPatternBackground,
  DEFAULT_CANVAS_BG,
  RADIUS_PRESETS,
  resolveFontFamily,
  THEME_PRESETS,
} from '../data/themes';
import { isDarkColor } from '../cards/profile/ProfileCard';

export function buildCanvasThemeStyle(theme: PageTheme): CSSProperties {
  const preset = THEME_PRESETS[theme.preset] || THEME_PRESETS.cream;
  const radius = (RADIUS_PRESETS[theme.radius] || RADIUS_PRESETS.rounded).value;
  const fontFamily = resolveFontFamily(theme.fontStyle);
  const bg = { ...DEFAULT_CANVAS_BG, ...(theme.canvasBg || {}) };
  const pattern = theme.pattern ?? (theme.preset === 'cream' ? 'dots' : 'none');

  let effectiveDark = preset.isDark;
  if (bg.mode === 'color' && bg.color) {
    effectiveDark = isDarkColor(bg.color);
  } else if (bg.mode === 'gradient' && bg.gradient) {
    effectiveDark = bg.gradient.includes('#090b10') || bg.gradient.includes('#0a0f18');
  } else if (bg.mode === 'image' && bg.image && bg.overlayOpacity >= 35) {
    effectiveDark = true;
  }

  const patternBg = buildPatternBackground(pattern, effectiveDark);

  const bgLayers: string[] = [];
  const bgSizes: string[] = [];

  if (patternBg.image !== 'none') {
    bgLayers.push(patternBg.image);
    bgSizes.push(patternBg.size || '20px 20px');
  }

  if (bg.mode === 'image' && bg.image) {
    const alpha = Math.max(0, Math.min(0.85, (bg.overlayOpacity ?? 20) / 100));
    bgLayers.push(`linear-gradient(rgba(10, 12, 16, ${alpha}), rgba(10, 12, 16, ${alpha}))`);
    bgSizes.push('100% 100%');
    bgLayers.push(`url("${bg.image.replace(/"/g, '\\"')}")`);
    bgSizes.push('cover');
  } else if (bg.mode === 'gradient' && bg.gradient) {
    bgLayers.push(bg.gradient);
    bgSizes.push('100% 100%');
  } else if (bg.mode === 'theme' && preset.vars.pageBgImage !== 'none' && pattern === 'none') {
    bgLayers.push(preset.vars.pageBgImage);
    bgSizes.push(theme.preset === 'cream' ? '18px 18px' : '100% 100%');
  }

  const pageBgColor = bg.mode === 'color' && bg.color ? bg.color : preset.vars.pageBg;
  const wireInk = effectiveDark ? '#ffffff' : '#111315';

  return {
    '--bc-page-bg': pageBgColor,
    '--bc-page-bg-image': bgLayers.length > 0 ? bgLayers.join(', ') : 'none',
    '--bc-card-bg': preset.vars.cardBg,
    '--bc-card-border': preset.vars.cardBorder,
    '--bc-card-shadow': preset.vars.cardShadow,
    '--bc-text-primary': effectiveDark && bg.mode !== 'theme' ? '#f7f8f9' : preset.vars.textPrimary,
    '--bc-text-secondary':
      effectiveDark && bg.mode !== 'theme' ? 'rgba(247,248,249,0.78)' : preset.vars.textSecondary,
    '--bc-text-muted':
      effectiveDark && bg.mode !== 'theme' ? 'rgba(247,248,249,0.56)' : preset.vars.textMuted,
    '--bc-chip-bg': effectiveDark ? 'rgba(255,255,255,0.1)' : preset.vars.chipBg,
    '--bc-chip-text': effectiveDark ? '#f1f5f9' : preset.vars.chipText,
    '--bc-wire-ink': wireInk,
    '--bc-glass-bg': effectiveDark ? 'rgba(22, 26, 34, 0.56)' : 'rgba(255, 255, 255, 0.58)',
    '--bc-glass-border': effectiveDark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(255, 255, 255, 0.65)',
    '--bc-radius': radius,
    '--bc-font-family': fontFamily,
    backgroundSize: bgSizes.length > 0 ? bgSizes.join(', ') : undefined,
    backgroundPosition: bg.mode === 'image' ? 'center' : undefined,
  } as CSSProperties;
}
