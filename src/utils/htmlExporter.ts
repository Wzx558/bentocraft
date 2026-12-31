import {
  buildPatternBackground,
  DEFAULT_CANVAS_BG,
  RADIUS_PRESETS,
  resolveFontFamily,
  THEME_PRESETS,
} from '../data/themes';
import { findPlatformPreset } from '../data/platforms';
import { findCuratedIcon } from '../data/icons';
import { CANVAS_BASE_WIDTH, computeCanvasHeight, ensurePageDocument } from './layout';
import { parseVideoEmbedUrl } from '../cards/widgets/MediaWidgetCards';
import type {
  CardItem,
  CardStyleId,
  HoverEffectId,
  ImageCardItem,
  LinkCardItem,
  NoteCardItem,
  PageDocument,
  ProfileCardItem,
  QrCodeCardItem,
  SectionCardItem,
  SpacerCardItem,
} from '../types/page';

function escapeHtml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isDarkHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.48;
}

function buildBoxPositionStyle(card: CardItem, isFree: boolean, index: number): string {
  if (!isFree) return '';
  return `position:absolute;left:${Math.round(card.x ?? 24)}px;top:${Math.round(card.y ?? 24)}px;width:${Math.round(card.w ?? 260)}px;height:${Math.round(card.h ?? 160)}px;z-index:${index + 1};`;
}

function buildSurfaceCustomStyle(
  card: CardItem,
  cardStyle: CardStyleId,
  isFree: boolean,
  index: number
): string {
  const parts: string[] = [];
  const pos = buildBoxPositionStyle(card, isFree, index);
  if (pos) parts.push(pos);

  const customBg = card.type !== 'section' && card.type !== 'spacer' ? card.data.cardBg || '' : '';
  if (customBg && cardStyle !== 'wireframe') {
    const dark = isDarkHex(customBg);
    parts.push(`background:${escapeHtml(customBg)};`);
    if (!card.textColor) {
      parts.push(
        dark
          ? 'color:#f7f8f9;--card-sub:#a6adb9;--card-chip-bg:rgba(255,255,255,0.12);--card-chip-text:#f1f5f9;'
          : 'color:#131517;--card-sub:#525866;--card-chip-bg:#f4f5f7;--card-chip-text:#131517;'
      );
    }
  }
  if (card.borderColor) {
    parts.push(`border-color:${escapeHtml(card.borderColor)};`);
  }
  if (card.textColor) {
    parts.push(`color:${escapeHtml(card.textColor)};--card-sub:${escapeHtml(card.textColor)};`);
  }
  return parts.length > 0 ? ` style="${parts.join('')}"` : '';
}

function shapeClass(card: CardItem): string {
  return card.shape === 'circle'
    ? 'shape-circle'
    : card.shape === 'pill'
      ? 'shape-pill'
      : 'shape-rect';
}

function spanClass(card: CardItem, isFree: boolean): string {
  if (isFree) return '';
  if (card.type === 'section') {
    return card.size === '2x1' ? 'span-section-2x1' : 'span-section';
  }
  return `span-${card.size}`;
}

function renderProfileCardHtml(
  card: ProfileCardItem,
  cardStyle: CardStyleId,
  isFree: boolean,
  index: number
): string {
  const d = card.data;
  const isCircle = card.shape === 'circle';
  const centered = isCircle || card.align === 'center';
  const isWide = !isCircle && !centered && (card.size === '4x1' || card.size === '3x1' || card.size === '2x1');
  const hasCover = Boolean(d.coverImage);
  const initials = (d.avatarEmoji || d.name.slice(0, 2) || 'ME').slice(0, 2).toUpperCase();
  const avatarHtml = d.avatar
    ? `<img src="${escapeHtml(d.avatar)}" alt="${escapeHtml(d.name)}" class="avatar-img ${isCircle ? 'is-round' : ''}" />`
    : `<div class="avatar-mono ${isCircle ? 'is-round' : ''}" style="background:${escapeHtml(d.accentColor || '#141517')}">${escapeHtml(initials)}</div>`;

  const tagsHtml =
    d.showTags !== false
      ? (d.tags || [])
          .filter(Boolean)
          .slice(0, isCircle ? 2 : 6)
          .map((tag) => `<span class="chip">${escapeHtml(tag)}</span>`)
          .join('')
      : '';

  const coverHtml = hasCover
    ? `<img src="${escapeHtml(d.coverImage!)}" alt="" class="card-cover-img" /><div class="card-cover-scrim"></div>`
    : '';

  return `
    <article class="card style-${cardStyle} ${shapeClass(card)} ${spanClass(card, isFree)} profile-card ${isWide ? 'is-horizontal' : ''} ${centered ? 'is-centered' : ''} ${hasCover ? 'has-cover' : ''}"${buildSurfaceCustomStyle(card, cardStyle, isFree, index)}>
      ${coverHtml}
      <div class="profile-top z-content">
        ${avatarHtml}
        ${
          !isWide && !isCircle
            ? `<div class="profile-head-meta">
                ${d.showStatus !== false && d.statusText ? `<span class="status-pill"><i class="dot"></i>${escapeHtml(d.statusText)}</span>` : ''}
                ${d.location ? `<span class="loc-text">${escapeHtml(d.location)}</span>` : ''}
              </div>`
            : ''
        }
      </div>
      <div class="profile-body z-content">
        <h2>${escapeHtml(d.name)}</h2>
        ${d.role ? `<p class="role">${escapeHtml(d.role)}</p>` : ''}
        ${d.showBio !== false && d.bio ? `<p class="bio">${escapeHtml(d.bio)}</p>` : ''}
        ${tagsHtml ? `<div class="chips">${tagsHtml}</div>` : ''}
      </div>
    </article>`;
}

function renderLinkCardHtml(
  card: LinkCardItem,
  cardStyle: CardStyleId,
  hoverEffect: HoverEffectId,
  isFree: boolean,
  index: number
): string {
  const d = card.data;
  const preset = findPlatformPreset(d.platform);
  const isCircle = card.shape === 'circle';
  const centered = isCircle || card.align === 'center';
  const hasCover = Boolean(d.coverImage);
  const accent = escapeHtml(d.accentColor || preset?.accentColor || '#141517');
  const iconMode = d.iconMode || (d.icon ? 'image' : 'monogram');
  const mono = escapeHtml((d.iconEmoji || preset?.monogram || 'WEB').slice(0, 3).toUpperCase());
  const curated = findCuratedIcon(d.lucideIcon);

  let iconHtml = `<span class="link-icon-mono ${isCircle ? 'is-round' : ''}" style="background:${accent}">${mono}</span>`;
  if (iconMode === 'image' && d.icon) {
    iconHtml = `<img src="${escapeHtml(d.icon)}" alt="" class="link-icon-img ${isCircle ? 'is-round' : ''}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'" /><span class="link-icon-mono ${isCircle ? 'is-round' : ''}" style="display:none;background:${accent}">${mono}</span>`;
  } else if (iconMode === 'lucide' && curated) {
    iconHtml = `<span class="link-icon-mono ${isCircle ? 'is-round' : ''}" style="background:${accent}">${escapeHtml(curated.symbol)}</span>`;
  } else if (iconMode === 'emoji') {
    iconHtml = `<span class="link-icon-emoji ${isCircle ? 'is-round' : ''}">${escapeHtml(d.iconEmoji || '✨')}</span>`;
  }

  const isCompact = !isCircle && card.size === '1x1';
  const btnText = escapeHtml(
    d.buttonLabel || (d.actionType === 'copy' ? '复制' : d.actionType === 'modal' ? '详情' : '访问')
  );
  const glyph = d.actionType === 'copy' ? '⎘' : d.actionType === 'modal' ? '◉' : '↗';
  const actionPill =
    d.showButton !== false
      ? `<span class="action-pill ${isCircle ? 'is-round' : ''}">${isCompact && !isCircle ? glyph : btnText + ' ' + glyph}</span>`
      : '';

  const coverHtml = hasCover
    ? `<img src="${escapeHtml(d.coverImage!)}" alt="" class="card-cover-img" /><div class="card-cover-scrim"></div>`
    : '';

  const inner = `
    ${coverHtml}
    <div class="link-top z-content">
      <div class="link-icon-box">${iconHtml}</div>
      ${!centered ? actionPill : ''}
    </div>
    <div class="link-content z-content">
      <h3>${escapeHtml(d.title)}</h3>
      ${d.showSubtitle !== false && d.subtitle ? `<p class="link-sub">${escapeHtml(d.subtitle)}</p>` : ''}
      ${d.actionType === 'copy' && d.copyValue && !isCompact && !isCircle ? `<div class="copy-preview">${escapeHtml(d.copyValue)}</div>` : ''}
      ${centered && actionPill ? `<div style="margin-top:4px">${actionPill}</div>` : ''}
    </div>`;

  const baseCls = `card card-interactive hover-${hoverEffect} style-${cardStyle} ${shapeClass(card)} ${spanClass(card, isFree)} link-card ${centered ? 'is-centered' : ''} ${hasCover ? 'has-cover' : ''}`;
  const styleAttr = buildSurfaceCustomStyle(card, cardStyle, isFree, index);

  if (d.actionType === 'copy') {
    return `<button type="button" class="${baseCls}" data-copy="${escapeHtml(d.copyValue || d.title)}"${styleAttr}>${inner}</button>`;
  }

  if (d.actionType === 'modal') {
    const payload = escapeHtml(
      JSON.stringify({
        kind: 'detail',
        title: d.modalTitle || d.title || '详情',
        subtitle: d.subtitle || '',
        body: d.modalBody || '',
        image: d.modalImage || d.coverImage || '',
        copyText: d.copyValue || '',
        linkUrl: d.url || '',
      })
    );
    return `<button type="button" class="${baseCls}" data-modal="${payload}"${styleAttr}>${inner}</button>`;
  }

  const href = d.url ? escapeHtml(d.url) : '#';
  return `<a class="${baseCls}" href="${href}" target="_blank" rel="noopener noreferrer"${styleAttr}>${inner}</a>`;
}

function renderImageCardHtml(
  card: ImageCardItem,
  cardStyle: CardStyleId,
  hoverEffect: HoverEffectId,
  isFree: boolean,
  index: number
): string {
  const d = card.data;
  const centered = card.shape === 'circle' || card.align === 'center';
  const styleAttr = buildSurfaceCustomStyle(card, cardStyle, isFree, index);
  const cls = `card ${d.actionType !== 'none' && d.image ? `card-interactive hover-${hoverEffect}` : ''} style-${cardStyle} ${shapeClass(card)} ${spanClass(card, isFree)} image-card`;

  if (!d.image) {
    return `<div class="${cls}"${styleAttr}><div class="empty-img">${escapeHtml(d.title || '作品图片')}</div></div>`;
  }

  const captionHtml =
    d.showCaption && (d.title || d.caption)
      ? `<div class="img-caption ${centered ? 'is-centered' : ''}"><h3>${escapeHtml(d.title)}</h3>${d.caption ? `<p>${escapeHtml(d.caption)}</p>` : ''}</div>`
      : '';
  const body = `<img src="${escapeHtml(d.image)}" alt="${escapeHtml(d.title)}" class="gallery-img ${d.fit === 'contain' ? 'fit-contain' : 'fit-cover'}" />${captionHtml}`;

  if (d.actionType === 'url' && d.linkUrl) {
    return `<a class="${cls}" href="${escapeHtml(d.linkUrl)}" target="_blank" rel="noopener noreferrer"${styleAttr}>${body}</a>`;
  }

  if (d.actionType === 'lightbox') {
    const payload = escapeHtml(
      JSON.stringify({
        kind: 'image',
        title: d.title || '作品预览',
        subtitle: d.caption || '',
        image: d.image,
        linkUrl: d.linkUrl || '',
      })
    );
    return `<button type="button" class="${cls}" data-modal="${payload}"${styleAttr}>${body}</button>`;
  }

  return `<article class="${cls}"${styleAttr}>${body}</article>`;
}

function renderNoteCardHtml(
  card: NoteCardItem,
  cardStyle: CardStyleId,
  isFree: boolean,
  index: number
): string {
  const d = card.data;
  const centered = card.shape === 'circle' || card.align === 'center';
  const lines = (d.content || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join('');

  return `
    <article class="card style-${cardStyle} ${shapeClass(card)} ${spanClass(card, isFree)} note-card ${centered ? 'is-centered' : ''}"${buildSurfaceCustomStyle(card, cardStyle, isFree, index)}>
      ${d.kicker ? `<span class="note-kicker">${escapeHtml(d.kicker)}</span>` : ''}
      <div class="note-body">
        ${d.title ? `<h3 class="${d.highlight ? 'is-big' : ''}">${escapeHtml(d.title)}</h3>` : ''}
        ${lines ? `<div class="note-lines">${lines}</div>` : ''}
      </div>
    </article>`;
}

function renderQrCodeCardHtml(
  card: QrCodeCardItem,
  cardStyle: CardStyleId,
  hoverEffect: HoverEffectId,
  isFree: boolean,
  index: number
): string {
  const d = card.data;
  const isCircle = card.shape === 'circle';
  const centered = isCircle || card.align === 'center';
  const isWide = !isCircle && (card.size === '2x1' || card.size === '3x1' || card.size === '4x1');
  const payload = escapeHtml(
    JSON.stringify({
      kind: 'qrcode',
      title: d.title || '扫码联系',
      subtitle: d.subtitle || '',
      image: d.qrImage || '',
      copyText: d.accountText || '',
    })
  );
  const thumb = d.qrImage
    ? `<div class="qr-thumb"><img src="${escapeHtml(d.qrImage)}" alt="${escapeHtml(d.title)}" /></div>`
    : `<div class="qr-thumb qr-empty">QR</div>`;

  return `
    <button type="button" class="card card-interactive hover-${hoverEffect} style-${cardStyle} ${shapeClass(card)} ${spanClass(card, isFree)} qr-card ${isWide ? 'is-wide' : ''} ${centered ? 'is-centered' : ''}" data-modal="${payload}"${buildSurfaceCustomStyle(card, cardStyle, isFree, index)}>
      <div class="qr-info">
        <span class="qr-kicker">QR CODE</span>
        <h3>${escapeHtml(d.title || '微信二维码')}</h3>
        ${d.subtitle && !isCircle ? `<p>${escapeHtml(d.subtitle)}</p>` : ''}
        <span class="action-pill">${escapeHtml(d.buttonLabel || '点击扫码')} ⊞</span>
      </div>
      ${thumb}
    </button>`;
}

function renderSpacerCardHtml(card: SpacerCardItem, isFree: boolean, index: number): string {
  if (isFree) {
    return `<div class="spacer-card" style="${buildBoxPositionStyle(card, true, index)}" aria-hidden="true"></div>`;
  }
  return `<div class="spacer-card ${spanClass(card, false)}" aria-hidden="true"></div>`;
}

function renderSectionCardHtml(card: SectionCardItem, isFree: boolean, index: number): string {
  const centered = card.align === 'center';
  const style = `${buildBoxPositionStyle(card, isFree, index)}${card.textColor ? `color:${escapeHtml(card.textColor)};` : ''}`;
  return `
    <div class="section-header ${spanClass(card, isFree)} ${centered ? 'is-centered' : ''}"${style ? ` style="${style}"` : ''}>
      <div class="sec-title-row"><i class="sec-sq"></i><h2>${escapeHtml(card.data.title)}</h2></div>
      ${card.data.subtitle ? `<p>${escapeHtml(card.data.subtitle)}</p>` : ''}
    </div>`;
}

function renderWidgetCardHtml(
  card: CardItem,
  cardStyle: CardStyleId,
  hoverEffect: HoverEffectId,
  isFree: boolean,
  index: number
): string {
  const styleAttr = buildSurfaceCustomStyle(card, cardStyle, isFree, index);
  const baseCls = `card style-${cardStyle} ${shapeClass(card)} ${spanClass(card, isFree)} widget-card`;

  if (card.type === 'clock') {
    const d = card.data;
    return `
      <article class="${baseCls}"${styleAttr}>
        <div class="w-head"><span class="w-kicker">⏱ ${escapeHtml(d.title)}</span>${d.statusText ? `<span class="w-pill"><i class="w-dot" style="background:${escapeHtml(d.statusColor || '#16a34a')}"></i>${escapeHtml(d.statusText)}</span>` : ''}</div>
        <div class="w-clock-time" data-clock-tz="${escapeHtml(d.timezone)}" data-clock-24="${d.format24h ? '1' : '0'}" data-clock-sec="${d.showSeconds ? '1' : '0'}">--:--</div>
        <div class="w-sub">${escapeHtml(d.timezone)}</div>
      </article>`;
  }

  if (card.type === 'map') {
    const d = card.data;
    const bg = d.mapTheme === 'dark' ? '#0f172a' : d.mapTheme === 'blueprint' ? '#102a5c' : '#eef3f8';
    const fg = d.mapTheme === 'light' ? '#0f172a' : '#f8fafc';
    const href = escapeHtml(d.linkUrl || `https://maps.google.com/?q=${d.lat},${d.lng}`);
    return `
      <a class="${baseCls} card-interactive hover-${hoverEffect}" href="${href}" target="_blank" rel="noopener noreferrer" style="${buildBoxPositionStyle(card, isFree, index)}background:${bg};color:${fg};justify-content:space-between;">
        <span class="w-pill" style="align-self:flex-start;background:rgba(255,255,255,0.16);color:${fg}">📍 ${escapeHtml(d.pinLabel || 'LOCATION')}</span>
        <div style="text-align:center;font-size:28px">📍</div>
        <div><strong style="font-size:14px">${escapeHtml(d.title)}</strong>${d.subtitle ? `<div style="font-size:11px;opacity:0.75;font-family:monospace">${escapeHtml(d.subtitle)}</div>` : ''}</div>
      </a>`;
  }

  if (card.type === 'stats') {
    const d = card.data;
    const items = (d.items || []).slice(0, 4).map((it, i) =>
      `<div class="w-stat-box"><div class="w-stat-val" style="${i === 0 ? `color:${escapeHtml(d.accentColor || '#266df0')}` : ''}">${escapeHtml(it.value)}</div><div class="w-stat-lbl">${escapeHtml(it.label)}</div>${it.note ? `<div class="w-sub">${escapeHtml(it.note)}</div>` : ''}</div>`
    ).join('');
    return `
      <article class="${baseCls}"${styleAttr}>
        ${d.title ? `<div class="w-kicker">${escapeHtml(d.title)}</div>` : ''}
        <div class="w-stat-grid">${items}</div>
      </article>`;
  }

  if (card.type === 'countdown') {
    const d = card.data;
    const pct = Math.max(0, Math.min(100, Number(d.progress) || 0));
    const accent = escapeHtml(d.accentColor || '#ea580c');
    const body = d.mode === 'progress'
      ? `<div class="w-bar-track"><div class="w-bar-fill" style="width:${pct}%;background:${accent}"></div></div><div class="w-head"><span class="w-sub">${escapeHtml(d.progressLabel || `${pct}%`)}</span><span class="w-kicker">${pct}%</span></div>`
      : `<div class="w-cd-grid" data-countdown="${escapeHtml(d.targetDate)}" data-accent="${accent}"></div>`;
    return `
      <article class="${baseCls}"${styleAttr}>
        <div><div class="w-title">${escapeHtml(d.title)}</div>${d.subtitle ? `<div class="w-sub">${escapeHtml(d.subtitle)}</div>` : ''}</div>
        ${body}
      </article>`;
  }

  if (card.type === 'music') {
    const d = card.data;
    const accent = escapeHtml(d.accentColor || '#e11d48');
    const cover = d.albumCover
      ? `<img src="${escapeHtml(d.albumCover)}" alt="${escapeHtml(d.title)}" class="w-vinyl-img" />`
      : `<div class="w-vinyl-disc" style="background:radial-gradient(circle,#111 26%,${accent} 28%,#18181b 65%)"></div>`;
    const tag = d.listenUrl ? 'a' : 'article';
    const extra = d.listenUrl ? ` href="${escapeHtml(d.listenUrl)}" target="_blank" rel="noopener noreferrer"` : '';
    return `
      <${tag} class="${baseCls} ${d.listenUrl ? `card-interactive hover-${hoverEffect}` : ''}"${extra}${styleAttr} style="flex-direction:row;align-items:center;gap:14px;">
        ${cover}
        <div style="min-width:0;flex:1"><div class="w-kicker" style="color:${accent}">♫ ${escapeHtml(d.playingLabel || 'NOW PLAYING')}</div><div class="w-title">${escapeHtml(d.title)}</div><div class="w-sub">${escapeHtml(d.artist)}</div></div>
      </${tag}>`;
  }

  if (card.type === 'video') {
    const d = card.data;
    const parsed = parseVideoEmbedUrl(d.videoUrl);
    if (d.autoEmbed && (parsed.provider === 'bilibili' || parsed.provider === 'youtube')) {
      return `
        <article class="${baseCls}" style="${buildBoxPositionStyle(card, isFree, index)}padding:0;overflow:hidden;">
          <iframe src="${escapeHtml(parsed.embedUrl)}" title="${escapeHtml(d.title)}" style="width:100%;height:100%;border:0;min-height:180px" allowfullscreen loading="lazy"></iframe>
        </article>`;
    }
    const href = escapeHtml(d.videoUrl || '#');
    return `
      <a class="${baseCls} card-interactive hover-${hoverEffect}" href="${href}" target="_blank" rel="noopener noreferrer" style="${buildBoxPositionStyle(card, isFree, index)}background:#131517;color:#fff;justify-content:space-between;">
        <span class="w-kicker" style="color:#fff">▶ VIDEO</span>
        <div><div class="w-title" style="color:#fff">${escapeHtml(d.title)}</div><div class="w-sub" style="color:rgba(255,255,255,0.72)">${escapeHtml(d.subtitle)}</div></div>
      </a>`;
  }

  if (card.type === 'gallery') {
    const d = card.data;
    const imgs = (d.images || []).filter((i) => i.url);
    const gridHtml = imgs.slice(0, 4).map((im) => {
      const payload = escapeHtml(JSON.stringify({ kind: 'image', title: im.caption || d.title, image: im.url }));
      return `<button type="button" class="w-gal-item" data-modal="${payload}"><img src="${escapeHtml(im.url)}" alt="${escapeHtml(im.caption || d.title)}" /></button>`;
    }).join('');
    return `
      <article class="${baseCls}"${styleAttr}>
        <div class="w-head"><span class="w-title">${escapeHtml(d.title)}</span><span class="w-kicker">${imgs.length} PHOTOS</span></div>
        <div class="w-gal-grid">${gridHtml || '<div class="w-sub">暂无图片</div>'}</div>
      </article>`;
  }

  if (card.type === 'project') {
    const d = card.data;
    const accent = escapeHtml(d.accentColor || '#2563eb');
    const tags = (d.tags || []).slice(0, 5).map((t) => `<span class="chip">${escapeHtml(t)}</span>`).join('');
    return `
      <article class="${baseCls}"${styleAttr} style="padding:0;overflow:hidden;">
        ${d.coverImage ? `<img src="${escapeHtml(d.coverImage)}" alt="${escapeHtml(d.title)}" style="width:100%;height:120px;object-fit:cover;display:block" />` : ''}
        <div style="padding:14px 16px;display:flex;flex-direction:column;gap:8px;flex:1">
          <div class="w-head"><span class="w-title">${escapeHtml(d.title)}</span>${d.badge ? `<span class="w-pill" style="color:${accent}">${escapeHtml(d.badge)}</span>` : ''}</div>
          ${d.description ? `<div class="w-sub" style="line-height:1.5">${escapeHtml(d.description)}</div>` : ''}
          ${tags ? `<div class="chips">${tags}</div>` : ''}
          <div style="display:flex;gap:8px;margin-top:auto">
            ${d.demoUrl ? `<a href="${escapeHtml(d.demoUrl)}" target="_blank" rel="noopener noreferrer" class="w-btn" style="background:${accent};color:#fff">${escapeHtml(d.demoLabel || '在线体验')} ↗</a>` : ''}
            ${d.repoUrl ? `<a href="${escapeHtml(d.repoUrl)}" target="_blank" rel="noopener noreferrer" class="w-btn outline">${escapeHtml(d.repoLabel || '源码')}</a>` : ''}
          </div>
        </div>
      </article>`;
  }

  if (card.type === 'timeline') {
    const d = card.data;
    const accent = escapeHtml(d.accentColor || '#266df0');
    const rows = (d.items || []).map((it) =>
      `<div class="w-tl-row"><div class="w-head"><strong style="font-size:12.5px">${escapeHtml(it.role)}</strong><span class="w-kicker">${escapeHtml(it.period)}</span></div><div style="font-size:11.5px;color:${accent};font-weight:500">${escapeHtml(it.org)}</div>${it.detail ? `<div class="w-sub">${escapeHtml(it.detail)}</div>` : ''}</div>`
    ).join('');
    return `
      <article class="${baseCls}"${styleAttr}>
        <div class="w-head"><span class="w-title">${escapeHtml(d.title)}</span><span class="w-kicker">${escapeHtml(d.subtitle || '')}</span></div>
        <div class="w-list">${rows}</div>
      </article>`;
  }

  if (card.type === 'skills') {
    const d = card.data;
    const accent = escapeHtml(d.accentColor || '#0f766e');
    const rows = d.displayMode === 'pills'
      ? `<div class="chips">${(d.items || []).map((s) => `<span class="chip">${escapeHtml(s.name)} ${s.level}%</span>`).join('')}</div>`
      : `<div class="w-list">${(d.items || []).map((s) => `<div><div class="w-head"><span style="font-size:12px;font-weight:500">${escapeHtml(s.name)}</span><span class="w-kicker" style="color:${accent}">${s.level}%</span></div><div class="w-bar-track" style="height:6px;margin-top:4px"><div class="w-bar-fill" style="width:${s.level}%;background:${accent}"></div></div></div>`).join('')}</div>`;
    return `
      <article class="${baseCls}"${styleAttr}>
        <div class="w-head"><span class="w-title">${escapeHtml(d.title)}</span><span class="w-kicker">${escapeHtml(d.subtitle || '')}</span></div>
        ${rows}
      </article>`;
  }

  if (card.type === 'github') {
    const d = card.data;
    const accent = escapeHtml(d.accentColor || '#16a34a');
    const user = (d.username || 'github').replace(/^@/, '');
    const cells = Array.from({ length: 48 }, (_, i) => {
      const op = [0.1, 0.3, 0.55, 0.8, 1][(i * 7 + user.length) % 5];
      return `<span style="aspect-ratio:1;border-radius:3px;background:${accent};opacity:${op}"></span>`;
    }).join('');
    return `
      <a class="${baseCls} card-interactive hover-${hoverEffect}" href="https://github.com/${encodeURIComponent(user)}" target="_blank" rel="noopener noreferrer"${styleAttr}>
        <div class="w-head"><span class="w-title">@${escapeHtml(user)}</span><span class="w-kicker">GITHUB ↗</span></div>
        ${d.tagline ? `<div class="w-sub">${escapeHtml(d.tagline)}</div>` : ''}
        ${d.showHeatmap ? `<div style="display:grid;grid-template-columns:repeat(12,1fr);gap:3px;margin:4px 0">${cells}</div>` : ''}
        <div class="chips">${d.starsText ? `<span class="chip">★ ${escapeHtml(d.starsText)}</span>` : ''}${d.reposText ? `<span class="chip">${escapeHtml(d.reposText)}</span>` : ''}</div>
      </a>`;
  }

  if (card.type === 'faq') {
    const d = card.data;
    const accent = escapeHtml(d.accentColor || '#7c3aed');
    const rows = (d.items || []).map((it, i) =>
      d.mode === 'faq'
        ? `<details class="w-faq-item"${i === 0 ? ' open' : ''}><summary>${escapeHtml(it.question)}</summary><p>${escapeHtml(it.answer)}</p></details>`
        : `<div class="w-faq-item"><div class="w-head"><strong style="font-size:12px">${escapeHtml(it.question)}</strong><span style="font-size:12px;font-weight:700;color:${accent};font-family:monospace">${escapeHtml(it.price || '')}</span></div>${it.answer ? `<p>${escapeHtml(it.answer)}</p>` : ''}</div>`
    ).join('');
    return `
      <article class="${baseCls}"${styleAttr}>
        <div class="w-head"><span class="w-title">${escapeHtml(d.title)}</span><span class="w-kicker" style="color:${accent}">${d.mode === 'pricing' ? 'PRICING' : 'FAQ'}</span></div>
        <div class="w-list">${rows}</div>
        ${d.ctaLabel && d.ctaUrl ? `<a href="${escapeHtml(d.ctaUrl)}" target="_blank" rel="noopener noreferrer" class="w-btn" style="background:${accent};color:#fff;justify-content:center;margin-top:auto">${escapeHtml(d.ctaLabel)} ↗</a>` : ''}
      </article>`;
  }

  if (card.type === 'embed') {
    const d = card.data;
    const safeUrl = /^https:\/\//i.test((d.embedUrl || '').trim()) ? d.embedUrl.trim() : '';
    return `
      <article class="${baseCls}" style="${buildBoxPositionStyle(card, isFree, index)}padding:0;overflow:hidden;">
        ${d.showHeader ? `<div style="padding:8px 12px;border-bottom:1px solid var(--card-border);font-size:12px;font-weight:600">${escapeHtml(d.title)}</div>` : ''}
        ${safeUrl ? `<iframe src="${escapeHtml(safeUrl)}" title="${escapeHtml(d.title)}" style="width:100%;flex:1;border:0;min-height:160px" sandbox="allow-scripts allow-same-origin allow-forms allow-popups" loading="lazy"></iframe>` : `<div style="padding:20px;text-align:center" class="w-sub">未配置嵌入地址</div>`}
      </article>`;
  }

  return '';
}

function renderCardHtml(
  card: CardItem,
  cardStyle: CardStyleId,
  hoverEffect: HoverEffectId,
  isFree: boolean,
  index: number
): string {
  switch (card.type) {
    case 'profile':
      return renderProfileCardHtml(card, cardStyle, isFree, index);
    case 'image':
      return renderImageCardHtml(card, cardStyle, hoverEffect, isFree, index);
    case 'note':
      return renderNoteCardHtml(card, cardStyle, isFree, index);
    case 'qrcode':
      return renderQrCodeCardHtml(card, cardStyle, hoverEffect, isFree, index);
    case 'spacer':
      return renderSpacerCardHtml(card, isFree, index);
    case 'section':
      return renderSectionCardHtml(card, isFree, index);
    case 'clock':
    case 'map':
    case 'stats':
    case 'countdown':
    case 'music':
    case 'video':
    case 'gallery':
    case 'project':
    case 'timeline':
    case 'skills':
    case 'github':
    case 'faq':
    case 'embed':
      return renderWidgetCardHtml(card, cardStyle, hoverEffect, isFree, index);
    case 'link':
    default:
      return renderLinkCardHtml(card, cardStyle, hoverEffect, isFree, index);
  }
}

export function buildStandaloneHtml(rawPage: PageDocument): string {
  const page = ensurePageDocument(rawPage);
  const theme = THEME_PRESETS[page.theme.preset] || THEME_PRESETS.cream;
  const radius = (RADIUS_PRESETS[page.theme.radius] || RADIUS_PRESETS.rounded).value;
  const cardStyle: CardStyleId = page.theme.cardStyle || 'solid';
  const hoverEffect: HoverEffectId = page.theme.hoverEffect || 'lift';
  const isFree = page.theme.layoutMode === 'free';
  const fontFamily = resolveFontFamily(page.theme.fontStyle);
  const bg = { ...DEFAULT_CANVAS_BG, ...(page.theme.canvasBg || {}) };
  const pattern = page.theme.pattern ?? (page.theme.preset === 'cream' ? 'dots' : 'none');

  let effectiveDark = theme.isDark;
  if (bg.mode === 'color' && bg.color) effectiveDark = isDarkHex(bg.color);
  else if (bg.mode === 'gradient' && bg.gradient) {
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
  } else if (bg.mode === 'theme' && theme.vars.pageBgImage !== 'none' && pattern === 'none') {
    bgLayers.push(theme.vars.pageBgImage);
    bgSizes.push(page.theme.preset === 'cream' ? '18px 18px' : '100% 100%');
  }

  const pageBgColor = bg.mode === 'color' && bg.color ? bg.color : theme.vars.pageBg;
  const wireInk = effectiveDark ? '#ffffff' : '#111315';
  const glassBg = effectiveDark ? 'rgba(22,26,34,0.56)' : 'rgba(255,255,255,0.58)';
  const glassBorder = effectiveDark ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.65)';
  const canvasHeight = computeCanvasHeight(page.cards);
  const cardsHtml = page.cards
    .map((card, i) => renderCardHtml(card, cardStyle, hoverEffect, isFree, i))
    .join('\n');

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(page.meta.pageTitle || '我的个人主页')}</title>
  <meta name="description" content="${escapeHtml(page.meta.pageDescription || '')}" />
  <style>
    :root {
      --page-bg: ${pageBgColor};
      --card-bg: ${theme.vars.cardBg};
      --card-border: ${theme.vars.cardBorder};
      --card-shadow: ${theme.vars.cardShadow};
      --text-primary: ${effectiveDark && bg.mode !== 'theme' ? '#f7f8f9' : theme.vars.textPrimary};
      --card-sub: ${effectiveDark && bg.mode !== 'theme' ? 'rgba(247,248,249,0.78)' : theme.vars.textSecondary};
      --text-muted: ${effectiveDark && bg.mode !== 'theme' ? 'rgba(247,248,249,0.58)' : theme.vars.textMuted};
      --card-chip-bg: ${effectiveDark ? 'rgba(255,255,255,0.1)' : theme.vars.chipBg};
      --card-chip-text: ${effectiveDark ? '#f1f5f9' : theme.vars.chipText};
      --wire-ink: ${wireInk};
      --glass-bg: ${glassBg};
      --glass-border: ${glassBorder};
      --accent: ${theme.vars.accent};
      --radius: ${radius};
      --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      font-family: ${fontFamily};
      font-variant-numeric: tabular-nums;
      background-color: var(--page-bg);
      background-image: ${bgLayers.length ? bgLayers.join(', ') : 'none'};
      ${bgSizes.length ? `background-size: ${bgSizes.join(', ')};` : ''}
      ${bg.mode === 'image' ? 'background-position: center; background-attachment: fixed;' : ''}
      color: var(--text-primary);
      -webkit-font-smoothing: antialiased;
      padding: 40px 16px 64px;
    }
    .container { max-width: ${CANVAS_BASE_WIDTH}px; margin: 0 auto; }
    .grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      grid-auto-rows: 74px;
      grid-auto-flow: dense;
      gap: 12px;
    }
    #stage-wrap { margin: 0 auto; position: relative; }
    #stage { position: relative; width: ${CANVAS_BASE_WIDTH}px; height: ${canvasHeight}px; transform-origin: top left; }
    .card {
      position: relative;
      display: flex; flex-direction: column; justify-content: space-between;
      text-align: left; text-decoration: none; color: inherit; font: inherit;
      padding: 18px; overflow: hidden;
      transition: transform 0.17s cubic-bezier(0.16,1,0.3,1), box-shadow 0.17s ease, border-color 0.17s ease;
    }
    .style-solid { background: var(--card-bg); border: 1px solid var(--card-border); box-shadow: var(--card-shadow); }
    .style-wireframe { background: transparent !important; border: 1.5px solid var(--wire-ink); box-shadow: none !important; }
    .style-glass { background: var(--glass-bg); backdrop-filter: blur(18px) saturate(140%); -webkit-backdrop-filter: blur(18px) saturate(140%); border: 1px solid var(--glass-border); box-shadow: 0 8px 28px -12px rgba(15,23,42,0.16); }
    .style-brutal { background: var(--card-bg); border: 2px solid var(--wire-ink); box-shadow: 4px 4px 0 var(--wire-ink); }
    .shape-rect { border-radius: var(--radius); }
    .shape-pill { border-radius: 28px; }
    .shape-circle { border-radius: 9999px; }
    .card-interactive { cursor: pointer; }
    .card-interactive.hover-lift:hover { transform: translateY(-3px); box-shadow: 0 12px 26px -10px rgba(16,24,40,0.15); }
    .card-interactive.hover-tilt:hover { transform: translateY(-2px) rotate(-0.65deg) scale(1.012); }
    .card-interactive.hover-glow:hover { border-color: var(--accent); box-shadow: 0 0 0 2px rgba(38,109,240,0.22); }
    .card-interactive.hover-none:hover { transform: none; }
    .is-centered { align-items: center; text-align: center; justify-content: center; }
    .has-cover { color: #ffffff; --card-sub: rgba(255,255,255,0.82); }
    .card-cover-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
    .card-cover-scrim { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(10,12,16,0.26) 0%, rgba(10,12,16,0.74) 100%); pointer-events: none; }
    .z-content { position: relative; z-index: 2; }
    .span-1x1 { grid-column: span 1; grid-row: span 2; }
    .span-2x1 { grid-column: span 2; grid-row: span 2; }
    .span-3x1 { grid-column: span 3; grid-row: span 2; }
    .span-1x2 { grid-column: span 1; grid-row: span 4; }
    .span-2x2 { grid-column: span 2; grid-row: span 4; }
    .span-2x3 { grid-column: span 2; grid-row: span 6; }
    .span-4x1 { grid-column: 1 / -1; grid-row: span 2; }
    .span-section { grid-column: 1 / -1; grid-row: span 1; }
    .span-section-2x1 { grid-column: span 2; grid-row: span 1; }
    .spacer-card { pointer-events: none; }
    .section-header { padding: 12px 4px 2px; display: flex; flex-direction: column; justify-content: flex-end; }
    .section-header.is-centered { align-items: center; text-align: center; }
    .sec-title-row { display: flex; align-items: center; gap: 8px; }
    .sec-sq { width: 6px; height: 6px; border-radius: 2px; background: var(--accent); display: inline-block; }
    .section-header h2 { font-size: 14.5px; font-weight: 600; }
    .section-header p { font-size: 12px; color: var(--text-muted); margin-top: 2px; }
    .profile-card.is-horizontal { flex-direction: row; align-items: center; gap: 16px; }
    .profile-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; width: 100%; }
    .profile-card.is-centered .profile-top { justify-content: center; }
    .avatar-img, .avatar-mono { width: 54px; height: 54px; border-radius: 10px; flex-shrink: 0; object-fit: cover; display: flex; align-items: center; justify-content: center; font: 600 15px/1 var(--mono); color: #fff; }
    .is-round { border-radius: 9999px !important; }
    .profile-head-meta { display: flex; flex-direction: column; align-items: flex-end; gap: 5px; }
    .status-pill { display: inline-flex; align-items: center; gap: 6px; font-size: 11px; font-weight: 500; padding: 3px 9px; border-radius: 999px; background: #ecfdf3; color: #0e8345; border: 1px solid #d1fadf; }
    .status-pill .dot { width: 6px; height: 6px; border-radius: 50%; background: #16a34a; display: inline-block; }
    .loc-text { font-size: 11.5px; color: var(--text-muted); }
    .profile-body { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
    .profile-body h2 { font-size: 20px; font-weight: 600; }
    .profile-body .role { font-size: 12.5px; color: var(--text-muted); }
    .profile-body .bio { font-size: 13px; line-height: 1.56; color: var(--card-sub); margin-top: 2px; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
    .is-centered .chips { justify-content: center; }
    .chip { font-size: 11px; font-weight: 500; padding: 2px 8px; border-radius: 5px; background: var(--card-chip-bg); color: var(--card-chip-text); border: 1px solid var(--card-border); }
    .link-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; }
    .link-card.is-centered .link-top { justify-content: center; }
    .link-icon-box { width: 34px; height: 34px; flex-shrink: 0; }
    .link-icon-img { width: 100%; height: 100%; object-fit: cover; border-radius: 7px; border: 1px solid var(--card-border); background: #fff; }
    .link-icon-mono, .link-icon-emoji { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; border-radius: 7px; }
    .link-icon-mono { font: 700 10.5px/1 var(--mono); color: #fff; }
    .link-icon-emoji { font-size: 16px; background: var(--card-chip-bg); border: 1px solid var(--card-border); }
    .action-pill { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 500; padding: 3px 8px; border-radius: 6px; background: var(--card-chip-bg); color: inherit; border: 1px solid var(--card-border); white-space: nowrap; }
    .link-content { display: flex; flex-direction: column; gap: 3px; min-width: 0; width: 100%; }
    .link-content h3 { font-size: 14px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .link-sub { font-size: 12px; color: var(--card-sub); line-height: 1.48; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .copy-preview { margin-top: 4px; font: 500 11px/1.3 var(--mono); padding: 2px 6px; border-radius: 5px; background: var(--card-chip-bg); border: 1px solid var(--card-border); color: var(--text-muted); width: fit-content; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .image-card { padding: 0; }
    .gallery-img { width: 100%; height: 100%; display: block; }
    .fit-cover { object-fit: cover; }
    .fit-contain { object-fit: contain; padding: 8px; }
    .img-caption { position: absolute; inset-inline: 0; bottom: 0; padding: 28px 16px 14px; background: linear-gradient(180deg, transparent, rgba(0,0,0,0.74)); color: #fff; }
    .img-caption h3 { font-size: 13.5px; font-weight: 600; }
    .img-caption p { font-size: 11.5px; opacity: 0.82; margin-top: 2px; }
    .empty-img { margin: auto; font-size: 13px; color: var(--text-muted); }
    .note-kicker { font: 600 10.5px/1 var(--mono); letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-muted); }
    .note-body { display: flex; flex-direction: column; gap: 6px; flex: 1; justify-content: center; }
    .note-body h3 { font-size: 15px; font-weight: 600; line-height: 1.3; }
    .note-body h3.is-big { font-size: 18px; }
    .note-lines { font-size: 12.5px; line-height: 1.56; color: var(--card-sub); display: flex; flex-direction: column; gap: 3px; }
    .qr-card.is-wide { flex-direction: row; align-items: center; gap: 14px; }
    .qr-info { display: flex; flex-direction: column; gap: 4px; min-width: 0; flex: 1; }
    .qr-kicker { font: 600 10px/1 var(--mono); letter-spacing: 0.08em; opacity: 0.7; }
    .qr-info h3 { font-size: 14px; font-weight: 600; }
    .qr-info p { font-size: 11.5px; color: var(--card-sub); }
    .qr-thumb { width: 64px; height: 64px; border-radius: 10px; background: #fff; padding: 4px; border: 1px solid rgba(0,0,0,0.1); flex-shrink: 0; display: grid; place-items: center; overflow: hidden; }
    .qr-thumb img { width: 100%; height: 100%; object-fit: contain; }
    .qr-empty { font: 700 13px/1 var(--mono); color: #131517; }
    footer { text-align: center; margin-top: 36px; padding-top: 18px; border-top: 1px solid var(--card-border); font: 400 12px/1.5 var(--mono); color: var(--text-muted); }
    .widget-card { padding: 16px; display: flex; flex-direction: column; gap: 10px; justify-content: space-between; text-decoration: none; color: inherit; }
    .w-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .w-title { font-size: 14px; font-weight: 600; color: var(--text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .w-kicker { font-size: 10.5px; font-weight: 600; color: var(--card-sub); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; text-transform: uppercase; letter-spacing: 0.05em; }
    .w-sub { font-size: 11.5px; color: var(--card-sub); }
    .w-pill { display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px; border-radius: 999px; font-size: 10.5px; font-weight: 600; background: var(--card-chip-bg); color: var(--card-chip-text); }
    .w-dot { width: 6px; height: 6px; border-radius: 50%; display: inline-block; }
    .w-clock-time { font-size: 32px; font-weight: 700; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: -0.04em; line-height: 1; }
    .w-stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(76px, 1fr)); gap: 8px; }
    .w-stat-box { padding: 8px 10px; border-radius: 9px; background: var(--card-chip-bg); border: 1px solid var(--card-border); }
    .w-stat-val { font-size: 20px; font-weight: 700; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; line-height: 1.1; }
    .w-stat-lbl { font-size: 11px; font-weight: 500; margin-top: 4px; }
    .w-bar-track { height: 10px; width: 100%; border-radius: 999px; background: var(--card-chip-bg); overflow: hidden; }
    .w-bar-fill { height: 100%; border-radius: 999px; }
    .w-cd-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
    .w-cd-box { padding: 8px 4px; border-radius: 9px; background: var(--card-chip-bg); border: 1px solid var(--card-border); text-align: center; }
    .w-cd-num { font-size: 18px; font-weight: 700; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    .w-vinyl-img, .w-vinyl-disc { width: 52px; height: 52px; border-radius: 50%; object-fit: cover; flex-shrink: 0; border: 2px solid rgba(255,255,255,0.2); }
    .w-gal-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; flex: 1; }
    .w-gal-item { border: 0; padding: 0; border-radius: 8px; overflow: hidden; cursor: pointer; background: rgba(0,0,0,0.06); aspect-ratio: 4/3; }
    .w-gal-item img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .w-list { display: flex; flex-direction: column; gap: 8px; }
    .w-tl-row { padding-left: 10px; border-left: 2px solid var(--card-border); }
    .w-faq-item { padding: 8px 10px; border-radius: 8px; background: var(--card-chip-bg); border: 1px solid var(--card-border); }
    .w-faq-item summary { font-size: 12px; font-weight: 600; cursor: pointer; }
    .w-faq-item p { font-size: 11px; color: var(--card-sub); margin-top: 4px; line-height: 1.5; }
    .w-btn { display: inline-flex; align-items: center; gap: 4px; padding: 5px 10px; border-radius: 7px; font-size: 11.5px; font-weight: 600; text-decoration: none; }
    .w-btn.outline { background: var(--card-chip-bg); color: var(--text); border: 1px solid var(--card-border); }
    #toast { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%) translateY(12px); background: #141517; color: #fff; padding: 9px 16px; border-radius: 8px; font-size: 12.5px; opacity: 0; pointer-events: none; transition: opacity 0.18s ease, transform 0.18s ease; z-index: 90; }
    #toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
    #bc-modal { position: fixed; inset: 0; background: rgba(0,0,0,0.62); backdrop-filter: blur(6px); display: none; align-items: center; justify-content: center; padding: 16px; z-index: 80; }
    #bc-modal.open { display: flex; }
    .modal-box { width: 100%; max-width: 440px; background: #fff; color: #131517; border-radius: 16px; overflow: hidden; box-shadow: 0 24px 60px rgba(0,0,0,0.28); }
    .modal-head { display: flex; justify-content: space-between; align-items: center; padding: 14px 18px; border-bottom: 1px solid #e6e8ec; }
    .modal-head h3 { font-size: 15px; font-weight: 600; }
    .modal-close { border: 0; background: transparent; font-size: 20px; cursor: pointer; color: #525866; padding: 2px 6px; }
    .modal-body { padding: 18px; display: flex; flex-direction: column; gap: 12px; }
    .modal-img { width: 100%; max-height: 360px; object-fit: contain; border-radius: 10px; background: #f8f9fb; }
    .modal-qr { width: 220px; height: 220px; object-fit: contain; margin: 0 auto; border: 1px solid #e6e8ec; border-radius: 12px; padding: 8px; background: #fff; }
    .modal-text { font-size: 13.5px; line-height: 1.68; color: #525866; white-space: pre-wrap; }
    .modal-actions { display: flex; gap: 8px; }
    .modal-btn { flex: 1; padding: 9px 14px; border-radius: 8px; border: 1px solid #141517; background: #141517; color: #fff; font-size: 13px; font-weight: 500; text-align: center; text-decoration: none; cursor: pointer; }
    .modal-btn.outline { background: #fff; color: #141517; border-color: #cfd4dc; }
    @media (max-width: 768px) {
      body { padding: 20px 12px 48px; }
      .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 72px; gap: 10px; }
      .span-3x1 { grid-column: span 2; }
      .profile-card.is-horizontal { flex-direction: column; align-items: stretch; }
    }
  </style>
</head>
<body>
  <main class="container" id="container">
    ${
      isFree
        ? `<div id="stage-wrap"><section id="stage">${cardsHtml}</section></div>`
        : `<section class="grid">${cardsHtml}</section>`
    }
    ${page.meta.footerText ? `<footer>${escapeHtml(page.meta.footerText)}</footer>` : ''}
  </main>
  <div id="bc-modal" role="dialog" aria-modal="true">
    <div class="modal-box" onclick="event.stopPropagation()">
      <div class="modal-head"><h3 id="modal-title"></h3><button type="button" class="modal-close" id="modal-close">×</button></div>
      <div class="modal-body" id="modal-body"></div>
    </div>
  </div>
  <div id="toast" role="status" aria-live="polite"></div>
  <script>
    (function () {
      ${
        isFree
          ? `var BASE_W=${CANVAS_BASE_WIDTH},BASE_H=${canvasHeight},c=document.getElementById('container'),w=document.getElementById('stage-wrap'),s=document.getElementById('stage');
      function fit(){var a=c.clientWidth||window.innerWidth,k=Math.min(1,a/BASE_W);s.style.transform='scale('+k+')';w.style.width=Math.round(BASE_W*k)+'px';w.style.height=Math.round(BASE_H*k)+'px';}
      fit();window.addEventListener('resize',fit);`
          : ''
      }
      var toast = document.getElementById('toast'), timer;
      function showToast(msg) {
        toast.textContent = msg; toast.classList.add('show');
        clearTimeout(timer); timer = setTimeout(function(){ toast.classList.remove('show'); }, 2200);
      }
      function copyText(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function(){ showToast('已复制：' + text); }).catch(function(){ showToast('请手动复制：' + text); });
        } else { showToast('请手动复制：' + text); }
      }
      document.querySelectorAll('[data-copy]').forEach(function (btn) {
        btn.addEventListener('click', function () { copyText(btn.getAttribute('data-copy') || ''); });
      });
      var modal = document.getElementById('bc-modal'), mTitle = document.getElementById('modal-title'), mBody = document.getElementById('modal-body');
      function closeModal() { modal.classList.remove('open'); }
      modal.addEventListener('click', closeModal);
      document.getElementById('modal-close').addEventListener('click', closeModal);
      document.querySelectorAll('[data-modal]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          try {
            var d = JSON.parse(btn.getAttribute('data-modal') || '{}');
            mTitle.textContent = d.title || '详情';
            mBody.innerHTML = '';
            if (d.image) {
              var img = document.createElement('img');
              img.src = d.image; img.className = d.kind === 'qrcode' ? 'modal-qr' : 'modal-img';
              mBody.appendChild(img);
            }
            if (d.subtitle && !d.body) {
              var p0 = document.createElement('p'); p0.className = 'modal-text'; p0.textContent = d.subtitle; mBody.appendChild(p0);
            }
            if (d.body) {
              var p = document.createElement('p'); p.className = 'modal-text'; p.textContent = d.body; mBody.appendChild(p);
            }
            if (d.copyText || d.linkUrl) {
              var acts = document.createElement('div'); acts.className = 'modal-actions';
              if (d.copyText) {
                var cb = document.createElement('button'); cb.type = 'button'; cb.className = 'modal-btn';
                cb.textContent = '复制：' + d.copyText;
                cb.onclick = function(){ copyText(d.copyText); };
                acts.appendChild(cb);
              }
              if (d.linkUrl) {
                var lk = document.createElement('a'); lk.href = d.linkUrl; lk.target = '_blank'; lk.rel = 'noopener noreferrer';
                lk.className = 'modal-btn outline'; lk.textContent = '打开链接';
                acts.appendChild(lk);
              }
              mBody.appendChild(acts);
            }
            modal.classList.add('open');
          } catch (e) {}
        });
      });
      function tickWidgets() {
        var now = new Date();
        document.querySelectorAll('[data-clock-tz]').forEach(function (el) {
          try {
            el.textContent = new Intl.DateTimeFormat('en-US', {
              timeZone: el.getAttribute('data-clock-tz') || 'Asia/Shanghai',
              hour: '2-digit',
              minute: '2-digit',
              second: el.getAttribute('data-clock-sec') === '1' ? '2-digit' : undefined,
              hour12: el.getAttribute('data-clock-24') !== '1',
            }).format(now);
          } catch (e) { el.textContent = now.toTimeString().slice(0, 8); }
        });
        document.querySelectorAll('[data-countdown]').forEach(function (el) {
          var target = Date.parse((el.getAttribute('data-countdown') || '') + 'T00:00:00');
          var diff = Math.max(0, isFinite(target) ? target - now.getTime() : 0);
          var accent = el.getAttribute('data-accent') || '#ea580c';
          var d = Math.floor(diff / 86400000), h = Math.floor((diff % 86400000) / 3600000), m = Math.floor((diff % 3600000) / 60000), s = Math.floor((diff % 60000) / 1000);
          el.innerHTML = [[d,'天'],[String(h).padStart(2,'0'),'时'],[String(m).padStart(2,'0'),'分'],[String(s).padStart(2,'0'),'秒']].map(function(p,i){
            return '<div class="w-cd-box"><div class="w-cd-num" style="'+(i===0?'color:'+accent:'')+'">'+p[0]+'</div><div class="w-sub">'+p[1]+'</div></div>';
          }).join('');
        });
      }
      tickWidgets();
      setInterval(tickWidgets, 1000);
    })();
  </script>
</body>
</html>`;
}

export function downloadStandaloneHtml(page: PageDocument): void {
  const html = buildStandaloneHtml(page);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const safeName = (page.meta.pageTitle || 'index').replace(/[\\/:*?"<>|]+/g, '-');
  anchor.href = url;
  anchor.download = `${safeName}.html`;
  anchor.click();
  URL.revokeObjectURL(url);
}
