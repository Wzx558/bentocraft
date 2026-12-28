import { jsonResponse } from '../_lib/auth.js';
import { sanitizeUrl } from '../_lib/store.js';

function isBlockedHost(hostname) {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.includes(':')
  ) {
    return true;
  }

  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 192 && b === 168) ||
      (a === 172 && b >= 16 && b <= 31)
    ) {
      return true;
    }
  }
  return false;
}

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMetaContent(html, attrName, attrValue) {
  const regex = new RegExp(
    `<meta[^>]*${attrName}\\s*=\\s*["']${attrValue}["'][^>]*content\\s*=\\s*["']([^"']+)["'][^>]*>|<meta[^>]*content\\s*=\\s*["']([^"']+)["'][^>]*${attrName}\\s*=\\s*["']${attrValue}["'][^>]*>`,
    'i'
  );
  const match = html.match(regex);
  return decodeHtmlEntities(match?.[1] || match?.[2] || '');
}

function extractIconHref(html) {
  const patterns = [
    /<link[^>]*rel\s*=\s*["'][^"']*apple-touch-icon[^"']*["'][^>]*href\s*=\s*["']([^"']+)["'][^>]*>/i,
    /<link[^>]*href\s*=\s*["']([^"']+)["'][^>]*rel\s*=\s*["'][^"']*apple-touch-icon[^"']*["'][^>]*>/i,
    /<link[^>]*rel\s*=\s*["'][^"']*icon[^"']*["'][^>]*href\s*=\s*["']([^"']+)["'][^>]*>/i,
    /<link[^>]*href\s*=\s*["']([^"']+)["'][^>]*rel\s*=\s*["'][^"']*icon[^"']*["'][^>]*>/i,
  ];
  for (const re of patterns) {
    const match = html.match(re);
    if (match?.[1]) return match[1].trim();
  }
  return '';
}

export async function onRequestGet({ request }) {
  const reqUrl = new URL(request.url);
  const target = sanitizeUrl(reqUrl.searchParams.get('url'));
  if (!target) {
    return jsonResponse({ error: '请输入有效的 http 或 https 网址' }, 400);
  }

  const parsed = new URL(target);
  if (isBlockedHost(parsed.hostname)) {
    return jsonResponse({ error: '出于安全限制，不支持自动抓取内网地址' }, 400);
  }

  const hostname = parsed.hostname.replace(/^www\./, '');
  const fallbackIcon = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=128`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(target, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; BentoCraftMetaBot/1.0; +https://pages.cloudflare.com)',
        Accept: 'text/html,application/xhtml+xml',
      },
    });

    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('text/html')) {
      return jsonResponse({
        title: hostname,
        description: '',
        icon: fallbackIcon,
        url: target,
      });
    }

    const reader = res.body?.getReader();
    let html = '';
    if (reader) {
      const dec = new TextDecoder('utf-8', { fatal: false });
      let received = 0;
      const limit = 131072; // 128 KB max
      while (received < limit) {
        const { done, value } = await reader.read();
        if (done) break;
        received += value.byteLength;
        html += dec.decode(value, { stream: true });
        if (html.toLowerCase().includes('</head>')) break;
      }
      reader.cancel().catch(() => {});
    } else {
      html = (await res.text()).slice(0, 131072);
    }

    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const ogTitle = extractMetaContent(html, 'property', 'og:title');
    const title = (ogTitle || decodeHtmlEntities(titleMatch?.[1] || '') || hostname).slice(0, 100);

    const description = (
      extractMetaContent(html, 'property', 'og:description') ||
      extractMetaContent(html, 'name', 'description') ||
      ''
    ).slice(0, 240);

    let icon = fallbackIcon;
    const rawIcon = extractIconHref(html);
    if (rawIcon && !rawIcon.startsWith('data:')) {
      try {
        icon = new URL(rawIcon, res.url || target).toString();
      } catch {
        icon = fallbackIcon;
      }
    }

    return jsonResponse({
      title,
      description,
      icon,
      url: target,
    });
  } catch {
    return jsonResponse({
      title: hostname,
      description: '',
      icon: fallbackIcon,
      url: target,
    });
  } finally {
    clearTimeout(timeout);
  }
}
