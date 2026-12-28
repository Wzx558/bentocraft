import {
  COOKIE_NAME,
  jsonResponse,
  parseCookies,
  verifySessionToken,
} from '../../_lib/auth.js';

export async function onRequestGet({ request, env }) {
  const configured = Boolean(env.ADMIN_PASSWORD && String(env.ADMIN_PASSWORD).trim());
  const kvBound = Boolean(env.LINKS_KV);

  if (!configured) {
    return jsonResponse({
      authenticated: false,
      configured: false,
      kvBound,
    });
  }

  const cookies = parseCookies(request.headers.get('Cookie'));
  const token = cookies[COOKIE_NAME];
  const authenticated = await verifySessionToken(env, token);

  return jsonResponse({
    authenticated,
    configured: true,
    kvBound,
  });
}
