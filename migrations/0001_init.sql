-- BentoCraft Multi-Tenant Platform Schema (Cloudflare D1 / SQLite)

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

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
);

CREATE INDEX IF NOT EXISTS idx_sites_subdomain ON sites(subdomain);
CREATE INDEX IF NOT EXISTS idx_sites_custom_domain ON sites(custom_domain);
CREATE INDEX IF NOT EXISTS idx_sites_user_id ON sites(user_id);
