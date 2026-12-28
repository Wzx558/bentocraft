import { onRequest as apiMiddleware } from '../functions/api/_middleware.js';
import { onRequestGet as authStatusGet } from '../functions/api/auth/status.js';
import { onRequestPost as authLoginPost } from '../functions/api/auth/login.js';
import { onRequestPost as authLogoutPost } from '../functions/api/auth/logout.js';
import { onRequestGet as pageGet, onRequestPut as pagePut } from '../functions/api/page.js';
import { onRequestGet as fetchMetaGet } from '../functions/api/fetch-meta.js';
import { jsonResponse } from '../functions/_lib/auth.js';

async function routeApi(request, env) {
  const { pathname } = new URL(request.url);
  const method = request.method.toUpperCase();

  if (pathname === '/api/auth/status') {
    if (method === 'GET') return authStatusGet({ request, env });
    return jsonResponse({ error: 'Method Not Allowed' }, 405);
  }

  if (pathname === '/api/auth/login') {
    if (method === 'POST') return authLoginPost({ request, env });
    return jsonResponse({ error: 'Method Not Allowed' }, 405);
  }

  if (pathname === '/api/auth/logout') {
    if (method === 'POST') return authLogoutPost({ request, env });
    return jsonResponse({ error: 'Method Not Allowed' }, 405);
  }

  if (pathname === '/api/page') {
    if (method === 'GET') return pageGet({ request, env });
    if (method === 'PUT') return pagePut({ request, env });
    return jsonResponse({ error: 'Method Not Allowed' }, 405);
  }

  if (pathname === '/api/fetch-meta') {
    if (method === 'GET') return fetchMetaGet({ request, env });
    return jsonResponse({ error: 'Method Not Allowed' }, 405);
  }

  return jsonResponse({ error: 'Not Found' }, 404);
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    if (pathname.startsWith('/api/')) {
      return apiMiddleware({
        request,
        env,
        next: () => routeApi(request, env),
      });
    }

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
