export interface FetchedMeta {
  title: string;
  description: string;
  icon: string;
  url: string;
  source: 'server' | 'fallback';
}

export function normalizeUrlInput(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function buildLocalFallbackMeta(normalizedUrl: string): FetchedMeta {
  const parsed = new URL(normalizedUrl);
  const host = parsed.hostname.replace(/^www\./, '');
  const baseName = host.split('.')[0] || host;
  const title = baseName.charAt(0).toUpperCase() + baseName.slice(1);
  return {
    title,
    description: `点击访问 ${host}`,
    icon: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`,
    url: normalizedUrl,
    source: 'fallback',
  };
}

export async function fetchSiteMeta(rawUrl: string): Promise<FetchedMeta> {
  const normalized = normalizeUrlInput(rawUrl);
  if (!normalized) {
    throw new Error('请输入正确的网址，例如 https://bilibili.com');
  }

  try {
    const res = await fetch(`/api/fetch-meta?url=${encodeURIComponent(normalized)}`);
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = await res.json();
      if (data && typeof data.title === 'string') {
        return {
          title: data.title,
          description: data.description || '',
          icon: data.icon || '',
          url: data.url || normalized,
          source: 'server',
        };
      }
    }
  } catch {
    // Offline or pure-static hosting: use local smart fallback seamlessly
  }

  return buildLocalFallbackMeta(normalized);
}
