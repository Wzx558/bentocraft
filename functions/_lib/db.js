import { randomDigits } from './domains.js';
import { normalizePage } from './page-store.js';

let schemaInitialized = false;

export function assertDb(env) {
  if (!env?.DB) {
    throw new Error('DB_NOT_BOUND');
  }
  return env.DB;
}

export async function ensureSchema(env) {
  const db = assertDb(env);
  if (schemaInitialized) return db;

  await db.batch([
    db.prepare(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        display_name TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS sites (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL UNIQUE,
        subdomain TEXT NOT NULL UNIQUE,
        is_random_subdomain INTEGER NOT NULL DEFAULT 0,
        custom_domain TEXT UNIQUE,
        custom_domain_status TEXT NOT NULL DEFAULT 'none',
        cf_hostname_id TEXT,
        redirect_subdomain_to_custom INTEGER NOT NULL DEFAULT 1,
        page_json TEXT NOT NULL,
        is_published INTEGER NOT NULL DEFAULT 0,
        published_at TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_sites_subdomain ON sites(subdomain)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_sites_custom_domain ON sites(custom_domain)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_sites_user_id ON sites(user_id)`),
  ]);

  schemaInitialized = true;
  return db;
}

export async function findUserByEmail(env, email) {
  const db = await ensureSchema(env);
  return db
    .prepare('SELECT id, email, password_hash, display_name, created_at, updated_at FROM users WHERE email = ?')
    .bind(email)
    .first();
}

export async function findUserById(env, id) {
  const db = await ensureSchema(env);
  return db
    .prepare('SELECT id, email, display_name, created_at, updated_at FROM users WHERE id = ?')
    .bind(id)
    .first();
}

export async function createUser(env, { email, passwordHash, displayName = '' }) {
  const db = await ensureSchema(env);
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  await db
    .prepare(
      'INSERT INTO users (id, email, password_hash, display_name, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .bind(id, email, passwordHash, displayName, now, now)
    .run();
  return { id, email, display_name: displayName, created_at: now, updated_at: now };
}

export async function findSiteByUserId(env, userId) {
  const db = await ensureSchema(env);
  return db.prepare('SELECT * FROM sites WHERE user_id = ?').bind(userId).first();
}

export async function findSiteBySubdomain(env, subdomain) {
  const db = await ensureSchema(env);
  return db.prepare('SELECT * FROM sites WHERE subdomain = ?').bind(subdomain).first();
}

export async function findSiteByCustomDomain(env, customDomain) {
  const db = await ensureSchema(env);
  return db.prepare('SELECT * FROM sites WHERE custom_domain = ?').bind(customDomain).first();
}

export async function isSubdomainAvailable(env, subdomain, excludeUserId = null) {
  const db = await ensureSchema(env);
  const row = await db
    .prepare('SELECT user_id FROM sites WHERE subdomain = ?')
    .bind(subdomain)
    .first();
  if (!row) return true;
  if (excludeUserId && row.user_id === excludeUserId) return true;
  return false;
}

export async function generateUniqueRandomSubdomain(env) {
  await ensureSchema(env);
  for (let i = 0; i < 12; i += 1) {
    const candidate = randomDigits(i < 8 ? 6 : 8);
    const available = await isSubdomainAvailable(env, candidate);
    if (available) return candidate;
  }
  // Fallback timestamp + random digits
  return `${Date.now().toString().slice(-6)}${randomDigits(3)}`;
}

export function createDefaultSitePage(displayName = '') {
  const safeName = String(displayName || '').trim().slice(0, 40) || '我的个人主页';
  return normalizePage({
    version: 1,
    meta: {
      pageTitle: safeName,
      pageDescription: '用 BentoCraft 打造的个人主页',
      footerText: 'Made with BentoCraft',
    },
    theme: {
      preset: 'cream',
      radius: 'rounded',
      cardStyle: 'solid',
      fontStyle: 'sans',
      hoverEffect: 'lift',
      pattern: 'dots',
      layoutMode: 'grid',
    },
    cards: [],
  });
}

export async function createUserSite(env, { userId, subdomain, isRandomSubdomain, page, isPublished = false }) {
  const db = await ensureSchema(env);
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const normalized = normalizePage(page);
  const pageJson = JSON.stringify(normalized);
  const publishedInt = isPublished ? 1 : 0;
  const publishedAt = isPublished ? now : null;

  await db
    .prepare(
      `INSERT INTO sites (
        id, user_id, subdomain, is_random_subdomain, custom_domain, custom_domain_status,
        cf_hostname_id, redirect_subdomain_to_custom, page_json, is_published, published_at,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, NULL, 'none', NULL, 1, ?, ?, ?, ?, ?)`
    )
    .bind(
      id,
      userId,
      subdomain,
      isRandomSubdomain ? 1 : 0,
      pageJson,
      publishedInt,
      publishedAt,
      now,
      now
    )
    .run();

  return findSiteByUserId(env, userId);
}

export async function updateUserSitePublish(
  env,
  { userId, page, subdomain, isRandomSubdomain, isPublished = true }
) {
  const db = await ensureSchema(env);
  const now = new Date().toISOString();
  const normalized = normalizePage(page);
  const pageJson = JSON.stringify(normalized);
  const existing = await findSiteByUserId(env, userId);

  if (!existing) {
    return createUserSite(env, {
      userId,
      subdomain,
      isRandomSubdomain,
      page: normalized,
      isPublished,
    });
  }

  const nextSubdomain = subdomain || existing.subdomain;
  const nextIsRandom =
    typeof isRandomSubdomain === 'boolean'
      ? isRandomSubdomain
        ? 1
        : 0
      : existing.is_random_subdomain;

  await db
    .prepare(
      `UPDATE sites
       SET subdomain = ?,
           is_random_subdomain = ?,
           page_json = ?,
           is_published = ?,
           published_at = COALESCE(published_at, ?),
           updated_at = ?
       WHERE user_id = ?`
    )
    .bind(
      nextSubdomain,
      nextIsRandom,
      pageJson,
      isPublished ? 1 : 0,
      isPublished ? now : null,
      now,
      userId
    )
    .run();

  return findSiteByUserId(env, userId);
}

export async function updateUserSiteSubdomain(env, { userId, subdomain, isRandomSubdomain }) {
  const db = await ensureSchema(env);
  const now = new Date().toISOString();
  await db
    .prepare(
      `UPDATE sites
       SET subdomain = ?, is_random_subdomain = ?, updated_at = ?
       WHERE user_id = ?`
    )
    .bind(subdomain, isRandomSubdomain ? 1 : 0, now, userId)
    .run();
  return findSiteByUserId(env, userId);
}

export async function setSiteCustomDomain(
  env,
  { userId, customDomain, status = 'pending', cfHostnameId = null, redirectSubdomainToCustom = true }
) {
  const db = await ensureSchema(env);
  const now = new Date().toISOString();
  await db
    .prepare(
      `UPDATE sites
       SET custom_domain = ?,
           custom_domain_status = ?,
           cf_hostname_id = ?,
           redirect_subdomain_to_custom = ?,
           updated_at = ?
       WHERE user_id = ?`
    )
    .bind(
      customDomain,
      status,
      cfHostnameId,
      redirectSubdomainToCustom ? 1 : 0,
      now,
      userId
    )
    .run();
  return findSiteByUserId(env, userId);
}

export async function updateSiteCustomDomainStatus(env, { userId, status }) {
  const db = await ensureSchema(env);
  const now = new Date().toISOString();
  await db
    .prepare(
      `UPDATE sites
       SET custom_domain_status = ?, updated_at = ?
       WHERE user_id = ?`
    )
    .bind(status, now, userId)
    .run();
  return findSiteByUserId(env, userId);
}

export async function updateSiteRedirectOption(env, { userId, redirectSubdomainToCustom }) {
  const db = await ensureSchema(env);
  const now = new Date().toISOString();
  await db
    .prepare(
      `UPDATE sites
       SET redirect_subdomain_to_custom = ?, updated_at = ?
       WHERE user_id = ?`
    )
    .bind(redirectSubdomainToCustom ? 1 : 0, now, userId)
    .run();
  return findSiteByUserId(env, userId);
}

export async function clearSiteCustomDomain(env, userId) {
  const db = await ensureSchema(env);
  const now = new Date().toISOString();
  await db
    .prepare(
      `UPDATE sites
       SET custom_domain = NULL,
           custom_domain_status = 'none',
           cf_hostname_id = NULL,
           updated_at = ?
       WHERE user_id = ?`
    )
    .bind(now, userId)
    .run();
  return findSiteByUserId(env, userId);
}

export function parseSitePage(siteRow) {
  if (!siteRow?.page_json) return null;
  try {
    return normalizePage(JSON.parse(siteRow.page_json));
  } catch {
    return null;
  }
}
