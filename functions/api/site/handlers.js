import { jsonResponse } from '../../_lib/auth.js';
import {
  clearSiteCustomDomain,
  findSiteByCustomDomain,
  findSiteBySubdomain,
  findSiteByUserId,
  generateUniqueRandomSubdomain,
  isSubdomainAvailable,
  setSiteCustomDomain,
  updateSiteCustomDomainStatus,
  updateSiteRedirectOption,
  updateUserSitePublish,
  updateUserSiteSubdomain,
} from '../../_lib/db.js';
import {
  createCfCustomHostname,
  deleteCfCustomHostname,
  getCfCustomHostname,
  getCnameTarget,
  getDnsInstructions,
  getRootDomain,
  isCfSaasConfigured,
  validateCustomDomain,
  validateSubdomain,
  verifyCustomDomainDns,
} from '../../_lib/domains.js';
import { serializeSite } from '../../_lib/serialize.js';

export async function handleGetMySite({ request, env, user }) {
  const siteRow = await findSiteByUserId(env, user.id);
  return jsonResponse({
    site: serializeSite(siteRow, env, request, true),
  });
}

export async function handleCheckSubdomain({ request, env, user }) {
  const url = new URL(request.url);
  const rawName = url.searchParams.get('name') || '';
  const rootDomain = getRootDomain(env);
  const check = validateSubdomain(rawName, rootDomain);

  if (!check.valid) {
    const suggestedRandom = await generateUniqueRandomSubdomain(env);
    return jsonResponse({
      normalized: check.normalized,
      valid: false,
      available: false,
      reason: check.reason,
      message: check.message,
      suggestedRandom,
      rootDomain,
    });
  }

  const available = await isSubdomainAvailable(env, check.normalized, user?.id || null);
  if (!available) {
    const suggestedRandom = await generateUniqueRandomSubdomain(env);
    return jsonResponse({
      normalized: check.normalized,
      valid: true,
      available: false,
      reason: 'TAKEN',
      message: `${check.normalized}.${rootDomain} 已被其他用户占用，可直接换用随机数字域名 ${suggestedRandom}.${rootDomain}`,
      suggestedRandom,
      rootDomain,
    });
  }

  return jsonResponse({
    normalized: check.normalized,
    valid: true,
    available: true,
    reason: null,
    message: `${check.normalized}.${rootDomain} 可用`,
    suggestedRandom: null,
    rootDomain,
  });
}

export async function handlePublishSite({ request, env, user }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: '无效的 JSON 数据' }, 400);
  }

  const page = body?.page;
  if (!page || typeof page !== 'object') {
    return jsonResponse({ error: '缺少页面配置数据' }, 400);
  }

  const rootDomain = getRootDomain(env);
  const existing = await findSiteByUserId(env, user.id);
  const hasDesiredInput = typeof body?.desiredSubdomain === 'string';
  const rawDesired = hasDesiredInput ? body.desiredSubdomain.trim() : '';

  let targetSubdomain = existing?.subdomain || '';
  let targetIsRandom = existing ? Boolean(existing.is_random_subdomain) : false;
  let usedRandomFallback = false;
  let fallbackReason = null;

  if (rawDesired) {
    const check = validateSubdomain(rawDesired, rootDomain);
    if (check.valid && (await isSubdomainAvailable(env, check.normalized, user.id))) {
      targetSubdomain = check.normalized;
      targetIsRandom = /^\d+$/.test(check.normalized) && Boolean(body?.isRandomSelection);
    } else {
      // Desired subdomain is taken or invalid -> auto-assign random numeric subdomain
      targetSubdomain = await generateUniqueRandomSubdomain(env);
      targetIsRandom = true;
      usedRandomFallback = true;
      fallbackReason = check.valid ? 'taken' : 'invalid';
    }
  } else if (!targetSubdomain || body?.forceRandom) {
    targetSubdomain = await generateUniqueRandomSubdomain(env);
    targetIsRandom = true;
    usedRandomFallback = true;
    fallbackReason = 'empty';
  }

  let saved;
  try {
    saved = await updateUserSitePublish(env, {
      userId: user.id,
      page,
      subdomain: targetSubdomain,
      isRandomSubdomain: targetIsRandom,
      isPublished: true,
    });
  } catch (err) {
    if (String(err?.message || '').toLowerCase().includes('unique')) {
      const freshRandom = await generateUniqueRandomSubdomain(env);
      saved = await updateUserSitePublish(env, {
        userId: user.id,
        page,
        subdomain: freshRandom,
        isRandomSubdomain: true,
        isPublished: true,
      });
      usedRandomFallback = true;
      fallbackReason = 'taken';
    } else {
      throw err;
    }
  }

  return jsonResponse({
    ok: true,
    site: serializeSite(saved, env, request, true),
    usedRandomFallback,
    fallbackReason,
  });
}

export async function handleUpdateSubdomain({ request, env, user }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: '无效的请求数据' }, 400);
  }

  const rootDomain = getRootDomain(env);
  const existing = await findSiteByUserId(env, user.id);
  if (!existing) {
    return jsonResponse({ error: '尚未创建站点，请先发布一次主页' }, 404);
  }

  const wantRandom = Boolean(body?.random);
  const rawDesired = String(body?.desiredSubdomain || '').trim();
  let nextSubdomain = '';
  let isRandomSubdomain = false;
  let usedRandomFallback = false;
  let fallbackReason = null;

  if (wantRandom || !rawDesired) {
    nextSubdomain = await generateUniqueRandomSubdomain(env);
    isRandomSubdomain = true;
    usedRandomFallback = !wantRandom;
    fallbackReason = wantRandom ? null : 'empty';
  } else {
    const check = validateSubdomain(rawDesired, rootDomain);
    if (check.valid && (await isSubdomainAvailable(env, check.normalized, user.id))) {
      nextSubdomain = check.normalized;
      isRandomSubdomain = false;
    } else if (body?.autoFallbackToRandom !== false) {
      nextSubdomain = await generateUniqueRandomSubdomain(env);
      isRandomSubdomain = true;
      usedRandomFallback = true;
      fallbackReason = check.valid ? 'taken' : 'invalid';
    } else {
      return jsonResponse(
        {
          error: check.valid ? '该子域名已被他人占用' : check.message,
          code: check.valid ? 'SUBDOMAIN_TAKEN' : 'SUBDOMAIN_INVALID',
        },
        409
      );
    }
  }

  const saved = await updateUserSiteSubdomain(env, {
    userId: user.id,
    subdomain: nextSubdomain,
    isRandomSubdomain,
  });

  return jsonResponse({
    ok: true,
    site: serializeSite(saved, env, request, false),
    usedRandomFallback,
    fallbackReason,
  });
}

export async function handleBindCustomDomain({ request, env, user }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: '无效的请求数据' }, 400);
  }

  const existing = await findSiteByUserId(env, user.id);
  if (!existing) {
    return jsonResponse({ error: '请先发布你的主页再绑定自定义域名' }, 404);
  }

  const rootDomain = getRootDomain(env);
  const check = validateCustomDomain(body?.customDomain, rootDomain);
  if (!check.valid) {
    return jsonResponse({ error: check.message }, 400);
  }

  const conflict = await findSiteByCustomDomain(env, check.domain);
  if (conflict && conflict.user_id !== user.id) {
    return jsonResponse({ error: '该自定义域名已被其他账号绑定' }, 409);
  }

  // Clean up previous Cloudflare custom hostname if switching domain
  if (existing.cf_hostname_id && existing.custom_domain !== check.domain) {
    await deleteCfCustomHostname(env, existing.cf_hostname_id);
  }

  const redirectSubdomainToCustom = body?.redirectSubdomainToCustom !== false;
  let cfHostnameId = existing.custom_domain === check.domain ? existing.cf_hostname_id : null;
  let cfNote = null;

  if (isCfSaasConfigured(env) && existing.custom_domain !== check.domain) {
    const cfResult = await createCfCustomHostname(env, check.domain);
    if (cfResult.error) {
      cfNote = cfResult.error;
    } else {
      cfHostnameId = cfResult.id;
    }
  }

  const saved = await setSiteCustomDomain(env, {
    userId: user.id,
    customDomain: check.domain,
    status: 'pending',
    cfHostnameId,
    redirectSubdomainToCustom,
  });

  const cnameTarget = getCnameTarget(env, saved.subdomain);

  return jsonResponse({
    ok: true,
    site: serializeSite(saved, env, request, false),
    dnsInstructions: getDnsInstructions(check.domain, cnameTarget),
    cfNote,
  });
}

export async function handleVerifyCustomDomain({ request, env, user }) {
  const existing = await findSiteByUserId(env, user.id);
  if (!existing || !existing.custom_domain) {
    return jsonResponse({ error: '当前未绑定自定义域名' }, 400);
  }

  const rootDomain = getRootDomain(env);
  const cnameTarget = getCnameTarget(env, existing.subdomain);
  const expectedTargets = [
    cnameTarget,
    `${existing.subdomain}.${rootDomain}`,
    `cname.${rootDomain}`,
    rootDomain,
  ];

  // Check Cloudflare for SaaS status first if configured
  let cfStatus = null;
  if (isCfSaasConfigured(env) && existing.cf_hostname_id) {
    cfStatus = await getCfCustomHostname(env, existing.cf_hostname_id);
  }

  const dnsResult = await verifyCustomDomainDns(existing.custom_domain, expectedTargets);
  const cfActive = cfStatus?.status === 'active';
  const verified = Boolean(cfActive || dnsResult.verified);

  let saved = existing;
  if (verified && existing.custom_domain_status !== 'active') {
    saved = await updateSiteCustomDomainStatus(env, {
      userId: user.id,
      status: 'active',
    });
  }

  return jsonResponse({
    ok: true,
    verified,
    dnsResult,
    cfStatus,
    site: serializeSite(saved, env, request, false),
  });
}

export async function handlePatchCustomDomain({ request, env, user }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: '无效的请求数据' }, 400);
  }

  const existing = await findSiteByUserId(env, user.id);
  if (!existing) {
    return jsonResponse({ error: '站点不存在' }, 404);
  }

  const redirectSubdomainToCustom = Boolean(body?.redirectSubdomainToCustom);
  const saved = await updateSiteRedirectOption(env, {
    userId: user.id,
    redirectSubdomainToCustom,
  });

  return jsonResponse({
    ok: true,
    site: serializeSite(saved, env, request, false),
  });
}

export async function handleDeleteCustomDomain({ request, env, user }) {
  const existing = await findSiteByUserId(env, user.id);
  if (!existing) {
    return jsonResponse({ error: '站点不存在' }, 404);
  }

  if (existing.cf_hostname_id) {
    await deleteCfCustomHostname(env, existing.cf_hostname_id);
  }

  const saved = await clearSiteCustomDomain(env, user.id);
  return jsonResponse({
    ok: true,
    site: serializeSite(saved, env, request, false),
  });
}

export async function handlePublicSite({ request, env }) {
  const url = new URL(request.url);
  const subdomain = (url.searchParams.get('subdomain') || '').trim().toLowerCase();
  const host = (url.searchParams.get('host') || '').trim().toLowerCase();

  let siteRow = null;
  if (subdomain) {
    siteRow = await findSiteBySubdomain(env, subdomain);
  } else if (host) {
    siteRow = await findSiteByCustomDomain(env, host);
  }

  if (!siteRow || !siteRow.is_published) {
    return jsonResponse({ exists: false, site: null }, 404);
  }

  return jsonResponse({
    exists: true,
    site: serializeSite(siteRow, env, request, true),
  });
}
