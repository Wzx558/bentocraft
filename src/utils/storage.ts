import type { PageDocument } from '../types/page';
import { createStarterPage } from '../data/starterPage';
import { ensurePageDocument } from './layout';

const LOCAL_STORAGE_KEY = 'bentocraft:local-page:v1';

export function loadLocalPage(): PageDocument | null {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PageDocument;
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.cards)) {
      return null;
    }
    return ensurePageDocument(parsed);
  } catch {
    return null;
  }
}

export function saveLocalPage(page: PageDocument): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(page));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearLocalPage(): void {
  try {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function downloadJsonBackup(page: PageDocument): void {
  const blob = new Blob([JSON.stringify(page, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const safeName = (page.meta.pageTitle || 'bentocraft-page').replace(/[\\/:*?"<>|]+/g, '-');
  anchor.href = url;
  anchor.download = `${safeName}-备份.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export async function parseJsonBackupFile(file: File): Promise<PageDocument> {
  const text = await file.text();
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.cards)) {
    throw new Error('这不是有效的 BentoCraft 备份文件');
  }
  const fallback = createStarterPage();
  return ensurePageDocument({
    version: 1,
    meta: {
      pageTitle: String(parsed.meta?.pageTitle || fallback.meta.pageTitle),
      pageDescription: String(parsed.meta?.pageDescription || ''),
      footerText: String(parsed.meta?.footerText || fallback.meta.footerText),
    },
    theme: {
      ...fallback.theme,
      ...(parsed.theme || {}),
    },
    cards: parsed.cards,
    updatedAt: new Date().toISOString(),
  });
}
