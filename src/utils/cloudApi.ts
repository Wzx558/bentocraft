import type { PageDocument } from '../types/page';

export interface CloudStatus {
  available: boolean;
  configured: boolean;
  kvBound: boolean;
  authenticated: boolean;
}

export interface CloudPageResponse {
  exists: boolean;
  page: PageDocument | null;
  kvBound: boolean;
}

export async function fetchCloudStatus(): Promise<CloudStatus> {
  try {
    const res = await fetch('/api/auth/status', { credentials: 'include' });
    const ct = res.headers.get('content-type') || '';
    if (!res.ok || !ct.includes('application/json')) {
      return { available: false, configured: false, kvBound: false, authenticated: false };
    }
    const data = await res.json();
    return {
      available: true,
      configured: Boolean(data.configured),
      kvBound: Boolean(data.kvBound),
      authenticated: Boolean(data.authenticated),
    };
  } catch {
    return { available: false, configured: false, kvBound: false, authenticated: false };
  }
}

export async function fetchCloudPage(): Promise<CloudPageResponse | null> {
  try {
    const res = await fetch('/api/page', { credentials: 'include' });
    const ct = res.headers.get('content-type') || '';
    if (!res.ok || !ct.includes('application/json')) return null;
    return (await res.json()) as CloudPageResponse;
  } catch {
    return null;
  }
}

export async function loginCloudAdmin(password: string, remember = true): Promise<void> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password, remember }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || '登录失败，请检查管理密码');
  }
}

export async function logoutCloudAdmin(): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
  }).catch(() => {});
}

export async function publishPageToCloud(page: PageDocument): Promise<PageDocument> {
  const res = await fetch('/api/page', {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(page),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || '发布到云端失败');
  }
  return data.page as PageDocument;
}
