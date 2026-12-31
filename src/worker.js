import { getSessionFromRequest, jsonResponse } from '../functions/_lib/auth.js';
import {
  findSiteByCustomDomain,
  findSiteBySubdomain,
  findUserById,
} from '../functions/_lib/db.js';
import { extractSubdomainFromHost, getRootDomain } from '../functions/_lib/domains.js';
import { serializeSite } from '../functions/_lib/serialize.js';
import {
  handleAuthLogin,
  handleAuthLogout,
  handleAuthMe,
  handleAuthRegister,
} from '../functions/api/auth/handlers.js';
import {
  handleBindCustomDomain,
  handleCheckSubdomain,
  handleDeleteCustomDomain,
  handleGetMySite,
  handlePatchCustomDomain,
  handlePublicSite,
  handlePublishSite,
  handleUpdateSubdomain,
  handleVerifyCustomDomain,
} from '../functions/api/site/handlers.js';
import { onRequestGet as fetchMetaGet } from '../functions/api/fetch-meta.js';

function escapeHtmlAttr(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeJsonForScript(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function renderNotFoundSitePage({ title, subtitle, ctaUrl, ctaLabel }) {
  const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtmlAttr(title)} · BentoCraft</title>
  <style>
    body { margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; background:#fbfbfd; color:#131517; min-height:100vh; display:grid; place-items:center; padding:24px; }
    .card { max-width:440px; width:100%; background:#fff; border:1px solid #e4e7ec; border-radius:16px; padding:32px 28px; box-shadow:0 8px 28px rgba(16,24,40,0.06); text-align:center; }
    .badge { display:inline-block; padding:4px 10px; border-radius:999px; background:#f2f4f7; color:#475467; font-size:12px; font-weight:600; margin-bottom:14px; font-family:ui-monospace,SFMono-Regular,Menlo,monospace; }
    h1 { margin:0 0 10px; font-size:20px; font-weight:650; letter-spacing:-0.02em; }
    p { margin:0 0 22px; font-size:14px; line-height:1.6; color:#475467; }
    a { display:inline-flex; align-items:center; justify-content:center; height:40px; padding:0 18px; border-radius:9px; background:#131517; color:#fff; text-decoration:none; font-size:13.5px; font-weight:600; }
    a:hover { background:#272b30; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">BENTOCRAFT</div>
    <h1>${escapeHtmlAttr(title)}</h1>
    <p>${escapeHtmlAttr(subtitle)}</p>
    <a href="${escapeHtmlAttr(ctaUrl)}">${escapeHtmlAttr(ctaLabel)}</a>
  </div>
</body>
</html>`;
  return new Response(html, {
    status: 404,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

async function renderHydratedPublicSite(request, env, siteRow) {
  const serialized = serializeSite(siteRow, env, request, true);
  const indexRes = await env.ASSETS.fetch(new Request(new URL('/index.html', request.url)));
  let html = await indexRes.text();

  const pageTitle = serialized?.page?.meta?.pageTitle || '个人主页';
  const pageDesc = serialized?.page?.meta?.pageDescription || '由 BentoCraft 打造的个人网站';
  const bootstrapScript = `<script>window.__BENTOCRAFT_PUBLIC_SITE__=${safeJsonForScript(serialized)};</script>`;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlAttr(pageTitle)}</title>`);
  if (/<meta\s+name="description"/i.test(html)) {
    html = html.replace(
      /<meta\s+name="description"[^>]*>/i,
      `<meta name="description" content="${escapeHtmlAttr(pageDesc)}" />`
    );
  }
  html = html.replace('</head>', `${bootstrapScript}\n  </head>`);

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=30, stale-while-revalidate=120',
    },
  });
}

async function requireAuthUser(request, env) {
  const session = await getSessionFromRequest(request, env);
  if (!session) return null;
  return findUserById(env, session.userId);
}

function applyCorsHeaders(request, response) {
  const origin = request.headers.get('Origin');
  if (!origin) return response;
  const headers = new Headers(response.headers);
  headers.set('Access-Control-Allow-Origin', origin);
  headers.set('Access-Control-Allow-Credentials', 'true');
  headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  headers.set('Vary', 'Origin');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

async function routeApi(request, env) {
  const url = new URL(request.url);
  const { pathname } = url;
  const method = request.method.toUpperCase();

  if (method === 'OPTIONS') {
    return applyCorsHeaders(request, new Response(null, { status: 204 }));
  }

  try {
    // Public auth & metadata endpoints
    if (pathname === '/api/auth/me') {
      if (method === 'GET') return handleAuthMe({ request, env });
      return jsonResponse({ error: 'Method Not Allowed' }, 405);
    }

    if (pathname === '/api/auth/register') {
      if (method === 'POST') return handleAuthRegister({ request, env });
      return jsonResponse({ error: 'Method Not Allowed' }, 405);
    }

    if (pathname === '/api/auth/login') {
      if (method === 'POST') return handleAuthLogin({ request, env });
      return jsonResponse({ error: 'Method Not Allowed' }, 405);
    }

    if (pathname === '/api/auth/logout') {
      if (method === 'POST') return handleAuthLogout({ request, env });
      return jsonResponse({ error: 'Method Not Allowed' }, 405);
    }

    if (pathname === '/api/fetch-meta') {
      if (method === 'GET') return fetchMetaGet({ request, env });
      return jsonResponse({ error: 'Method Not Allowed' }, 405);
    }

    if (pathname === '/api/public/site') {
      if (method === 'GET') return handlePublicSite({ request, env });
      return jsonResponse({ error: 'Method Not Allowed' }, 405);
    }

    if (pathname === '/api/site/check-subdomain') {
      if (method === 'GET') {
        const user = await requireAuthUser(request, env).catch(() => null);
        return handleCheckSubdomain({ request, env, user });
      }
      return jsonResponse({ error: 'Method Not Allowed' }, 405);
    }

    // Authenticated endpoints
    const user = await requireAuthUser(request, env);
    if (!user) {
      return jsonResponse({ error: '请先登录或注册账号', code: 'UNAUTHORIZED' }, 401);
    }

    if (pathname === '/api/site') {
      if (method === 'GET') return handleGetMySite({ request, env, user });
      return jsonResponse({ error: 'Method Not Allowed' }, 405);
    }

    if (pathname === '/api/site/publish') {
      if (method === 'PUT' || method === 'POST') {
        return handlePublishSite({ request, env, user });
      }
      return jsonResponse({ error: 'Method Not Allowed' }, 405);
    }

    if (pathname === '/api/site/subdomain') {
      if (method === 'POST' || method === 'PUT') {
        return handleUpdateSubdomain({ request, env, user });
      }
      return jsonResponse({ error: 'Method Not Allowed' }, 405);
    }

    if (pathname === '/api/site/custom-domain') {
      if (method === 'POST' || method === 'PUT') {
        return handleBindCustomDomain({ request, env, user });
      }
      if (method === 'PATCH') {
        return handlePatchCustomDomain({ request, env, user });
      }
      if (method === 'DELETE') {
        return handleDeleteCustomDomain({ request, env, user });
      }
      return jsonResponse({ error: 'Method Not Allowed' }, 405);
    }

    if (pathname === '/api/site/custom-domain/verify') {
      if (method === 'POST') {
        return handleVerifyCustomDomain({ request, env, user });
      }
      return jsonResponse({ error: 'Method Not Allowed' }, 405);
    }

    return jsonResponse({ error: 'Not Found' }, 404);
  } catch (err) {
    if (err?.message === 'DB_NOT_BOUND') {
      return jsonResponse(
        {
          error: '尚未绑定 Cloudflare D1 数据库（变量名 DB）。请在 wrangler.toml 或 Cloudflare Dashboard 绑定 D1 后重试。',
          code: 'DB_NOT_BOUND',
        },
        503
      );
    }
    return jsonResponse(
      { error: '服务器处理请求时出错，请稍后重试', detail: String(err?.message || err) },
      500
    );
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    // 1. API Routes
    if (pathname.startsWith('/api/')) {
      const apiRes = await routeApi(request, env);
      return applyCorsHeaders(request, apiRes);
    }

    // 2. Static assets (JS/CSS/icons/manifest/sw) pass straight through for ALL hosts
    const isAssetPath =
      pathname.startsWith('/assets/') ||
      pathname === '/manifest.webmanifest' ||
      pathname === '/sw.js' ||
      pathname === '/favicon.ico' ||
      /\.[a-z0-9]{2,6}$/i.test(pathname);

    if (isAssetPath && env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    const rootDomain = getRootDomain(env);
    const hostInfo = extractSubdomainFromHost(request.headers.get('Host') || url.host, rootDomain);
    const mainAppUrl =
      url.hostname.endsWith('.localhost')
        ? `http://localhost${url.port ? `:${url.port}` : ''}`
        : `https://${rootDomain}`;

    // 3. Subdomain host routing: <subdomain>.<ROOT_DOMAIN> or <subdomain>.localhost
    if (hostInfo.kind === 'subdomain' && hostInfo.subdomain && env.DB) {
      try {
        const siteRow = await findSiteBySubdomain(env, hostInfo.subdomain);
        if (!siteRow || !siteRow.is_published) {
          return renderNotFoundSitePage({
            title: `${hostInfo.subdomain}.${rootDomain} 尚未上线`,
            subtitle: siteRow
              ? '该子域名已被认领，但站长尚未点击发布公开主页。'
              : '这个子域名目前空闲！注册 BentoCraft 账号即可免费认领并 1 分钟创建你的个人网站。',
            ctaUrl: mainAppUrl,
            ctaLabel: siteRow ? '回到 BentoCraft' : '立即免费认领此域名',
          });
        }

        // If custom domain is active & redirect is enabled, 301 redirect subdomain -> customer domain!
        const skipRedirect = url.searchParams.get('no_redirect') === '1';
        if (
          !skipRedirect &&
          siteRow.custom_domain &&
          siteRow.custom_domain_status === 'active' &&
          siteRow.redirect_subdomain_to_custom
        ) {
          const target = `https://${siteRow.custom_domain}${pathname}${url.search}`;
          return Response.redirect(target, 301);
        }

        if (env.ASSETS) {
          return renderHydratedPublicSite(request, env, siteRow);
        }
      } catch {
        // Fall through if DB unavailable
      }
    }

    // 4. Customer custom domain host routing: e.g. jack.me -> serve customer's site
    if (hostInfo.kind === 'custom' && hostInfo.host && env.DB) {
      try {
        const siteRow = await findSiteByCustomDomain(env, hostInfo.host);
        if (!siteRow || !siteRow.is_published) {
          return renderNotFoundSitePage({
            title: `${hostInfo.host} 尚未绑定公开主页`,
            subtitle: '该域名尚未在 BentoCraft 完成绑定或主页尚未发布。如果你是域名所有者，请登录工作台完成绑定并点击发布。',
            ctaUrl: mainAppUrl,
            ctaLabel: '前往 BentoCraft 工作台',
          });
        }
        if (env.ASSETS) {
          return renderHydratedPublicSite(request, env, siteRow);
        }
      } catch {
        // Fall through
      }
    }

    // 5. Path preview fallback on main host: /s/<subdomain> (works even without wildcard DNS!)
    const pathMatch = pathname.match(/^\/s\/([a-z0-9-]+)\/?$/i);
    if (pathMatch && env.DB && env.ASSETS) {
      const sub = pathMatch[1].toLowerCase();
      try {
        const siteRow = await findSiteBySubdomain(env, sub);
        if (!siteRow || !siteRow.is_published) {
          return renderNotFoundSitePage({
            title: `站点 ${sub} 尚未发布`,
            subtitle: '未找到该地址对应的公开主页，可能尚未发布或已被站长修改了子域名。',
            ctaUrl: '/',
            ctaLabel: '回到 BentoCraft 首页',
          });
        }

        const skipRedirect = url.searchParams.get('no_redirect') === '1';
        if (
          !skipRedirect &&
          siteRow.custom_domain &&
          siteRow.custom_domain_status === 'active' &&
          siteRow.redirect_subdomain_to_custom
        ) {
          return Response.redirect(`https://${siteRow.custom_domain}`, 301);
        }

        return renderHydratedPublicSite(request, env, siteRow);
      } catch {
        // Fall through
      }
    }

    // 6. Main BentoCraft App SPA fallback
    if (env.ASSETS) {
      const response = await env.ASSETS.fetch(request);
      if (response.status === 404 && !pathname.includes('.')) {
        return env.ASSETS.fetch(new Request(new URL('/index.html', request.url), request));
      }
      return response;
    }

    return new Response('Not Found', { status: 404 });
  },
};
