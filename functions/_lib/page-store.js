import { sanitizeAvatar, sanitizeIconUrl, sanitizeUrl } from './store.js';

const PAGE_KEY = 'bentocraft:page:v1';
const VALID_THEMES = new Set(['cream', 'midnight', 'aurora', 'peach', 'paper']);
const VALID_RADII = new Set(['sharp', 'rounded', 'pill']);
const VALID_SIZES = new Set(['1x1', '2x1', '1x2', '2x2', '4x1']);

function clampText(value, maxLen) {
  return String(value ?? '').trim().slice(0, maxLen);
}

function sanitizeColor(value, fallback = '') {
  const str = String(value ?? '').trim();
  if (!str) return fallback;
  if (/^#[0-9a-fA-F]{3,8}$/.test(str)) return str;
  return fallback;
}

function sanitizeCard(card, index) {
  if (!card || typeof card !== 'object') return null;
  const type = String(card.type || '').trim();
  if (type !== 'profile' && type !== 'link' && type !== 'section') {
    return null;
  }

  const id = clampText(card.id, 64) || `card-${Date.now()}-${index}`;
  const size = VALID_SIZES.has(card.size)
    ? card.size
    : type === 'profile'
      ? '2x2'
      : type === 'section'
        ? '4x1'
        : '2x1';
  const raw = card.data && typeof card.data === 'object' ? card.data : {};

  if (type === 'profile') {
    const rawTags = Array.isArray(raw.tags) ? raw.tags : [];
    const tags = rawTags
      .map((t) => clampText(t, 24))
      .filter(Boolean)
      .slice(0, 8);

    return {
      id,
      type: 'profile',
      size,
      data: {
        name: clampText(raw.name, 50) || '你的昵称',
        role: clampText(raw.role, 50),
        bio: clampText(raw.bio, 260),
        location: clampText(raw.location, 40),
        statusText: clampText(raw.statusText, 36),
        avatar: sanitizeAvatar(raw.avatar),
        avatarEmoji: clampText(raw.avatarEmoji, 8) || '✨',
        accentColor: sanitizeColor(raw.accentColor, '#f97316'),
        cardBg: sanitizeColor(raw.cardBg, ''),
        tags,
      },
    };
  }

  if (type === 'section') {
    return {
      id,
      type: 'section',
      size: '4x1',
      data: {
        title: clampText(raw.title, 50) || '分组标题',
        subtitle: clampText(raw.subtitle, 100),
      },
    };
  }

  // type === 'link'
  const actionType = raw.actionType === 'copy' ? 'copy' : 'url';
  const safeUrl = actionType === 'url' ? sanitizeUrl(raw.url) || '' : '';

  return {
    id,
    type: 'link',
    size,
    data: {
      platform: clampText(raw.platform, 32) || 'website',
      title: clampText(raw.title, 60) || '未命名链接',
      subtitle: clampText(raw.subtitle, 120),
      actionType,
      url: safeUrl,
      copyValue: clampText(raw.copyValue, 120),
      buttonLabel: clampText(raw.buttonLabel, 24),
      icon: sanitizeIconUrl(raw.icon),
      iconEmoji: clampText(raw.iconEmoji, 8),
      accentColor: sanitizeColor(raw.accentColor, '#3b82f6'),
      cardBg: sanitizeColor(raw.cardBg, ''),
    },
  };
}

export function normalizePage(input) {
  const src = input && typeof input === 'object' ? input : {};
  const metaSrc = src.meta && typeof src.meta === 'object' ? src.meta : {};
  const themeSrc = src.theme && typeof src.theme === 'object' ? src.theme : {};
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
