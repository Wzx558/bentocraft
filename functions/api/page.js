import { jsonResponse } from '../_lib/auth.js';
import { readPublishedPage, writePublishedPage } from '../_lib/page-store.js';

export async function onRequestGet({ env }) {
  const result = await readPublishedPage(env);
  return jsonResponse(result);
}

export async function onRequestPut({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: '无效的 JSON 数据' }, 400);
  }

  const saved = await writePublishedPage(env, body);
  return jsonResponse({ ok: true, page: saved });
}
