import { RADIUS_PRESETS, THEME_PRESETS } from '../data/themes';
import { findPlatformPreset } from '../data/platforms';
import type { CardItem, LinkCardItem, PageDocument, ProfileCardItem, SectionCardItem } from '../types/page';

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

function renderProfileCardHtml(card: ProfileCardItem): string {
  const d = card.data;
  const customDark = d.cardBg ? isDarkHex(d.cardBg) : false;
  const styleAttr = d.cardBg
    ? ` style="background:${escapeHtml(d.cardBg)};${customDark ? 'color:#f7f8f9;--card-sub:#a6adb9;--card-chip-bg:rgba(255,255,255,0.09);--card-chip-text:#e4e7ec;' : 'color:#131517;--card-sub:#525866;--card-chip-bg:#f4f5f7;--card-chip-text:#525866;'}"`
    : '';
  const initials = (d.avatarEmoji || d.name.slice(0, 2) || 'ME').slice(0, 2).toUpperCase();
  const avatarHtml = d.avatar
    ? `<img src="${escapeHtml(d.avatar)}" alt="${escapeHtml(d.name)}" class="avatar-img" />`
    : `<div class="avatar-mono" style="background:${escapeHtml(d.accentColor || '#141517')}">${escapeHtml(initials)}</div>`;

  const tagsHtml = (d.tags || [])
    .filter(Boolean)
    .map((tag) => `<span class="chip">${escapeHtml(tag)}</span>`)
    .join('');

  const isWide = card.size === '4x1' || card.size === '2x1';

  return `
    <article class="card span-${card.size} profile-card ${isWide ? 'is-horizontal' : ''}"${styleAttr}>
      <div class="profile-top">
        ${avatarHtml}
        <div class="profile-head-meta">
          ${d.statusText ? `<span class="status-pill"><i class="dot"></i>${escapeHtml(d.statusText)}</span>` : ''}
          ${d.location ? `<span class="loc-text">${escapeHtml(d.location)}</span>` : ''}
        </div>
      </div>
      <div class="profile-body">
        <h2>${escapeHtml(d.name)}</h2>
        ${d.role ? `<p class="role">${escapeHtml(d.role)}</p>` : ''}
        ${d.bio ? `<p class="bio">${escapeHtml(d.bio)}</p>` : ''}
        ${tagsHtml ? `<div class="chips">${tagsHtml}</div>` : ''}
      </div>
    </article>`;
}

function renderLinkCardHtml(card: LinkCardItem): string {
  const d = card.data;
  const preset = findPlatformPreset(d.platform);
  const customDark = d.cardBg ? isDarkHex(d.cardBg) : false;
  const styleAttr = d.cardBg
    ? ` style="background:${escapeHtml(d.cardBg)};${customDark ? 'color:#f7f8f9;--card-sub:#a6adb9;--card-chip-bg:rgba(255,255,255,0.09);--card-chip-text:#e4e7ec;' : 'color:#131517;--card-sub:#525866;--card-chip-bg:#f4f5f7;--card-chip-text:#131517;'}"`
    : '';
  const accent = escapeHtml(d.accentColor || preset?.accentColor || '#141517');
  const mono = escapeHtml((d.iconEmoji || preset?.monogram || 'WEB').slice(0, 3).toUpperCase());
  const iconHtml = d.icon
    ? `<img src="${escapeHtml(d.icon)}" alt="" class="link-icon-img" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'" /><span class="link-icon-mono" style="display:none;background:${accent}">${mono}</span>`
    : `<span class="link-icon-mono" style="background:${accent}">${mono}</span>`;

  const isCompact = card.size === '1x1';
  const btnText = escapeHtml(d.buttonLabel || (d.actionType === 'copy' ? '复制' : '访问'));

  const inner = `
    <div class="link-top">
      <div class="link-icon-box">${iconHtml}</div>
      <span class="action-pill">${isCompact ? (d.actionType === 'copy' ? '⎘' : '↗') : btnText + (d.actionType === 'copy' ? ' ⎘' : ' ↗')}</span>
    </div>
    <div class="link-content">
      <h3>${escapeHtml(d.title)}</h3>
      ${d.subtitle ? `<p class="link-sub">${escapeHtml(d.subtitle)}</p>` : ''}
      ${d.actionType === 'copy' && d.copyValue && !isCompact ? `<div class="copy-preview">${escapeHtml(d.copyValue)}</div>` : ''}
    </div>`;

  if (d.actionType === 'copy') {
    return `
      <button type="button" class="card card-interactive span-${card.size} link-card" data-copy="${escapeHtml(d.copyValue || d.title)}"${styleAttr}>
        ${inner}
      </button>`;
  }

  const href = d.url ? escapeHtml(d.url) : '#';
  return `
    <a class="card card-interactive span-${card.size} link-card" href="${href}" target="_blank" rel="noopener noreferrer"${styleAttr}>
      ${inner}
    </a>`;
}

function renderSectionCardHtml(card: SectionCardItem): string {
  return `
    <div class="section-header">
      <div class="sec-title-row"><i class="sec-sq"></i><h2>${escapeHtml(card.data.title)}</h2></div>
      ${card.data.subtitle ? `<p>${escapeHtml(card.data.subtitle)}</p>` : ''}
    </div>`;
}

function renderCardHtml(card: CardItem): string {
  if (card.type === 'profile') return renderProfileCardHtml(card);
  if (card.type === 'section') return renderSectionCardHtml(card);
  return renderLinkCardHtml(card);
}

export function buildStandaloneHtml(page: PageDocument): string {
  const theme = THEME_PRESETS[page.theme.preset] || THEME_PRESETS.cream;
  const radius = (RADIUS_PRESETS[page.theme.radius] || RADIUS_PRESETS.rounded).value;
  const cardsHtml = page.cards.map(renderCardHtml).join('\n');

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(page.meta.pageTitle || '我的个人主页')}</title>
  <meta name="description" content="${escapeHtml(page.meta.pageDescription || '')}" />
  <style>
    :root {
      --page-bg: ${theme.vars.pageBg};
      --page-bg-image: ${theme.vars.pageBgImage};
      --card-bg: ${theme.vars.cardBg};
      --card-border: ${theme.vars.cardBorder};
      --card-shadow: ${theme.vars.cardShadow};
      --text-primary: ${theme.vars.textPrimary};
      --card-sub: ${theme.vars.textSecondary};
      --text-muted: ${theme.vars.textMuted};
      --card-chip-bg: ${theme.vars.chipBg};
      --card-chip-text: ${theme.vars.chipText};
      --accent: ${theme.vars.accent};
      --radius: ${radius};
      --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      font-family: Inter, -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
      font-variant-numeric: tabular-nums;
      background-color: var(--page-bg);
      background-image: var(--page-bg-image);
      ${page.theme.preset === 'cream' ? 'background-size: 18px 18px;' : ''}
      color: var(--text-primary);
      -webkit-font-smoothing: antialiased;
      padding: 44px 16px 64px;
    }
    .container {
      max-width: 980px;
      margin: 0 auto;
      border-inline: 1px solid var(--card-border);
      padding: 0 28px;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      grid-auto-rows: 74px;
      grid-auto-flow: dense;
      gap: 12px;
    }
    .card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      text-align: left;
      text-decoration: none;
      color: inherit;
      font: inherit;
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      box-shadow: var(--card-shadow);
      border-radius: var(--radius);
      padding: 18px;
      overflow: hidden;
      transition: transform 0.16s cubic-bezier(0.16,1,0.3,1), box-shadow 0.16s ease;
    }
    .card-interactive { cursor: pointer; }
    .card-interactive:hover { transform: translateY(-2px); box-shadow: 0 10px 26px -10px rgba(16,24,40,0.12); }
    .span-1x1 { grid-column: span 1; grid-row: span 2; }
    .span-2x1 { grid-column: span 2; grid-row: span 2; }
    .span-1x2 { grid-column: span 1; grid-row: span 4; }
    .span-2x2 { grid-column: span 2; grid-row: span 4; }
    .span-4x1 { grid-column: 1 / -1; grid-row: span 2; }
    .section-header {
      grid-column: 1 / -1;
      grid-row: span 1;
      padding: 12px 4px 2px;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
    }
    .sec-title-row { display: flex; align-items: center; gap: 8px; }
    .sec-sq { width: 6px; height: 6px; border-radius: 2px; background: var(--accent); display: inline-block; }
    .section-header h2 { font-size: 14.5px; font-weight: 600; letter-spacing: -0.02em; }
    .section-header p { font-size: 12px; color: var(--text-muted); margin-top: 2px; padding-left: 14px; }
    .profile-card.is-horizontal { flex-direction: row; align-items: center; gap: 16px; }
    .profile-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
    .avatar-img, .avatar-mono {
      width: 56px; height: 56px; border-radius: 10px; flex-shrink: 0;
      object-fit: cover; display: flex; align-items: center; justify-content: center;
      font: 600 15px/1 var(--mono); color: #ffffff;
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.22), 0 1px 2px rgba(16,24,40,0.14);
    }
    .profile-head-meta { display: flex; flex-direction: column; align-items: flex-end; gap: 5px; }
    .status-pill {
      display: inline-flex; align-items: center; gap: 6px;
      font-size: 11px; font-weight: 500; padding: 3px 9px; border-radius: 999px;
      background: #ecfdf3; color: #0e8345; border: 1px solid #d1fadf;
    }
    .status-pill .dot { width: 6px; height: 6px; border-radius: 50%; background: #16a34a; display: inline-block; }
    .loc-text { font-size: 11.5px; color: var(--text-muted); }
    .profile-body { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
    .profile-body h2 { font-size: 21px; font-weight: 600; letter-spacing: -0.03em; }
    .profile-body .role { font-size: 12.5px; font-weight: 500; color: var(--text-muted); }
    .profile-body .bio { font-size: 13px; line-height: 1.58; color: var(--card-sub); margin-top: 3px; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
    .chip {
      font-size: 11px; font-weight: 500; padding: 3px 8px; border-radius: 5px;
      background: var(--card-chip-bg); color: var(--card-chip-text); border: 1px solid var(--card-border);
    }
    .link-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
    .link-icon-box { width: 34px; height: 34px; border-radius: 7px; overflow: hidden; flex-shrink: 0; }
    .link-icon-img { width: 100%; height: 100%; object-fit: cover; border-radius: 7px; border: 1px solid var(--card-border); background: #fff; }
    .link-icon-mono {
      width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;
      font: 700 10.5px/1 var(--mono); color: #ffffff; border-radius: 7px;
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.22);
    }
    .action-pill {
      font-size: 11px; font-weight: 500; padding: 3px 8px; border-radius: 6px;
      background: var(--card-chip-bg); color: var(--text-primary); border: 1px solid var(--card-border);
      white-space: nowrap;
    }
    .link-content { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
    .link-content h3 { font-size: 14px; font-weight: 600; letter-spacing: -0.02em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .link-sub { font-size: 12px; color: var(--card-sub); line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .copy-preview {
      margin-top: 4px; font: 500 11px/1.3 var(--mono); padding: 2px 6px; border-radius: 5px;
      background: var(--card-chip-bg); border: 1px solid var(--card-border);
      color: var(--text-muted); width: fit-content; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    footer {
      text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid var(--card-border);
      font: 400 12px/1.5 var(--mono); color: var(--text-muted);
    }
    #toast {
      position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%) translateY(12px);
      background: #141517; color: #fff; padding: 9px 16px; border-radius: 8px;
      font-size: 12.5px; font-weight: 500; opacity: 0; pointer-events: none;
      transition: opacity 0.18s ease, transform 0.18s ease; box-shadow: 0 12px 30px rgba(0,0,0,0.22);
    }
    #toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
    @media (max-width: 768px) {
      body { padding: 20px 12px 48px; }
      .container { border-inline: 0; padding: 0; }
      .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 72px; gap: 10px; }
      .profile-card.is-horizontal { flex-direction: column; align-items: stretch; }
    }
  </style>
</head>
<body>
  <main class="container">
    <section class="grid">${cardsHtml}
    </section>
    <footer>${escapeHtml(page.meta.footerText || '')}</footer>
  </main>
  <div id="toast" role="status" aria-live="polite"></div>
  <script>
    (function () {
      var toast = document.getElementById('toast');
      var timer;
      function showToast(msg) {
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(timer);
        timer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
      }
      document.querySelectorAll('[data-copy]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var text = btn.getAttribute('data-copy') || '';
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function () {
              showToast('已复制：' + text);
            }).catch(function () {
              showToast('请手动复制：' + text);
            });
          } else {
            showToast('请手动复制：' + text);
          }
        });
      });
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
