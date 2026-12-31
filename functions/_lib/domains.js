const RESERVED_SUBDOMAINS = new Set([
  'www',
  'app',
  'api',
  'studio',
  'admin',
  'root',
  'mail',
  'smtp',
  'imap',
  'pop',
  'webmail',
  'ftp',
  'ns1',
  'ns2',
  'dns',
  'cname',
  'fallback',
  'cdn',
  'static',
  'assets',
  'media',
  'files',
  'docs',
  'help',
  'support',
  'status',
  'blog',
  'login',
  'logout',
  'register',
  'signup',
  'signin',
  'auth',
  'oauth',
  'dashboard',
  'account',
  'settings',
  'billing',
  'pricing',
  'about',
  'terms',
  'privacy',
  'localhost',
  'bentocraft',
  's',
  'u',
  'p',
]);

export function getRootDomain(env) {
  const configured = String(env?.ROOT_DOMAIN || '').trim().toLowerCase();
  if (configured) {
    return configured.replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/:\d+$/, '').replace(/\.$/, '');
  }
  return 'bentocraft.app';
}

export function getCnameTarget(env, subdomain = '') {
  const configured = String(env?.CNAME_TARGET || '').trim().toLowerCase();
  if (configured) {
    return configured.replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/:\d+$/, '').replace(/\.$/, '');
  }
  const root = getRootDomain(env);
  if (subdomain) return `${subdomain}.${root}`;
  return `cname.${root}`;
}

export function normalizeSubdomain(raw, rootDomain = '') {
  let value = String(raw || '').trim().toLowerCase();
  if (!value) return '';
  value = value.replace(/^https?:\/\//, '').split('/')[0].split(':')[0].replace(/\.$/, '');
  if (rootDomain) {
    const suffix = `.${rootDomain.toLowerCase()}`;
    if (value.endsWith(suffix)) {
      value = value.slice(0, -suffix.length);
    }
  }
  if (value.endsWith('.localhost')) {
    value = value.slice(0, -'.localhost'.length);
  }
  return value.trim();
}

export function validateSubdomain(raw, rootDomain = '') {
  const normalized = normalizeSubdomain(raw, rootDomain);
  if (!normalized) {
    return { valid: false, normalized: '', reason: 'EMPTY', message: '未填写域名' };
  }
  if (normalized.length < 3) {
    return { valid: false, normalized, reason: 'TOO_SHORT', message: '子域名至少需要 3 个字符' };
  }
  if (normalized.length > 32) {
    return { valid: false, normalized, reason: 'TOO_LONG', message: '子域名最多 32 个字符' };
  }
  if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])$/.test(normalized)) {
    return {
      valid: false,
      normalized,
      reason: 'INVALID_CHARS',
      message: '仅支持小写字母、数字和连字符（-），且不能以连字符开头或结尾',
    };
  }
  if (normalized.includes('--')) {
    return { valid: false, normalized, reason: 'DOUBLE_HYPHEN', message: '不能包含连续的连字符（--）' };
  }
  if (RESERVED_SUBDOMAINS.has(normalized)) {
    return { valid: false, normalized, reason: 'RESERVED', message: '该前缀为系统保留词，请换一个或使用随机数字域名' };
  }
  return { valid: true, normalized, reason: null, message: '' };
}

export function randomDigits(length = 6) {
  const bytes = new Uint32Array(1);
  crypto.getRandomValues(bytes);
  const min = Math.pow(10, length - 1);
  const span = Math.pow(10, length) - min;
  return String(min + (bytes[0] % span));
}

export function normalizeCustomDomain(raw) {
  let value = String(raw || '').trim().toLowerCase();
  if (!value) return '';
  value = value.replace(/^https?:\/\//, '').split('/')[0].split('?')[0].split('#')[0].split(':')[0].replace(/\.$/, '');
  return value;
}

export function validateCustomDomain(raw, rootDomain = '') {
  const domain = normalizeCustomDomain(raw);
  if (!domain) {
    return { valid: false, domain: '', message: '请输入你想绑定的域名（如 myname.com 或 me.example.com）' };
  }
  if (domain.length > 253) {
    return { valid: false, domain, message: '域名长度超过限制' };
  }
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(domain) || domain.includes(':')) {
    return { valid: false, domain, message: '请输入有效域名，不支持直接填 IP 地址' };
  }
  if (domain === 'localhost' || domain.endsWith('.localhost')) {
    return { valid: false, domain, message: '不能绑定 localhost 本地域名' };
  }
  const cleanRoot = String(rootDomain || '').toLowerCase();
  if (cleanRoot && (domain === cleanRoot || domain.endsWith(`.${cleanRoot}`))) {
    return { valid: false, domain, message: `无需把平台子域名填到这里，请在上方直接修改子域名` };
  }
  const labels = domain.split('.');
  if (labels.length < 2) {
    return { valid: false, domain, message: '请输入完整域名（例如 yourname.com 或 home.yourname.com）' };
  }
  const tld = labels[labels.length - 1];
  if (!/^[a-z]{2,24}$/.test(tld) && !/^xn--[a-z0-9]{2,59}$/.test(tld)) {
    return { valid: false, domain, message: '域名后缀格式不正确' };
  }
  for (const label of labels) {
    if (!label || label.length > 63 || !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label)) {
      return { valid: false, domain, message: '域名格式不正确，请检查是否包含非法字符或空格' };
    }
  }
  return { valid: true, domain, message: '' };
}

export function extractSubdomainFromHost(hostHeader, rootDomain) {
  const host = String(hostHeader || '').trim().toLowerCase().split(':')[0].replace(/\.$/, '');
  if (!host) return { kind: 'main', host: '', subdomain: null };

  // Local dev wildcard support: <subdomain>.localhost
  if (host.endsWith('.localhost')) {
    const sub = host.slice(0, -'.localhost'.length);
    if (sub && sub !== 'www' && !sub.includes('.')) {
      return { kind: 'subdomain', host, subdomain: sub };
    }
    return { kind: 'main', host, subdomain: null };
  }

  if (host === 'localhost' || host === '127.0.0.1' || host === '[::1]') {
    return { kind: 'main', host, subdomain: null };
  }

  // Cloudflare default workers.dev / pages.dev preview domains are treated as main app
  if (host.endsWith('.workers.dev') || host.endsWith('.pages.dev')) {
    return { kind: 'main', host, subdomain: null };
  }

  const cleanRoot = String(rootDomain || '').trim().toLowerCase();
  if (cleanRoot) {
    if (host === cleanRoot || host === `www.${cleanRoot}`) {
      return { kind: 'main', host, subdomain: null };
    }
    if (host.endsWith(`.${cleanRoot}`)) {
      const sub = host.slice(0, -(cleanRoot.length + 1));
      if (sub && !sub.includes('.')) {
        return { kind: 'subdomain', host, subdomain: sub };
      }
      return { kind: 'main', host, subdomain: null };
    }
  }

  return { kind: 'custom', host, subdomain: null };
}

export function buildSiteUrls(site, env, request) {
  const rootDomain = getRootDomain(env);
  const requestUrl = request ? new URL(request.url) : null;
  const origin = requestUrl ? requestUrl.origin : `https://${rootDomain}`;
  const isLocal =
    requestUrl &&
    (requestUrl.hostname === 'localhost' ||
      requestUrl.hostname === '127.0.0.1' ||
      requestUrl.hostname.endsWith('.localhost'));
  const portSuffix = requestUrl && requestUrl.port ? `:${requestUrl.port}` : '';

  const subdomainHost = `${site.subdomain}.${rootDomain}`;
  const subdomainUrl = `https://${subdomainHost}`;
  const localSubdomainUrl = isLocal ? `http://${site.subdomain}.localhost${portSuffix}` : null;
  const previewPathUrl = `${origin}/s/${site.subdomain}`;
  const customDomainUrl = site.custom_domain ? `https://${site.custom_domain}` : null;
  const cnameTarget = getCnameTarget(env, site.subdomain);

  const customActive = Boolean(site.custom_domain && site.custom_domain_status === 'active');
  const primaryUrl = customActive && customDomainUrl ? customDomainUrl : subdomainUrl;

  return {
    rootDomain,
    subdomainHost,
    subdomainUrl,
    localSubdomainUrl,
    previewPathUrl,
    customDomainUrl,
    primaryUrl,
    cnameTarget,
  };
}

export function getDnsInstructions(customDomain, cnameTarget) {
  const parts = customDomain.split('.');
  const isApex = parts.length === 2;
  const hostLabel = isApex ? '@' : parts.slice(0, -2).join('.');
  return {
    type: 'CNAME',
    host: hostLabel,
    fullHost: customDomain,
    target: cnameTarget,
    isApex,
    tip: isApex
      ? '你绑定的是根域名（@）。若你的 DNS 服务商（如 Cloudflare、DNSPod、阿里云）支持根域名 CNAME / ALIAS / ANAME 扁平化，可直接添加 CNAME 记录；否则建议绑定 www 子域名。'
      : `请前往你的域名服务商 DNS 控制台，添加一条主机记录为「${hostLabel}」、记录类型为「CNAME」、记录值为「${cnameTarget}」的解析记录。`,
  };
}

export async function verifyCustomDomainDns(customDomain, expectedTargets) {
  const normalizedExpected = new Set(
    expectedTargets
      .filter(Boolean)
      .map((t) => String(t).trim().toLowerCase().replace(/\.$/, ''))
  );

  try {
    const res = await fetch(
      `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(customDomain)}&type=CNAME`,
      {
        headers: { Accept: 'application/dns-json' },
      }
    );
    if (!res.ok) {
      return { verified: false, records: [], reason: `DNS 查询返回状态 ${res.status}` };
    }
    const data = await res.json();
    const answers = Array.isArray(data?.Answer) ? data.Answer : [];
    const cnameRecords = answers
      .filter((a) => a.type === 5 && typeof a.data === 'string')
      .map((a) => a.data.trim().toLowerCase().replace(/\.$/, ''));

    const matched = cnameRecords.some((rec) => normalizedExpected.has(rec));
    if (matched) {
      return { verified: true, records: cnameRecords, reason: 'CNAME 解析已生效' };
    }

    if (cnameRecords.length > 0) {
      return {
        verified: false,
        records: cnameRecords,
        reason: `当前检测到 CNAME 指向 ${cnameRecords.join(', ')}，尚未指向目标地址`,
      };
    }

    return {
      verified: false,
      records: [],
      reason: '暂未检测到该域名的 CNAME 解析记录，通常 DNS 生效需要 1~10 分钟，请稍后再试',
    };
  } catch (err) {
    return {
      verified: false,
      records: [],
      reason: `DNS 查询暂时不可用：${String(err?.message || err)}`,
    };
  }
}

export function isCfSaasConfigured(env) {
  return Boolean(String(env?.CF_API_TOKEN || '').trim() && String(env?.CF_ZONE_ID || '').trim());
}

export async function createCfCustomHostname(env, customDomain) {
  if (!isCfSaasConfigured(env)) return { enabled: false, id: null, status: null, error: null };
  try {
    const res = await fetch(
      `https://api.cloudflare.com/client/v4/zones/${env.CF_ZONE_ID}/custom_hostnames`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.CF_API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          hostname: customDomain,
          ssl: {
            method: 'http',
            type: 'dv',
            settings: { min_tls_version: '1.2' },
          },
        }),
      }
    );
    const data = await res.json();
    if (!res.ok || !data?.success) {
      const msg = data?.errors?.[0]?.message || 'Cloudflare Custom Hostname 创建失败';
      return { enabled: true, id: null, status: null, error: msg };
    }
    return {
      enabled: true,
      id: data.result?.id || null,
      status: data.result?.status || 'pending',
      sslStatus: data.result?.ssl?.status || 'initializing',
      error: null,
    };
  } catch (err) {
    return { enabled: true, id: null, status: null, error: String(err?.message || err) };
  }
}

export async function getCfCustomHostname(env, hostnameId) {
  if (!isCfSaasConfigured(env) || !hostnameId) return null;
  try {
    const res = await fetch(
      `https://api.cloudflare.com/client/v4/zones/${env.CF_ZONE_ID}/custom_hostnames/${hostnameId}`,
      {
        headers: { Authorization: `Bearer ${env.CF_API_TOKEN}` },
      }
    );
    const data = await res.json();
    if (!res.ok || !data?.success) return null;
    return {
      status: data.result?.status || 'pending',
      sslStatus: data.result?.ssl?.status || 'initializing',
      verificationErrors: data.result?.verification_errors || [],
    };
  } catch {
    return null;
  }
}

export async function deleteCfCustomHostname(env, hostnameId) {
  if (!isCfSaasConfigured(env) || !hostnameId) return;
  await fetch(
    `https://api.cloudflare.com/client/v4/zones/${env.CF_ZONE_ID}/custom_hostnames/${hostnameId}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${env.CF_API_TOKEN}` },
    }
  ).catch(() => {});
}
