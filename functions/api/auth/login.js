import {
  buildSessionCookie,
  createSessionToken,
  isSecureRequest,
  jsonResponse,
  timingSafeEqual,
} from '../../_lib/auth.js';

const MAX_ATTEMPTS = 10;
const WINDOW_SECONDS = 15 * 60;

export async function onRequestPost({ request, env }) {
  if (!env.ADMIN_PASSWORD || !String(env.ADMIN_PASSWORD).trim()) {
    return jsonResponse(
      { error: '服务端尚未设置 ADMIN_PASSWORD 环境变量。' },
      503
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: '请求格式错误' }, 400);
  }

  const password = String(body?.password ?? '');
  const remember = body?.remember !== false;

  const clientIp =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For') ||
    'local';
  const rateKey = `bentocraft:ratelimit:${clientIp}`;

  if (env.LINKS_KV) {
    const failedCount = Number((await env.LINKS_KV.get(rateKey)) || 0);
    if (failedCount >= MAX_ATTEMPTS) {
      return jsonResponse(
        { error: '尝试次数过多，请 15 分钟后再试。' },
        429
      );
    }
  }

  const valid = await timingSafeEqual(password, String(env.ADMIN_PASSWORD));
  if (!valid) {
    if (env.LINKS_KV) {
      const current = Number((await env.LINKS_KV.get(rateKey)) || 0);
      await env.LINKS_KV.put(rateKey, String(current + 1), {
        expirationTtl: WINDOW_SECONDS,
      });
    }
    return jsonResponse({ error: '密码错误，请重试。' }, 401);
  }

  if (env.LINKS_KV) {
    await env.LINKS_KV.delete(rateKey);
  }

  const ttlSeconds = remember ? 30 * 24 * 60 * 60 : 12 * 60 * 60;
  const token = await createSessionToken(env, ttlSeconds);
  const cookie = buildSessionCookie(token, ttlSeconds, isSecureRequest(request));

  return jsonResponse({ ok: true }, 200, { 'Set-Cookie': cookie });
}
