import { buildSiteUrls, getDnsInstructions } from './domains.js';
import { parseSitePage } from './db.js';

export function serializeUser(userRow) {
  if (!userRow) return null;
  return {
    id: userRow.id,
    email: userRow.email,
    displayName: userRow.display_name || userRow.email.split('@')[0],
    createdAt: userRow.created_at,
  };
}

export function serializeSite(siteRow, env, request, includePage = true) {
  if (!siteRow) return null;
  const urls = buildSiteUrls(siteRow, env, request);
  const dnsInstructions = siteRow.custom_domain
    ? getDnsInstructions(siteRow.custom_domain, urls.cnameTarget)
    : null;

  return {
    id: siteRow.id,
    subdomain: siteRow.subdomain,
    isRandomSubdomain: Boolean(siteRow.is_random_subdomain),
    customDomain: siteRow.custom_domain || null,
    customDomainStatus: siteRow.custom_domain_status || 'none',
    redirectSubdomainToCustom: Boolean(siteRow.redirect_subdomain_to_custom),
    isPublished: Boolean(siteRow.is_published),
    publishedAt: siteRow.published_at || null,
    updatedAt: siteRow.updated_at,
    urls,
    dnsInstructions,
    ...(includePage ? { page: parseSitePage(siteRow) } : {}),
  };
}
