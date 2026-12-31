import { sanitizeAvatar, sanitizeIconUrl, sanitizeUrl } from './store.js';

const PAGE_KEY = 'bentocraft:page:v1';
const VALID_THEMES = new Set(['cream', 'midnight', 'aurora', 'peach', 'paper']);
const VALID_RADII = new Set(['sharp', 'rounded', 'pill']);
const VALID_SIZES = new Set(['1x1', '2x1', '3x1', '4x1', '1x2', '2x2', '2x3']);
const VALID_SHAPES = new Set(['rect', 'pill', 'circle']);
const VALID_CARD_STYLES = new Set(['solid', 'wireframe', 'glass', 'brutal']);
const VALID_FONT_STYLES = new Set(['sans', 'serif', 'mono']);
const VALID_HOVER_EFFECTS = new Set(['lift', 'tilt', 'glow', 'none']);
const VALID_PATTERNS = new Set(['none', 'dots', 'grid', 'noise']);
const VALID_LAYOUT_MODES = new Set(['grid', 'free']);
const VALID_BG_MODES = new Set(['theme', 'color', 'gradient', 'image']);
const VALID_CARD_TYPES = new Set([
  'profile',
  'link',
  'section',
  'image',
  'note',
  'qrcode',
  'spacer',
]);

function clampText(value, maxLen) {
  return String(value ?? '').trim().slice(0, maxLen);
}

function clampNum(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function sanitizeColor(value, fallback = '') {
  const str = String(value ?? '').trim();
  if (!str) return fallback;
  if (/^#[0-9a-fA-F]{3,8}$/.test(str)) return str;
  return fallback;
}

function sanitizeGradient(value) {
  const str = String(value ?? '').trim().slice(0, 260);
  if (/^(linear|radial)-gradient\([0-9a-zA-Z#%,.\s()-]+\)$/.test(str)) {
    return str;
  }
  return '';
}

function sanitizeCard(card, index) {
  if (!card || typeof card !== 'object') return null;
  const type = String(card.type || '').trim();
  if (!VALID_CARD_TYPES.has(type)) return null;

  const id = clampText(card.id, 64) || `card-${Date.now()}-${index}`;
  const size = VALID_SIZES.has(card.size)
    ? card.size
    : type === 'profile' || type === 'image'
      ? '2x2'
      : type === 'section'
        ? '4x1'
        : type === 'spacer'
          ? '1x1'
          : '2x1';
  const shape = VALID_SHAPES.has(card.shape) ? card.shape : 'rect';
  const align = card.align === 'center' ? 'center' : 'left';
  const pinned = Boolean(card.pinned);
  const w = clampNum(card.w, 120, 944, type === 'profile' ? 400 : 300);
  const h = shape === 'circle' ? clampNum(w, 136, 340, 180) : clampNum(card.h, 72, 760, 156);
  const finalW = shape === 'circle' ? h : w;
  const x = clampNum(card.x, 0, Math.max(0, 960 - finalW), 24);
  const y = clampNum(card.y, 0, 8000, 24 + index * 120);

  const common = {
    id,
    type,
    size,
    shape,
    align,
    pinned,
    x,
    y,
    w: finalW,
    h,
    borderColor: sanitizeColor(card.borderColor, ''),
    textColor: sanitizeColor(card.textColor, ''),
  };

  const raw = card.data && typeof card.data === 'object' ? card.data : {};

  if (type === 'profile') {
    const rawTags = Array.isArray(raw.tags) ? raw.tags : [];
    const tags = rawTags.map((t) => clampText(t, 24)).filter(Boolean).slice(0, 8);
    return {
      ...common,
      data: {
        name: clampText(raw.name, 50) || '你的昵称',
        role: clampText(raw.role, 50),
        bio: clampText(raw.bio, 260),
        location: clampText(raw.location, 40),
        statusText: clampText(raw.statusText, 36),
        avatar: sanitizeAvatar(raw.avatar, 180000),
        avatarEmoji: clampText(raw.avatarEmoji, 8) || 'ME',
        accentColor: sanitizeColor(raw.accentColor, '#141517'),
        cardBg: sanitizeColor(raw.cardBg, ''),
        coverImage: sanitizeAvatar(raw.coverImage, 260000),
        showBio: raw.showBio !== false,
        showTags: raw.showTags !== false,
        showStatus: raw.showStatus !== false,
        tags,
      },
    };
  }

  if (type === 'section') {
    return {
      ...common,
      data: {
        title: clampText(raw.title, 50) || '分组标题',
        subtitle: clampText(raw.subtitle, 100),
      },
    };
  }

  if (type === 'image') {
    const actionType =
      raw.actionType === 'url' || raw.actionType === 'none' ? raw.actionType : 'lightbox';
    return {
      ...common,
      data: {
        image: sanitizeAvatar(raw.image, 300000),
        title: clampText(raw.title, 60),
        caption: clampText(raw.caption, 120),
        linkUrl: sanitizeUrl(raw.linkUrl) || '',
        fit: raw.fit === 'contain' ? 'contain' : 'cover',
        actionType,
        showCaption: raw.showCaption !== false,
        cardBg: sanitizeColor(raw.cardBg, ''),
      },
    };
  }

  if (type === 'note') {
    return {
      ...common,
      data: {
        kicker: clampText(raw.kicker, 40),
        title: clampText(raw.title, 80),
        content: clampText(raw.content, 400),
        highlight: raw.highlight !== false,
        cardBg: sanitizeColor(raw.cardBg, ''),
      },
    };
  }

  if (type === 'qrcode') {
    return {
      ...common,
      data: {
        title: clampText(raw.title, 50) || '微信二维码',
        subtitle: clampText(raw.subtitle, 100),
        qrImage: sanitizeAvatar(raw.qrImage, 240000),
        accountText: clampText(raw.accountText, 80),
        buttonLabel: clampText(raw.buttonLabel, 20) || '扫码',
        accentColor: sanitizeColor(raw.accentColor, '#0e8345'),
        cardBg: sanitizeColor(raw.cardBg, ''),
      },
    };
  }

  if (type === 'spacer') {
    return {
      ...common,
      data: {
        label: clampText(raw.label, 40),
      },
    };
  }

  // type === 'link'
  const actionType =
    raw.actionType === 'copy' || raw.actionType === 'modal' ? raw.actionType : 'url';
  const safeUrl = sanitizeUrl(raw.url) || '';
  const iconMode =
    raw.iconMode === 'lucide' || raw.iconMode === 'emoji' || raw.iconMode === 'image'
      ? raw.iconMode
      : 'monogram';

  return {
    ...common,
    data: {
      platform: clampText(raw.platform, 32) || 'website',
      title: clampText(raw.title, 60) || '未命名链接',
      subtitle: clampText(raw.subtitle, 120),
      actionType,
      url: safeUrl,
      copyValue: clampText(raw.copyValue, 120),
      modalTitle: clampText(raw.modalTitle, 60),
      modalBody: clampText(raw.modalBody, 500),
      modalImage: sanitizeAvatar(raw.modalImage, 260000),
      buttonLabel: clampText(raw.buttonLabel, 24),
      iconMode,
      lucideIcon: clampText(raw.lucideIcon, 24),
      icon: sanitizeIconUrl(raw.icon),
      iconEmoji: clampText(raw.iconEmoji, 8),
      accentColor: sanitizeColor(raw.accentColor, '#3b82f6'),
      cardBg: sanitizeColor(raw.cardBg, ''),
      coverImage: sanitizeAvatar(raw.coverImage, 260000),
      showSubtitle: raw.showSubtitle !== false,
      showButton: raw.showButton !== false,
    },
  };
}

export function normalizePage(input) {
  const src = input && typeof input === 'object' ? input : {};
  const metaSrc = src.meta && typeof src.meta === 'object' ? src.meta : {};
  const themeSrc = src.theme && typeof src.theme === 'object' ? src.theme : {};
  const bgSrc = themeSrc.canvasBg && typeof themeSrc.canvasBg === 'object' ? themeSrc.canvasBg : {};
  const cardsSrc = Array.isArray(src.cards) ? src.cards : [];

  const cards = cardsSrc
    .slice(0, 60)
    .map((card, idx) => sanitizeCard(card, idx))
    .filter(Boolean);

  return {
    version: 1,
    meta: {
      pageTitle: clampText(metaSrc.pageTitle, 60) || '我的个人主页',
      pageDescription: clampText(metaSrc.pageDescription, 160),
      footerText: clampText(metaSrc.footerText, 80) || '用 BentoCraft 拼图主页打造',
    },
    theme: {
      preset: VALID_THEMES.has(themeSrc.preset) ? themeSrc.preset : 'cream',
      radius: VALID_RADII.has(themeSrc.radius) ? themeSrc.radius : 'rounded',
      cardStyle: VALID_CARD_STYLES.has(themeSrc.cardStyle) ? themeSrc.cardStyle : 'solid',
      fontStyle: VALID_FONT_STYLES.has(themeSrc.fontStyle) ? themeSrc.fontStyle : 'sans',
      hoverEffect: VALID_HOVER_EFFECTS.has(themeSrc.hoverEffect) ? themeSrc.hoverEffect : 'lift',
      pattern: VALID_PATTERNS.has(themeSrc.pattern) ? themeSrc.pattern : 'dots',
      layoutMode: VALID_LAYOUT_MODES.has(themeSrc.layoutMode) ? themeSrc.layoutMode : 'grid',
      canvasBg: {
        mode: VALID_BG_MODES.has(bgSrc.mode) ? bgSrc.mode : 'theme',
        color: sanitizeColor(bgSrc.color, '#fbfbfd'),
        gradient: sanitizeGradient(bgSrc.gradient),
        image: sanitizeAvatar(bgSrc.image, 320000),
        overlayOpacity: clampNum(bgSrc.overlayOpacity, 0, 80, 20),
      },
    },
    cards,
    updatedAt: new Date().toISOString(),
  };
}

export async function readPublishedPage(env) {
  if (!env.LINKS_KV) {
    return { exists: false, page: null, kvBound: false };
  }
  const raw = await env.LINKS_KV.get(PAGE_KEY, { type: 'json' });
  if (!raw || typeof raw !== 'object') {
    return { exists: false, page: null, kvBound: true };
  }
  return {
    exists: true,
    page: normalizePage(raw),
    kvBound: true,
  };
}

export async function writePublishedPage(env, payload) {
  if (!env.LINKS_KV) {
    throw new Error('LINKS_KV_NOT_BOUND');
  }
  const normalized = normalizePage(payload);
  await env.LINKS_KV.put(PAGE_KEY, JSON.stringify(normalized));
  return normalized;
}
