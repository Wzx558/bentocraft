import type { PageDocument } from '../types/page';
import type {
  AuthResponse,
  DnsInstructions,
  PlatformStatus,
  PublishSiteResponse,
  SiteInfo,
  SubdomainCheckResult,
  VerifyDomainResponse,
} from '../types/platform';

const API_BASE_STORAGE_KEY = 'bentocraft:api-base';
const AUTH_TOKEN_STORAGE_KEY = 'bentocraft:auth-token';

const OFFLINE_STATUS: PlatformStatus = {
  available: false,
  dbBound: false,
  rootDomain: 'bentocraft.app',
  cnameTarget: 'cname.bentocraft.app',
  cfSaasEnabled: false,
  authenticated: false,
  user: null,
  site: null,
};

function sanitizeBaseUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function getApiBaseUrl(): string {
  try {
    const saved = window.localStorage.getItem(API_BASE_STORAGE_KEY);
    if (saved !== null && saved.trim()) {
      return sanitizeBaseUrl(saved);
    }
  } catch {
    // ignore storage errors
  }
  const envBase = (import.meta.env?.VITE_API_BASE as string | undefined) || '';
  return sanitizeBaseUrl(envBase);
}

export function setApiBaseUrl(raw: string): string {
  const cleaned = sanitizeBaseUrl(raw);
  try {
    if (cleaned) {
      window.localStorage.setItem(API_BASE_STORAGE_KEY, cleaned);
    } else {
      window.localStorage.removeItem(API_BASE_STORAGE_KEY);
    }
  } catch {
    // ignore
  }
  return cleaned;
}

export function getAuthToken(): string {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore
  }
}

function buildApiUrl(path: string): string {
  const base = getApiBaseUrl();
  return base ? `${base}${path}` : path;
}

async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers || {});
  const token = getAuthToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  return fetch(buildApiUrl(path), {
    ...init,
    credentials: 'include',
    headers,
  });
}

async function parseJsonOrThrow<T>(res: Response, fallbackMessage: string): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || fallbackMessage);
  }
  return data as T;
}

export async function fetchPlatformStatus(): Promise<PlatformStatus> {
  try {
    const res = await apiFetch('/api/auth/me');
    const ct = res.headers.get('content-type') || '';
    if (!res.ok || !ct.includes('application/json')) {
      return OFFLINE_STATUS;
    }
    const data = (await res.json()) as PlatformStatus;
    return {
      available: true,
      dbBound: Boolean(data.dbBound),
      rootDomain: data.rootDomain || 'bentocraft.app',
      cnameTarget: data.cnameTarget || 'cname.bentocraft.app',
      cfSaasEnabled: Boolean(data.cfSaasEnabled),
      authenticated: Boolean(data.authenticated),
      user: data.user || null,
      site: data.site || null,
    };
  } catch {
    return OFFLINE_STATUS;
  }
}

export async function registerAccount(payload: {
  email: string;
  password: string;
  displayName?: string;
  desiredSubdomain?: string;
  initialPage?: PageDocument;
}): Promise<AuthResponse> {
  const res = await apiFetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const result = await parseJsonOrThrow<AuthResponse>(res, '注册失败，请稍后重试');
  if (result.token) setAuthToken(result.token);
  return result;
}

export async function loginAccount(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const res = await apiFetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const result = await parseJsonOrThrow<AuthResponse>(res, '登录失败，请检查邮箱与密码');
  if (result.token) setAuthToken(result.token);
  return result;
}

export async function logoutAccount(): Promise<void> {
  setAuthToken(null);
  await apiFetch('/api/auth/logout', {
    method: 'POST',
  }).catch(() => {});
}

export async function checkSubdomainAvailability(name: string): Promise<SubdomainCheckResult> {
  const res = await apiFetch(`/api/site/check-subdomain?name=${encodeURIComponent(name)}`);
  return parseJsonOrThrow<SubdomainCheckResult>(res, '检查子域名可用性失败');
}

export async function publishUserSite(payload: {
  page: PageDocument;
  desiredSubdomain?: string;
  forceRandom?: boolean;
  isRandomSelection?: boolean;
}): Promise<PublishSiteResponse> {
  const res = await apiFetch('/api/site/publish', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<PublishSiteResponse>(res, '发布网站失败');
}

export async function updateUserSubdomain(payload: {
  desiredSubdomain?: string;
  random?: boolean;
  autoFallbackToRandom?: boolean;
}): Promise<{
  ok: boolean;
  site: SiteInfo;
  usedRandomFallback: boolean;
  fallbackReason: string | null;
}> {
  const res = await apiFetch('/api/site/subdomain', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res, '更新子域名失败');
}

export async function bindCustomDomain(payload: {
  customDomain: string;
  redirectSubdomainToCustom?: boolean;
}): Promise<{
  ok: boolean;
  site: SiteInfo;
  dnsInstructions: DnsInstructions;
  cfNote?: string | null;
}> {
  const res = await apiFetch('/api/site/custom-domain', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow(res, '绑定自定义域名失败');
}

export async function verifyCustomDomain(): Promise<VerifyDomainResponse> {
  const res = await apiFetch('/api/site/custom-domain/verify', {
    method: 'POST',
  });
  return parseJsonOrThrow<VerifyDomainResponse>(res, '验证自定义域名失败');
}

export async function updateCustomDomainRedirect(
  redirectSubdomainToCustom: boolean
): Promise<{ ok: boolean; site: SiteInfo }> {
  const res = await apiFetch('/api/site/custom-domain', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ redirectSubdomainToCustom }),
  });
  return parseJsonOrThrow(res, '更新重定向设置失败');
}

export async function removeCustomDomain(): Promise<{ ok: boolean; site: SiteInfo }> {
  const res = await apiFetch('/api/site/custom-domain', {
    method: 'DELETE',
  });
  return parseJsonOrThrow(res, '解绑自定义域名失败');
}

export async function fetchPublicSiteBySubdomain(
  subdomain: string
): Promise<{ exists: boolean; site: SiteInfo | null } | null> {
  try {
    const res = await apiFetch(`/api/public/site?subdomain=${encodeURIComponent(subdomain)}`);
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) return null;
    if (!res.ok) return { exists: false, site: null };
    return (await res.json()) as { exists: boolean; site: SiteInfo | null };
  } catch {
    return null;
  }
}
