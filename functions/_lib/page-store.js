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
  'clock',
  'map',
  'stats',
  'countdown',
  'music',
  'video',
  'gallery',
  'project',
  'timeline',
  'skills',
  'github',
  'faq',
  'embed',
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

  if (type === 'clock') {
    return {
      ...common,
      data: {
        title: clampText(raw.title, 40) || '上海 · Shanghai',
        timezone: clampText(raw.timezone, 40) || 'Asia/Shanghai',
        format24h: raw.format24h !== false,
        showSeconds: raw.showSeconds !== false,
        statusText: clampText(raw.statusText, 30),
        statusColor: sanitizeColor(raw.statusColor, '#16a34a'),
        accentColor: sanitizeColor(raw.accentColor, '#2563eb'),
        cardBg: sanitizeColor(raw.cardBg, ''),
      },
    };
  }

  if (type === 'map') {
    const mapTheme = raw.mapTheme === 'dark' || raw.mapTheme === 'blueprint' ? raw.mapTheme : 'light';
    return {
      ...common,
      data: {
        title: clampText(raw.title, 40) || '所在城市',
        subtitle: clampText(raw.subtitle, 60),
        lat: Number.isFinite(Number(raw.lat)) ? Number(raw.lat) : 31.23,
        lng: Number.isFinite(Number(raw.lng)) ? Number(raw.lng) : 121.47,
        pinLabel: clampText(raw.pinLabel, 24),
        mapTheme,
        linkUrl: sanitizeUrl(raw.linkUrl) || '',
        accentColor: sanitizeColor(raw.accentColor, '#266df0'),
        cardBg: sanitizeColor(raw.cardBg, ''),
      },
    };
  }

  if (type === 'stats') {
    const items = (Array.isArray(raw.items) ? raw.items : [])
      .slice(0, 4)
      .map((it) => ({
        label: clampText(it?.label, 24) || '指标',
        value: clampText(it?.value, 16) || '0',
        note: clampText(it?.note, 32),
      }));
    return {
      ...common,
      data: {
        title: clampText(raw.title, 40),
        items: items.length > 0 ? items : [{ label: '核心指标', value: '100+', note: '' }],
        accentColor: sanitizeColor(raw.accentColor, '#266df0'),
        cardBg: sanitizeColor(raw.cardBg, ''),
      },
    };
  }

  if (type === 'countdown') {
    return {
      ...common,
      data: {
        title: clampText(raw.title, 50) || '倒计时',
        subtitle: clampText(raw.subtitle, 60),
        mode: raw.mode === 'progress' ? 'progress' : 'countdown',
        targetDate: clampText(raw.targetDate, 16) || '2027-01-01',
        progress: clampNum(raw.progress, 0, 100, 75),
        progressLabel: clampText(raw.progressLabel, 40),
        accentColor: sanitizeColor(raw.accentColor, '#ea580c'),
        cardBg: sanitizeColor(raw.cardBg, ''),
      },
    };
  }

  if (type === 'music') {
    const validPlatforms = new Set(['netease', 'spotify', 'apple', 'podcast', 'custom']);
    return {
      ...common,
      data: {
        title: clampText(raw.title, 60) || '正在听',
        artist: clampText(raw.artist, 60),
        albumCover: sanitizeAvatar(raw.albumCover, 180000),
        platform: validPlatforms.has(raw.platform) ? raw.platform : 'netease',
        listenUrl: sanitizeUrl(raw.listenUrl) || '',
        embedUrl: sanitizeUrl(raw.embedUrl) || '',
        playingLabel: clampText(raw.playingLabel, 24) || 'NOW PLAYING',
        accentColor: sanitizeColor(raw.accentColor, '#e11d48'),
        cardBg: sanitizeColor(raw.cardBg, ''),
      },
    };
  }

  if (type === 'video') {
    return {
      ...common,
      data: {
        title: clampText(raw.title, 60) || '视频展示',
        subtitle: clampText(raw.subtitle, 80),
        videoUrl: clampText(raw.videoUrl, 300),
        posterImage: sanitizeAvatar(raw.posterImage, 220000),
        autoEmbed: raw.autoEmbed !== false,
        cardBg: sanitizeColor(raw.cardBg, ''),
      },
    };
  }

  if (type === 'gallery') {
    const images = (Array.isArray(raw.images) ? raw.images : [])
      .slice(0, 6)
      .map((img) => ({
        url: sanitizeAvatar(img?.url, 180000),
        caption: clampText(img?.caption, 40),
      }))
      .filter((img) => Boolean(img.url));
    return {
      ...common,
      data: {
        title: clampText(raw.title, 50) || '多图照片墙',
        subtitle: clampText(raw.subtitle, 80),
        layout: raw.layout === 'grid' ? 'grid' : 'carousel',
        images,
        cardBg: sanitizeColor(raw.cardBg, ''),
      },
    };
  }

  if (type === 'project') {
    const tags = (Array.isArray(raw.tags) ? raw.tags : [])
      .map((t) => clampText(t, 24))
      .filter(Boolean)
      .slice(0, 6);
    return {
      ...common,
      data: {
        title: clampText(raw.title, 50) || '精选项目',
        badge: clampText(raw.badge, 16),
        description: clampText(raw.description, 200),
        coverImage: sanitizeAvatar(raw.coverImage, 220000),
        tags,
        demoUrl: sanitizeUrl(raw.demoUrl) || '',
        repoUrl: sanitizeUrl(raw.repoUrl) || '',
        demoLabel: clampText(raw.demoLabel, 16) || '在线体验',
        repoLabel: clampText(raw.repoLabel, 16) || '源码',
        accentColor: sanitizeColor(raw.accentColor, '#2563eb'),
        cardBg: sanitizeColor(raw.cardBg, ''),
      },
    };
  }

  if (type === 'timeline') {
    const items = (Array.isArray(raw.items) ? raw.items : [])
      .slice(0, 6)
      .map((it) => ({
        period: clampText(it?.period, 24),
        role: clampText(it?.role, 36) || '角色',
        org: clampText(it?.org, 40),
        detail: clampText(it?.detail, 90),
      }));
    return {
      ...common,
      data: {
        title: clampText(raw.title, 40) || '经历与履历',
        subtitle: clampText(raw.subtitle, 24),
        items,
        accentColor: sanitizeColor(raw.accentColor, '#266df0'),
        cardBg: sanitizeColor(raw.cardBg, ''),
      },
    };
  }

  if (type === 'skills') {
    const items = (Array.isArray(raw.items) ? raw.items : [])
      .slice(0, 10)
      .map((it) => ({
        name: clampText(it?.name, 32) || '技能',
        level: clampNum(it?.level, 0, 100, 80),
      }));
    return {
      ...common,
      data: {
        title: clampText(raw.title, 40) || '技能树',
        subtitle: clampText(raw.subtitle, 24),
        displayMode: raw.displayMode === 'pills' ? 'pills' : 'bars',
        items,
        accentColor: sanitizeColor(raw.accentColor, '#0f766e'),
        cardBg: sanitizeColor(raw.cardBg, ''),
      },
    };
  }

  if (type === 'github') {
    return {
      ...common,
      data: {
        title: clampText(raw.title, 40) || 'GitHub',
        username: clampText(raw.username, 40) || 'github',
        tagline: clampText(raw.tagline, 60),
        starsText: clampText(raw.starsText, 24),
        reposText: clampText(raw.reposText, 24),
        highlightRepo: clampText(raw.highlightRepo, 40),
        showHeatmap: raw.showHeatmap !== false,
        accentColor: sanitizeColor(raw.accentColor, '#16a34a'),
        cardBg: sanitizeColor(raw.cardBg, ''),
      },
    };
  }

  if (type === 'faq') {
    const items = (Array.isArray(raw.items) ? raw.items : [])
      .slice(0, 6)
      .map((it) => ({
        question: clampText(it?.question, 50) || '条目',
        answer: clampText(it?.answer, 180),
        price: clampText(it?.price, 20),
        tag: clampText(it?.tag, 12),
      }));
    const rawCta = clampText(raw.ctaUrl, 200);
    const safeCta = rawCta.startsWith('mailto:') ? rawCta : sanitizeUrl(rawCta) || '';
    return {
      ...common,
      data: {
        title: clampText(raw.title, 40) || '服务与问答',
        mode: raw.mode === 'faq' ? 'faq' : 'pricing',
        items,
        ctaLabel: clampText(raw.ctaLabel, 24),
        ctaUrl: safeCta,
        accentColor: sanitizeColor(raw.accentColor, '#7c3aed'),
        cardBg: sanitizeColor(raw.cardBg, ''),
      },
    };
  }

  if (type === 'embed') {
    const rawUrl = sanitizeUrl(raw.embedUrl) || '';
    const safeEmbed = rawUrl.startsWith('https://') ? rawUrl : '';
    return {
      ...common,
      data: {
        title: clampText(raw.title, 50) || '嵌入组件',
        embedUrl: safeEmbed,
        showHeader: raw.showHeader !== false,
        cardBg: sanitizeColor(raw.cardBg, ''),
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
