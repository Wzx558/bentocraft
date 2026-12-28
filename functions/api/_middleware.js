import {
  COOKIE_NAME,
  jsonResponse,
  parseCookies,
  verifySessionToken,
} from '../_lib/auth.js';

function isPublicRequest(pathname, method) {
  if (
    pathname === '/api/auth/status' ||
    pathname === '/api/auth/login' ||
    pathname === '/api/auth/logout'
  ) {
    return true;
  }
  if (pathname === '/api/page' && method === 'GET') {
    return true;
  }
  if (pathname === '/api/fetch-meta' && method === 'GET') {
    return true;
  }
  return false;
}

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const method = request.method.toUpperCase();

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  if (!isPublicRequest(url.pathname, method)) {
    if (!env.ADMIN_PASSWORD) {
      return jsonResponse(
        {
          error: '尚未配置 ADMIN_PASSWORD 环境变量，请先在 Cloudflare 后台设置管理密码。',
          code: 'NOT_CONFIGURED',
        },
        503
      );
    }

    const cookies = parseCookies(request.headers.get('Cookie'));
    const token = cookies[COOKIE_NAME];
    const ok = await verifySessionToken(env, token);
    if (!ok) {
      return jsonResponse({ error: '请先输入管理密码解锁云端发布权限', code: 'UNAUTHORIZED' }, 401);
    }
  }

  try {
    return await next();
  } catch (err) {
    if (err?.message === 'LINKS_KV_NOT_BOUND') {
      return jsonResponse(
        {
          error: '未检测到 LINKS_KV 命名空间绑定，请在 Cloudflare Settings -> Bindings 中绑定变量名为 LINKS_KV 的 KV。',
          code: 'KV_NOT_BOUND',
        },
        500
      );
    }
    return jsonResponse(
      { error: '服务器处理请求时出错，请稍后重试。', detail: String(err?.message || err) },
      500
    );
  }
}
