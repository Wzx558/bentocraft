import {
  buildClearCookie,
  buildSessionCookie,
  createUserSessionToken,
  getSessionFromRequest,
  hashPassword,
  isSecureRequest,
  jsonResponse,
  validateEmail,
  verifyPassword,
} from '../../_lib/auth.js';
import {
  createDefaultSitePage,
  createUser,
  createUserSite,
  findSiteByUserId,
  findUserByEmail,
  findUserById,
  generateUniqueRandomSubdomain,
  isSubdomainAvailable,
} from '../../_lib/db.js';
import {
  getCnameTarget,
  getRootDomain,
  isCfSaasConfigured,
  validateSubdomain,
} from '../../_lib/domains.js';
import { serializeSite, serializeUser } from '../../_lib/serialize.js';

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;

export async function handleAuthMe({ request, env }) {
  const rootDomain = getRootDomain(env);
  const cnameTarget = getCnameTarget(env);
  const dbBound = Boolean(env?.DB);
  const cfSaasEnabled = isCfSaasConfigured(env);

  if (!dbBound) {
    return jsonResponse({
      available: true,
      dbBound: false,
      rootDomain,
      cnameTarget,
      cfSaasEnabled,
      authenticated: false,
      user: null,
      site: null,
    });
  }

  const session = await getSessionFromRequest(request, env);
  if (!session) {
    return jsonResponse({
      available: true,
      dbBound: true,
      rootDomain,
      cnameTarget,
      cfSaasEnabled,
      authenticated: false,
      user: null,
      site: null,
    });
  }

  const userRow = await findUserById(env, session.userId);
  if (!userRow) {
    return jsonResponse(
      {
        available: true,
        dbBound: true,
        rootDomain,
        cnameTarget,
        cfSaasEnabled,
        authenticated: false,
        user: null,
        site: null,
      },
      200,
      { 'Set-Cookie': buildClearCookie(isSecureRequest(request)) }
    );
  }

  const siteRow = await findSiteByUserId(env, userRow.id);
  return jsonResponse({
    available: true,
    dbBound: true,
    rootDomain,
    cnameTarget,
    cfSaasEnabled,
    authenticated: true,
    user: serializeUser(userRow),
    site: serializeSite(siteRow, env, request, true),
  });
}

export async function handleAuthRegister({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: '无效的请求数据' }, 400);
  }

  const email = validateEmail(body?.email);
  if (!email) {
    return jsonResponse({ error: '请输入有效的电子邮箱地址' }, 400);
  }

  const password = String(body?.password || '');
  if (password.length < 6 || password.length > 128) {
    return jsonResponse({ error: '密码长度需在 6 到 128 位之间' }, 400);
  }

  const displayName = String(body?.displayName || '').trim().slice(0, 40) || email.split('@')[0];

  const existingUser = await findUserByEmail(env, email);
  if (existingUser) {
    return jsonResponse({ error: '该邮箱已被注册，请直接登录' }, 409);
  }

  const rootDomain = getRootDomain(env);
  const rawDesired = String(body?.desiredSubdomain || '').trim();
  let assignedSubdomain = '';
  let isRandomSubdomain = false;
  let fallbackReason = null;

  if (rawDesired) {
    const check = validateSubdomain(rawDesired, rootDomain);
    if (check.valid && (await isSubdomainAvailable(env, check.normalized))) {
      assignedSubdomain = check.normalized;
      isRandomSubdomain = false;
    } else {
      assignedSubdomain = await generateUniqueRandomSubdomain(env);
      isRandomSubdomain = true;
      fallbackReason = check.valid ? 'taken' : 'invalid';
    }
  } else {
    assignedSubdomain = await generateUniqueRandomSubdomain(env);
    isRandomSubdomain = true;
    fallbackReason = 'empty';
  }

  const passwordHash = await hashPassword(password);
  let userRow;
  try {
    userRow = await createUser(env, { email, passwordHash, displayName });
  } catch (err) {
    if (String(err?.message || '').toLowerCase().includes('unique')) {
      return jsonResponse({ error: '该邮箱已被注册，请直接登录' }, 409);
    }
    throw err;
  }

  const initialPage = body?.initialPage || createDefaultSitePage(displayName);
  let siteRow;
  try {
    siteRow = await createUserSite(env, {
      userId: userRow.id,
      subdomain: assignedSubdomain,
      isRandomSubdomain,
      page: initialPage,
      isPublished: false,
    });
  } catch {
    // Rare race on subdomain uniqueness: retry with fresh random numeric subdomain
    const fallbackSub = await generateUniqueRandomSubdomain(env);
    siteRow = await createUserSite(env, {
      userId: userRow.id,
      subdomain: fallbackSub,
      isRandomSubdomain: true,
      page: initialPage,
      isPublished: false,
    });
    fallbackReason = 'taken';
  }

  const token = await createUserSessionToken(env, userRow, SESSION_TTL_SECONDS);
  const cookie = buildSessionCookie(token, SESSION_TTL_SECONDS, isSecureRequest(request));

  return jsonResponse(
    {
      ok: true,
      token,
      user: serializeUser(userRow),
      site: serializeSite(siteRow, env, request, true),
      fallbackReason,
    },
    201,
    { 'Set-Cookie': cookie }
  );
}

export async function handleAuthLogin({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: '无效的请求数据' }, 400);
  }

  const email = validateEmail(body?.email);
  const password = String(body?.password || '');
  if (!email || !password) {
    return jsonResponse({ error: '请输入邮箱和密码' }, 400);
  }

  const userRow = await findUserByEmail(env, email);
  if (!userRow) {
    return jsonResponse({ error: '邮箱或密码错误' }, 401);
  }

  const valid = await verifyPassword(password, userRow.password_hash);
  if (!valid) {
    return jsonResponse({ error: '邮箱或密码错误' }, 401);
  }

  let siteRow = await findSiteByUserId(env, userRow.id);
  if (!siteRow) {
    const sub = await generateUniqueRandomSubdomain(env);
    siteRow = await createUserSite(env, {
      userId: userRow.id,
      subdomain: sub,
      isRandomSubdomain: true,
      page: createDefaultSitePage(userRow.display_name),
      isPublished: false,
    });
  }

  const token = await createUserSessionToken(env, userRow, SESSION_TTL_SECONDS);
  const cookie = buildSessionCookie(token, SESSION_TTL_SECONDS, isSecureRequest(request));

  return jsonResponse(
    {
      ok: true,
      token,
      user: serializeUser(userRow),
      site: serializeSite(siteRow, env, request, true),
    },
    200,
    { 'Set-Cookie': cookie }
  );
}

export async function handleAuthLogout({ request }) {
  return jsonResponse({ ok: true }, 200, {
    'Set-Cookie': buildClearCookie(isSecureRequest(request)),
  });
}
