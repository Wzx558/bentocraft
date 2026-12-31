import type { PageDocument } from './page';

export interface PlatformUser {
  id: string;
  email: string;
  displayName: string;
  createdAt: string;
}

export interface SiteUrls {
  rootDomain: string;
  subdomainHost: string;
  subdomainUrl: string;
  localSubdomainUrl: string | null;
  previewPathUrl: string;
  customDomainUrl: string | null;
  primaryUrl: string;
  cnameTarget: string;
}

export interface DnsInstructions {
  type: 'CNAME';
  host: string;
  fullHost: string;
  target: string;
  isApex: boolean;
  tip: string;
}

export interface SiteInfo {
  id: string;
  subdomain: string;
  isRandomSubdomain: boolean;
  customDomain: string | null;
  customDomainStatus: 'none' | 'pending' | 'active';
  redirectSubdomainToCustom: boolean;
  isPublished: boolean;
  publishedAt: string | null;
  updatedAt: string;
  urls: SiteUrls;
  dnsInstructions: DnsInstructions | null;
  page?: PageDocument | null;
}

export interface PlatformStatus {
  available: boolean;
  dbBound: boolean;
  rootDomain: string;
  cnameTarget: string;
  cfSaasEnabled: boolean;
  authenticated: boolean;
  user: PlatformUser | null;
  site: SiteInfo | null;
}

export interface SubdomainCheckResult {
  normalized: string;
  valid: boolean;
  available: boolean;
  reason: string | null;
  message: string;
  suggestedRandom: string | null;
  rootDomain: string;
}

export interface AuthResponse {
  ok: boolean;
  token?: string;
  user: PlatformUser;
  site: SiteInfo;
  fallbackReason?: 'taken' | 'invalid' | 'empty' | null;
}

export interface PublishSiteResponse {
  ok: boolean;
  site: SiteInfo;
  usedRandomFallback: boolean;
  fallbackReason: 'taken' | 'invalid' | 'empty' | null;
}

export interface VerifyDomainResponse {
  ok: boolean;
  verified: boolean;
  dnsResult: {
    verified: boolean;
    records: string[];
    reason: string;
  };
  cfStatus?: {
    status: string;
    sslStatus: string;
    verificationErrors: string[];
  } | null;
  site: SiteInfo;
}

declare global {
  interface Window {
    __BENTOCRAFT_PUBLIC_SITE__?: SiteInfo;
  }
}
