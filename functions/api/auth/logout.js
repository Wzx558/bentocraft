import {
  buildClearCookie,
  isSecureRequest,
  jsonResponse,
} from '../../_lib/auth.js';

export async function onRequestPost({ request }) {
  const cookie = buildClearCookie(isSecureRequest(request));
  return jsonResponse({ ok: true }, 200, { 'Set-Cookie': cookie });
}
