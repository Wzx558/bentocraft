import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ArrowRightLeft,
  CheckCircle2,
  Cloud,
  Copy,
  Dices,
  Download,
  ExternalLink,
  Eye,
  FileCode2,
  GitBranch,
  Globe,
  LayoutGrid,
  Link2,
  LogIn,
  LogOut,
  Pencil,
  RefreshCw,
  Rocket,
  Server,
  Sparkles,
  Trash2,
  UserCheck,
  UserPlus,
  Workflow,
  X,
} from 'lucide-react';
import type { PageDocument } from '../types/page';
import type { PlatformStatus, SiteInfo, SubdomainCheckResult } from '../types/platform';
import { THEME_PRESETS } from '../data/themes';
import { downloadStandaloneHtml } from '../utils/htmlExporter';
import {
  bindCustomDomain,
  checkSubdomainAvailability,
  getApiBaseUrl,
  publishUserSite,
  removeCustomDomain,
  setApiBaseUrl,
  updateCustomDomainRedirect,
  verifyCustomDomain,
} from '../utils/cloudApi';
import type { AuthModalMode } from './AuthModal';

interface FlowLauncherProps {
  page: PageDocument;
  platformStatus: PlatformStatus;
  onEnterWorkspace: () => void;
  onEnterFullscreenPreview: () => void;
  onOpenAuth: (mode: AuthModalMode) => void;
  onLogout: () => Promise<void>;
  onSiteUpdated: (site: SiteInfo) => void;
  onRefreshPlatform: () => Promise<void>;
  onOpenCommand: () => void;
  onOpenExportModal: () => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

const DEMO_TAKEN_NAMES = new Set(['alice', 'admin', 'demo', 'test', 'root', 'www', 'studio', 'api']);

function makeLocalRandomDigits(): string {
  return String(100000 + Math.floor(Math.random() * 900000));
}

function normalizeLocalSub(raw: string, rootDomain: string): string {
  let v = raw.trim().toLowerCase();
  v = v.replace(/^https?:\/\//, '').split('/')[0].split(':')[0].replace(/\.$/, '');
  const suffix = `.${rootDomain.toLowerCase()}`;
  if (v.endsWith(suffix)) v = v.slice(0, -suffix.length);
  return v;
}

function FlowConnector({
  active,
  tone = 'accent',
  label,
}: {
  active: boolean;
  tone?: 'accent' | 'success' | 'amber';
  label?: string;
}) {
  const strokeColor = !active
    ? '#d0d5dd'
    : tone === 'success'
      ? '#0e8345'
      : tone === 'amber'
        ? '#b54708'
        : '#266df0';

  return (
    <div className="relative w-[54px] xl:w-[68px] shrink-0 flex flex-col items-center justify-center self-center select-none">
      {label && (
        <span
          className={`mb-1.5 px-1.5 py-[2px] rounded-full text-[10px] font-semibold border whitespace-nowrap ${
            active
              ? tone === 'success'
                ? 'bg-[var(--fit-bg)] text-[var(--fit-fg)] border-[var(--fit-border)]'
                : tone === 'amber'
                  ? 'bg-[var(--reach-bg)] text-[var(--reach-fg)] border-[var(--reach-border)]'
                  : 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent-border)]'
              : 'bg-[var(--bg)] text-[var(--ink-3)] border-[var(--line)]'
          }`}
          style={{ fontFamily: 'var(--mono)' }}
        >
          {label}
        </span>
      )}
      <svg
        viewBox="0 0 68 24"
        className="w-full h-[24px] overflow-visible"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M 0 12 C 20 12, 48 12, 62 12"
          stroke={active ? strokeColor : '#d0d5dd'}
          strokeWidth={active ? 2 : 1.5}
          strokeOpacity={active ? 0.28 : 0.8}
        />
        {active && (
          <path
            d="M 0 12 C 20 12, 48 12, 62 12"
            stroke={strokeColor}
            strokeWidth={2}
            className="bc-flow-edge-animated"
          />
        )}
        <circle cx="2" cy="12" r="3" fill={active ? strokeColor : '#cbd2dc'} />
        <path
          d="M 58 7.5 L 64.5 12 L 58 16.5"
          stroke={active ? strokeColor : '#cbd2dc'}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function FlowLauncher({
  page,
  platformStatus,
  onEnterWorkspace,
  onEnterFullscreenPreview,
  onOpenAuth,
  onLogout,
  onSiteUpdated,
  onRefreshPlatform,
  onOpenCommand,
  onOpenExportModal,
  onNotify,
}: FlowLauncherProps) {
  const isCloudReady = platformStatus.available && platformStatus.dbBound;
  const site = platformStatus.site;
  const rootDomain = platformStatus.rootDomain || 'bentocraft.app';

  // Subdomain state
  const [desiredSub, setDesiredSub] = useState(site?.subdomain || '');
  const [fallbackDigits, setFallbackDigits] = useState<string>(() => makeLocalRandomDigits());
  const [subCheck, setSubCheck] = useState<SubdomainCheckResult | null>(null);
  const [checkingSub, setCheckingSub] = useState(false);

  // Custom domain state
  const [customExpanded, setCustomExpanded] = useState(Boolean(site?.customDomain));
  const [customInput, setCustomInput] = useState(site?.customDomain || '');
  const [localCustomDomain, setLocalCustomDomain] = useState('');
  const [localRedirectEnabled, setLocalRedirectEnabled] = useState(true);
  const [bindingCustom, setBindingCustom] = useState(false);
  const [verifyingCustom, setVerifyingCustom] = useState(false);
  const [dnsFeedback, setDnsFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Publish / Demo Launch state
  const [publishing, setPublishing] = useState(false);
  const [localDemoPublished, setLocalDemoPublished] = useState<{
    subdomain: string;
    isRandom: boolean;
    customDomain: string;
    redirectToCustom: boolean;
  } | null>(null);

  // Cloud Server Endpoint Config Popover (for Desktop App connecting to remote Cloudflare Worker)
  const [serverPopoverOpen, setServerPopoverOpen] = useState(false);
  const [apiBaseInput, setApiBaseInput] = useState(() => getApiBaseUrl());
  const [reconnecting, setReconnecting] = useState(false);

  useEffect(() => {
    if (site?.subdomain) {
      setDesiredSub(site.subdomain);
    }
    if (site?.customDomain) {
      setCustomInput(site.customDomain);
      setCustomExpanded(true);
    }
  }, [site?.subdomain, site?.customDomain]);

  // Real-time subdomain check (Cloud API when connected, smart local check when offline demo)
  useEffect(() => {
    const trimmed = normalizeLocalSub(desiredSub, rootDomain);
    if (!trimmed) {
      setSubCheck(null);
      setCheckingSub(false);
      return;
    }

    if (isCloudReady && platformStatus.authenticated && trimmed === site?.subdomain) {
      setSubCheck({
        normalized: trimmed,
        valid: true,
        available: true,
        reason: null,
        message: '当前正在使用该子域名',
        suggestedRandom: null,
        rootDomain,
      });
      setCheckingSub(false);
      return;
    }

    if (!isCloudReady) {
      const validFormat =
        trimmed.length >= 3 &&
        trimmed.length <= 32 &&
        /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])$/.test(trimmed) &&
        !trimmed.includes('--');

      if (!validFormat) {
        setSubCheck({
          normalized: trimmed,
          valid: false,
          available: false,
          reason: 'INVALID',
          message: '需 3~32 位小写字母、数字或连字符',
          suggestedRandom: fallbackDigits,
          rootDomain,
        });
      } else if (DEMO_TAKEN_NAMES.has(trimmed)) {
        setSubCheck({
          normalized: trimmed,
          valid: true,
          available: false,
          reason: 'TAKEN',
          message: `${trimmed}.${rootDomain} 已被占领（演示），将自动切换为随机数字域名`,
          suggestedRandom: fallbackDigits,
          rootDomain,
        });
      } else {
        setSubCheck({
          normalized: trimmed,
          valid: true,
          available: true,
          reason: null,
          message: `${trimmed}.${rootDomain} 可用`,
          suggestedRandom: null,
          rootDomain,
        });
      }
      return;
    }

    let cancelled = false;
    setCheckingSub(true);
    const timer = setTimeout(async () => {
      try {
        const res = await checkSubdomainAvailability(trimmed);
        if (!cancelled) {
          setSubCheck(res);
          if (res.suggestedRandom) setFallbackDigits(res.suggestedRandom);
        }
      } catch {
        if (!cancelled) setSubCheck(null);
      } finally {
        if (!cancelled) setCheckingSub(false);
      }
    }, 280);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [desiredSub, fallbackDigits, isCloudReady, platformStatus.authenticated, rootDomain, site?.subdomain]);

  // Determine active routing branch for the flowchart visualization
  const activeBranch = useMemo<'custom-sub' | 'random-digits'>(() => {
    const trimmed = normalizeLocalSub(desiredSub, rootDomain);
    if (!trimmed) return 'random-digits';
    if (subCheck && subCheck.valid && subCheck.available) return 'custom-sub';
    return 'random-digits';
  }, [desiredSub, rootDomain, subCheck]);

  const effectiveSubdomain =
    activeBranch === 'custom-sub'
      ? normalizeLocalSub(desiredSub, rootDomain)
      : fallbackDigits;

  const activeCustomDomain = isCloudReady
    ? site?.customDomain || ''
    : localCustomDomain;

  const redirectToCustom = isCloudReady
    ? site
      ? site.redirectSubdomainToCustom
      : true
    : localRedirectEnabled;

  const isCustomActive = isCloudReady
    ? Boolean(site?.customDomain && site.customDomainStatus === 'active')
    : Boolean(localCustomDomain);

  const isPublished = isCloudReady ? Boolean(site?.isPublished) : Boolean(localDemoPublished);

  const finalLiveUrl = isCloudReady && site
    ? site.urls.primaryUrl
    : localDemoPublished
      ? localDemoPublished.customDomain && localDemoPublished.redirectToCustom
        ? `https://${localDemoPublished.customDomain}`
        : `https://${localDemoPublished.subdomain}.${rootDomain}`
      : isCustomActive && redirectToCustom && activeCustomDomain
        ? `https://${activeCustomDomain}`
        : `https://${effectiveSubdomain}.${rootDomain}`;

  const openablePreviewUrl = isCloudReady && site
    ? site.urls.localSubdomainUrl || site.urls.previewPathUrl
    : null;

  const activeTheme = THEME_PRESETS[page.theme.preset] || THEME_PRESETS.cream;
  const accountStepDone = isCloudReady ? platformStatus.authenticated : true;
  const pageStepDone = page.cards.length > 0;

  const copyText = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      onNotify(`已复制${label}`, 'success');
    } catch {
      onNotify('复制失败，请手动复制', 'error');
    }
  };

  const handleRollRandom = () => {
    const next = makeLocalRandomDigits();
    setFallbackDigits(next);
    setDesiredSub('');
    onNotify(`已生成随机数字域名：${next}.${rootDomain}`);
  };

  const handleFlowPublish = async () => {
    if (isCloudReady && !platformStatus.authenticated) {
      onOpenAuth('register');
      return;
    }

    if (!isCloudReady) {
      const assignedSub = effectiveSubdomain;
      const isRandom = activeBranch === 'random-digits';
      setLocalDemoPublished({
        subdomain: assignedSub,
        isRandom,
        customDomain: localCustomDomain,
        redirectToCustom: localRedirectEnabled,
      });
      onNotify(
        isRandom
          ? `本地演示：已自动分配随机数字域名 ${assignedSub}.${rootDomain}！连接云端后端后即可真实公网发布`
          : `本地演示：站点 ${assignedSub}.${rootDomain} 已就绪！可立即全屏预览或导出独立 HTML`,
        'success'
      );
      return;
    }

    setPublishing(true);
    try {
      const trimmed = normalizeLocalSub(desiredSub, rootDomain);
      const result = await publishUserSite({
        page,
        desiredSubdomain: trimmed,
        forceRandom: !trimmed,
      });
      onSiteUpdated(result.site);
      setDesiredSub(result.site.subdomain);
      if (result.usedRandomFallback) {
        onNotify(
          result.fallbackReason === 'taken'
            ? `目标域名已被占领，已自动分配随机数字域名 ${result.site.subdomain}.${rootDomain} 并上线！`
            : `已自动生成随机数字域名 ${result.site.subdomain}.${rootDomain} 并上线！`,
          'success'
        );
      } else {
        onNotify(`网站创建成功并上线：${result.site.urls.primaryUrl}`, 'success');
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '发布失败', 'error');
    } finally {
      setPublishing(false);
    }
  };

  const handleBindCustom = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = customInput
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .split('/')[0];
    if (!cleaned) return;

    if (!isCloudReady) {
      setLocalCustomDomain(cleaned);
      setCustomInput(cleaned);
      setDnsFeedback({
        ok: true,
        text: `演示模式已关联 ${cleaned}（线上连接 Cloudflare 后支持真实 CNAME 检测与 301 自动跳转）`,
      });
      onNotify(`已配置顾客自有域名：${cleaned}`, 'success');
      return;
    }

    if (!platformStatus.authenticated) {
      onOpenAuth('register');
      return;
    }

    setBindingCustom(true);
    setDnsFeedback(null);
    try {
      const res = await bindCustomDomain({
        customDomain: cleaned,
        redirectSubdomainToCustom: redirectToCustom,
      });
      onSiteUpdated(res.site);
      setCustomInput(res.site.customDomain || cleaned);
      onNotify('自有域名已保存，按下方 CNAME 解析后点击检测即可生效', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '绑定失败', 'error');
    } finally {
      setBindingCustom(false);
    }
  };

  const handleVerifyDns = async () => {
    if (!isCloudReady) {
      setDnsFeedback({
        ok: true,
        text: `本地演示模式：已模拟 ${localCustomDomain} CNAME 生效并开启子域名 301 指向`,
      });
      return;
    }
    setVerifyingCustom(true);
    setDnsFeedback(null);
    try {
      const res = await verifyCustomDomain();
      onSiteUpdated(res.site);
      setDnsFeedback({
        ok: res.verified,
        text: res.verified
          ? `CNAME 验证通过！${res.site.customDomain} 已生效`
          : res.dnsResult.reason || '尚未检测到有效 CNAME，请稍后重试',
      });
      if (res.verified) onNotify('自定义域名已生效！', 'success');
    } catch (err) {
      setDnsFeedback({ ok: false, text: err instanceof Error ? err.message : '检测失败' });
    } finally {
      setVerifyingCustom(false);
    }
  };

  const handleToggleRedirect = async () => {
    if (!isCloudReady) {
      setLocalRedirectEnabled((v) => !v);
      return;
    }
    if (!site) return;
    try {
      const res = await updateCustomDomainRedirect(!site.redirectSubdomainToCustom);
      onSiteUpdated(res.site);
      onNotify(
        res.site.redirectSubdomainToCustom
          ? '已开启：默认子域名将自动 301 指向顾客域名'
          : '已关闭 301 重定向'
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '切换失败', 'error');
    }
  };

  const handleRemoveCustom = async () => {
    if (!isCloudReady) {
      setLocalCustomDomain('');
      setCustomInput('');
      setDnsFeedback(null);
      return;
    }
    try {
      const res = await removeCustomDomain();
      onSiteUpdated(res.site);
      setCustomInput('');
      setDnsFeedback(null);
      onNotify('已解绑自定义域名');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '解绑失败', 'error');
    }
  };

  const handleSaveApiServer = async (e: FormEvent) => {
    e.preventDefault();
    setReconnecting(true);
    try {
      setApiBaseUrl(apiBaseInput);
      await onRefreshPlatform();
      setServerPopoverOpen(false);
      onNotify(apiBaseInput.trim() ? '已更新云端服务地址并重新检测连接' : '已切换为默认同源服务地址');
    } finally {
      setReconnecting(false);
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#f7f8fa] text-[var(--ink)] select-none">
      {/* 1. Native Desktop App Titlebar */}
      <header className="h-[52px] shrink-0 bg-white/95 backdrop-blur-md border-b border-[var(--line)] px-4 flex items-center justify-between gap-4 z-30">
        {/* Left: App Identity */}
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-[26px] h-[26px] rounded-[7px] bg-[var(--btn-dark)] text-white grid place-items-center shadow-[var(--shadow-btn)] shrink-0">
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" aria-hidden="true">
              <rect x="3" y="3" width="9" height="9" rx="2" fill="currentColor" />
              <rect x="14" y="3" width="7" height="9" rx="2" fill="#4f8bff" />
              <rect x="3" y="14" width="7" height="7" rx="2" fill="currentColor" fillOpacity="0.72" />
              <rect x="12" y="14" width="9" height="7" rx="2" fill="currentColor" fillOpacity="0.92" />
            </svg>
          </span>
          <span className="text-[14.5px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
            BentoCraft
          </span>
          <span
            className="px-1.5 py-[2px] rounded-[5px] bg-[var(--bg-muted)] border border-[var(--line)] text-[10px] font-semibold text-[var(--ink-3)] tracking-[0.04em]"
            style={{ fontFamily: 'var(--mono)' }}
          >
            FLOW STUDIO
          </span>
        </div>

        {/* Center: Primary Mode Switcher (Flowchart Guide <-> Page Canvas) */}
        <div className="inline-flex p-0.5 rounded-[9px] bg-[var(--bg-muted)] border border-[var(--line)]">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 h-[28px] px-3 rounded-[7px] bg-white text-[var(--ink)] text-[12.5px] font-semibold shadow-[var(--shadow-xs)] cursor-default"
          >
            <Workflow className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>建站流程图</span>
          </button>
          <button
            type="button"
            onClick={onEnterWorkspace}
            className="inline-flex items-center gap-1.5 h-[28px] px-3 rounded-[7px] text-[var(--ink-3)] hover:text-[var(--ink)] text-[12.5px] font-medium transition cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>画布编辑器</span>
            <span
              className="px-1 rounded bg-white/80 border border-[var(--line)] text-[10.5px] text-[var(--ink-2)]"
              style={{ fontFamily: 'var(--mono)' }}
            >
              {page.cards.length}
            </span>
          </button>
        </div>

        {/* Right: Cloud Server + Preview + Export */}
        <div className="flex items-center gap-2 shrink-0 relative">
          <button
            type="button"
            onClick={() => {
              setApiBaseInput(getApiBaseUrl());
              setServerPopoverOpen((v) => !v);
            }}
            title="配置桌面客户端连接的云端发布后端"
            className={`inline-flex items-center gap-1.5 h-[30px] px-2.5 rounded-[7px] border text-[12px] font-medium transition cursor-pointer ${
              isCloudReady
                ? 'bg-[var(--fit-bg)] text-[var(--fit-fg)] border-[var(--fit-border)]'
                : 'bg-[var(--bg-subtle)] text-[var(--ink-2)] border-[var(--line)] hover:border-[var(--line-strong)]'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isCloudReady ? 'bg-[var(--fit-dot)]' : 'bg-[var(--reach-dot)]'
              }`}
            />
            <span>{isCloudReady ? '云端已连接' : '本地演示模式'}</span>
          </button>

          <button
            type="button"
            onClick={onEnterFullscreenPreview}
            className="bc-btn-outline !min-h-[30px] !px-2.5 !text-[12px] cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>预览</span>
          </button>

          <button
            type="button"
            onClick={onOpenExportModal}
            className="bc-btn-outline !min-h-[30px] !px-2.5 !text-[12px] cursor-pointer"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>域名 / 导出</span>
          </button>

          {/* Cloud Server Endpoint Popover */}
          {serverPopoverOpen && (
            <div className="absolute right-0 top-[40px] w-[340px] bg-white border border-[var(--line)] rounded-[12px] shadow-[var(--shadow-lg)] p-3.5 z-50 text-left select-text">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--ink)]">
                  <Server className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>云端建站服务地址（桌面端）</span>
                </div>
                <button
                  type="button"
                  onClick={() => setServerPopoverOpen(false)}
                  className="w-6 h-6 rounded hover:bg-[var(--bg-muted)] grid place-items-center text-[var(--ink-3)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[11.5px] text-[var(--ink-3)] leading-[1.55] mb-2.5">
                桌面客户端默认可离线体验完整流程图。填入你部署的 Cloudflare Workers 地址（例如 <code className="px-1 rounded bg-[var(--bg-muted)]">https://bentocraft.yourdomain.com</code>）即可开启真实账号注册、子域名分配与公网发布。
              </p>
              <form onSubmit={handleSaveApiServer} className="space-y-2">
                <input
                  type="text"
                  value={apiBaseInput}
                  onChange={(e) => setApiBaseInput(e.target.value)}
                  placeholder="https://your-worker-domain.com（留空为同源）"
                  className="w-full h-[34px] px-2.5 rounded-[7px] border border-[var(--line)] bg-[var(--bg)] text-[12px] text-[var(--ink)] focus:outline-none focus:border-[var(--accent)]"
                  style={{ fontFamily: 'var(--mono)' }}
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setApiBaseInput('')}
                    className="bc-btn-outline !min-h-[30px] !px-2.5 !text-[12px] cursor-pointer"
                  >
                    重置默认
                  </button>
                  <button
                    type="submit"
                    disabled={reconnecting}
                    className="bc-btn-dark !min-h-[30px] !px-3 !text-[12px] cursor-pointer"
                  >
                    {reconnecting ? '连接中…' : '保存并检测'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </header>

      {/* 2. Main Interactive Flowchart Canvas */}
      <main className="flex-1 min-h-0 overflow-auto bc-flow-canvas-bg relative flex flex-col">
        {/* Subtle Canvas Header Prompt */}
        <div className="px-8 pt-6 pb-2 flex items-end justify-between gap-4 max-w-[1440px] w-full mx-auto shrink-0">
          <div>
            <div
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--ink-3)]"
              style={{ fontFamily: 'var(--mono)' }}
            >
              <span className="w-1.5 h-1.5 rounded-[2px] bg-[var(--accent)]" />
              <span>PERSONAL SITE PIPELINE · 按流程 4 步自动建站</span>
            </div>
            <h1 className="text-[20px] font-semibold tracking-[-0.025em] text-[var(--ink)] mt-1">
              从账号到独立个人网站，每一步状态一目了然
            </h1>
          </div>
          <div className="flex items-center gap-2 text-[12px] text-[var(--ink-3)]">
            <button
              type="button"
              onClick={onOpenCommand}
              className="inline-flex items-center gap-1.5 h-[30px] px-2.5 rounded-[7px] bg-white border border-[var(--line)] hover:border-[var(--line-strong)] text-[var(--ink-2)] shadow-[var(--shadow-xs)] cursor-pointer"
            >
              <span>快捷操作</span>
              <kbd className="bc-kbd">⌘K</kbd>
            </button>
          </div>
        </div>

        {/* Horizontal Interactive Node Graph */}
        <div className="flex-1 flex items-center justify-center px-6 py-6 min-w-[1180px]">
          <div className="flex items-stretch justify-center max-w-[1380px] w-full">
            {/* ==================== NODE 01: ACCOUNT ==================== */}
            <section className="w-[235px] shrink-0 flex flex-col justify-center">
              <div
                className={`rounded-[14px] bg-white border transition shadow-[var(--shadow-md)] overflow-hidden select-text ${
                  accountStepDone
                    ? 'border-[var(--line)]'
                    : 'border-[var(--accent)] ring-3 ring-[var(--accent-soft)]'
                }`}
              >
                <div className="px-3.5 py-2.5 bg-[var(--bg-subtle)] border-b border-[var(--line)] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-5 h-5 rounded-[6px] bg-[var(--btn-dark)] text-white text-[10.5px] font-semibold grid place-items-center"
                      style={{ fontFamily: 'var(--mono)' }}
                    >
                      01
                    </span>
                    <span className="text-[13px] font-semibold text-[var(--ink)]">账号身份</span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10.5px] font-medium border ${
                      isCloudReady && platformStatus.authenticated
                        ? 'bg-[var(--fit-bg)] text-[var(--fit-fg)] border-[var(--fit-border)]'
                        : !isCloudReady
                          ? 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent-border)]'
                          : 'bg-[var(--reach-bg)] text-[var(--reach-fg)] border-[var(--reach-border)]'
                    }`}
                  >
                    {isCloudReady && platformStatus.authenticated
                      ? '已登录'
                      : !isCloudReady
                        ? '本地演示'
                        : '待登录'}
                  </span>
                </div>

                <div className="p-3.5 space-y-3">
                  {isCloudReady && platformStatus.authenticated && platformStatus.user ? (
                    <>
                      <div className="flex items-center gap-2.5 p-2.5 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--line)]">
                        <span className="w-8 h-8 rounded-[8px] bg-[var(--btn-dark)] text-white text-[12px] font-semibold grid place-items-center shrink-0">
                          {platformStatus.user.displayName.slice(0, 2).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <div className="text-[13px] font-semibold text-[var(--ink)] truncate">
                            {platformStatus.user.displayName}
                          </div>
                          <div className="text-[11px] text-[var(--ink-3)] truncate">
                            {platformStatus.user.email}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[11.5px] text-[var(--fit-fg)]">
                        <span className="inline-flex items-center gap-1 font-medium">
                          <UserCheck className="w-3.5 h-3.5" />
                          云端空间已就绪
                        </span>
                        <button
                          type="button"
                          onClick={onLogout}
                          className="inline-flex items-center gap-1 text-[var(--ink-3)] hover:text-[var(--stretch-fg)] cursor-pointer"
                        >
                          <LogOut className="w-3 h-3" />
                          <span>退出</span>
                        </button>
                      </div>
                    </>
                  ) : isCloudReady ? (
                    <>
                      <p className="text-[12px] text-[var(--ink-2)] leading-[1.55]">
                        注册或登录后即可自动领取专属子域名，并随时在云端更新你的个人网页。
                      </p>
                      <div className="space-y-2">
                        <button
                          type="button"
                          onClick={() => onOpenAuth('register')}
                          className="bc-btn-dark w-full !min-h-[34px] !text-[12.5px] cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>免费注册账号</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenAuth('login')}
                          className="bc-btn-outline w-full !min-h-[32px] !text-[12px] cursor-pointer"
                        >
                          <LogIn className="w-3.5 h-3.5" />
                          <span>已有账号登录</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-[12px] text-[var(--ink-2)] leading-[1.55]">
                        当前未连接线上 Cloudflare 后端，你可以先免登录走通完整流程图与画布编辑，或配置服务器地址开启云端注册。
                      </p>
                      <button
                        type="button"
                        onClick={() => setServerPopoverOpen(true)}
                        className="bc-btn-outline w-full !min-h-[32px] !text-[12px] cursor-pointer"
                      >
                        <Cloud className="w-3.5 h-3.5 text-[var(--accent)]" />
                        <span>连接云端后端</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </section>

            <FlowConnector active={accountStepDone} tone="accent" label="下一步" />

            {/* ==================== NODE 02: VISUAL WEB BUILDER ==================== */}
            <section className="w-[260px] shrink-0 flex flex-col justify-center">
              <div className="rounded-[14px] bg-white border border-[var(--line)] shadow-[var(--shadow-md)] overflow-hidden select-text">
                <div className="px-3.5 py-2.5 bg-[var(--bg-subtle)] border-b border-[var(--line)] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-5 h-5 rounded-[6px] bg-[var(--btn-dark)] text-white text-[10.5px] font-semibold grid place-items-center"
                      style={{ fontFamily: 'var(--mono)' }}
                    >
                      02
                    </span>
                    <span className="text-[13px] font-semibold text-[var(--ink)]">自定义网页</span>
                  </div>
                  <span
                    className="px-1.5 py-0.5 rounded-full text-[10.5px] font-medium bg-[var(--bg)] border border-[var(--line)] text-[var(--ink-2)]"
                    style={{ fontFamily: 'var(--mono)' }}
                  >
                    {page.cards.length} 张卡片
                  </span>
                </div>

                <div className="p-3.5 space-y-3">
                  {/* Live Miniature Canvas Thumbnail */}
                  <button
                    type="button"
                    onClick={onEnterWorkspace}
                    className="group w-full rounded-[10px] border border-[var(--line)] hover:border-[var(--accent)] p-3 text-left transition relative overflow-hidden cursor-pointer"
                    style={{
                      background:
                        page.theme.canvasBg?.mode === 'color' && page.theme.canvasBg.color
                          ? page.theme.canvasBg.color
                          : page.theme.canvasBg?.mode === 'gradient' && page.theme.canvasBg.gradient
                            ? page.theme.canvasBg.gradient
                            : activeTheme.vars.pageBg,
                    }}
                  >
                    <div className="grid grid-cols-4 gap-1.5 min-h-[92px]">
                      {(page.cards.length > 0 ? page.cards.slice(0, 6) : [null, null, null]).map(
                        (card, idx) => (
                          <div
                            key={card ? card.id : idx}
                            className={`rounded-[6px] border px-1.5 py-1 flex flex-col justify-between ${
                              idx === 0 ? 'col-span-2 row-span-2' : 'col-span-2'
                            }`}
                            style={{
                              backgroundColor: activeTheme.vars.cardBg,
                              borderColor: activeTheme.vars.cardBorder,
                              color: activeTheme.vars.textPrimary,
                            }}
                          >
                            <div className="w-4 h-1.5 rounded-full opacity-35 bg-current" />
                            <div className="text-[9.5px] font-medium truncate opacity-80">
                              {card
                                ? card.type === 'profile'
                                  ? card.data.name
                                  : card.type === 'link'
                                    ? card.data.title
                                    : card.type === 'section'
                                      ? card.data.title
                                      : card.type === 'note'
                                        ? card.data.title || '便签'
                                        : card.type
                                : '空白卡片位'}
                            </div>
                          </div>
                        )
                      )}
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-[11px] opacity-85" style={{ color: activeTheme.vars.textPrimary }}>
                      <span className="font-semibold truncate max-w-[140px]">
                        {page.meta.pageTitle || '我的个人主页'}
                      </span>
                      <span className="text-[10px]" style={{ fontFamily: 'var(--mono)' }}>
                        {page.theme.layoutMode === 'free' ? '自由画布' : '4 列网格'}
                      </span>
                    </div>
                  </button>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={onEnterWorkspace}
                      className="bc-btn-dark flex-1 !min-h-[34px] !text-[12.5px] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>编辑个人界面</span>
                    </button>
                    <button
                      type="button"
                      onClick={onEnterFullscreenPreview}
                      title="全屏预览效果"
                      className="bc-btn-outline !min-h-[34px] !px-2.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <FlowConnector active={accountStepDone && pageStepDone} tone="accent" label="分配域名" />

            {/* ==================== NODE 03: DOMAIN ROUTER (BRANCHING) ==================== */}
            <section className="w-[340px] shrink-0 flex flex-col justify-center">
              <div className="rounded-[14px] bg-white border border-[var(--line)] shadow-[var(--shadow-md)] overflow-hidden select-text">
                <div className="px-3.5 py-2.5 bg-[var(--bg-subtle)] border-b border-[var(--line)] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-5 h-5 rounded-[6px] bg-[var(--accent)] text-white text-[10.5px] font-semibold grid place-items-center"
                      style={{ fontFamily: 'var(--mono)' }}
                    >
                      03
                    </span>
                    <span className="text-[13px] font-semibold text-[var(--ink)]">
                      域名分配与路由
                    </span>
                  </div>
                  <span
                    className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[var(--ink-3)]"
                    style={{ fontFamily: 'var(--mono)' }}
                  >
                    <GitBranch className="w-3 h-3" />
                    自动分流
                  </span>
                </div>

                <div className="p-3.5 space-y-3">
                  {/* Desired Subdomain Input */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11.5px] font-medium text-[var(--ink-2)]">
                        输入想要的域名（默认创建子域名）
                      </label>
                      <button
                        type="button"
                        onClick={handleRollRandom}
                        className="inline-flex items-center gap-1 text-[11px] text-[var(--accent)] hover:underline cursor-pointer"
                      >
                        <Dices className="w-3 h-3" />
                        <span>换随机数字</span>
                      </button>
                    </div>
                    <div className="flex items-stretch rounded-[8px] border border-[var(--line)] focus-within:border-[var(--accent)] focus-within:ring-3 focus-within:ring-[var(--accent-soft)] bg-[var(--bg)] overflow-hidden">
                      <input
                        type="text"
                        value={desiredSub}
                        onChange={(e) => setDesiredSub(e.target.value.toLowerCase())}
                        placeholder="如 jack（试试 alice 看占用分流）"
                        maxLength={32}
                        className="flex-1 min-w-0 h-[35px] px-2.5 bg-transparent text-[12.5px] text-[var(--ink)] focus:outline-none"
                        style={{ fontFamily: 'var(--mono)' }}
                      />
                      <span
                        className="px-2 flex items-center bg-[var(--bg-subtle)] border-l border-[var(--line)] text-[11px] text-[var(--ink-3)] shrink-0"
                        style={{ fontFamily: 'var(--mono)' }}
                      >
                        .{rootDomain}
                      </span>
                    </div>
                  </div>

                  {/* Visual Branch Decision Fork */}
                  <div className="space-y-1.5">
                    <div className="text-[10.5px] text-[var(--ink-3)] flex items-center justify-between" style={{ fontFamily: 'var(--mono)' }}>
                      <span>判断结果 · BRANCH</span>
                      <span>{checkingSub ? '查重中…' : activeBranch === 'custom-sub' ? '走专属分支' : '走随机数字兜底'}</span>
                    </div>

                    {/* Branch A: Desired Subdomain */}
                    <div
                      className={`px-2.5 py-2 rounded-[9px] border transition flex items-center justify-between gap-2 ${
                        activeBranch === 'custom-sub'
                          ? 'bg-[var(--fit-bg)] border-[var(--fit-border)] text-[var(--fit-fg)]'
                          : 'bg-[var(--bg-subtle)] border-[var(--line)] text-[var(--ink-3)] opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold">
                            分支 A · 心仪子域名可用
                          </div>
                          <div
                            className="text-[11.5px] truncate"
                            style={{ fontFamily: 'var(--mono)' }}
                          >
                            {normalizeLocalSub(desiredSub, rootDomain) || 'yourname'}.{rootDomain}
                          </div>
                        </div>
                      </div>
                      {activeBranch === 'custom-sub' && (
                        <span className="px-1.5 py-0.5 rounded bg-white/80 text-[10px] font-semibold shrink-0">
                          生效中
                        </span>
                      )}
                    </div>

                    {/* Branch B: Random Numeric Fallback */}
                    <div
                      className={`px-2.5 py-2 rounded-[9px] border transition flex items-center justify-between gap-2 ${
                        activeBranch === 'random-digits'
                          ? 'bg-[var(--reach-bg)] border-[var(--reach-border)] text-[var(--reach-fg)]'
                          : 'bg-[var(--bg-subtle)] border-[var(--line)] text-[var(--ink-3)] opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold">
                            {subCheck?.reason === 'TAKEN'
                              ? '分支 B · 已被占领 → 自动随机数字'
                              : '分支 B · 留空/兜底 → 随机数字域名'}
                          </div>
                          <div
                            className="text-[11.5px] truncate"
                            style={{ fontFamily: 'var(--mono)' }}
                          >
                            {fallbackDigits}.{rootDomain}
                          </div>
                        </div>
                      </div>
                      {activeBranch === 'random-digits' && (
                        <span className="px-1.5 py-0.5 rounded bg-white/80 text-[10px] font-semibold shrink-0">
                          生效中
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Optional Sub-Branch: Customer Custom Domain + 301 Pointing */}
                  <div className="pt-2 border-t border-dashed border-[var(--line)]">
                    <button
                      type="button"
                      onClick={() => setCustomExpanded((v) => !v)}
                      className="w-full flex items-center justify-between text-[12px] font-medium text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <ArrowRightLeft className="w-3.5 h-3.5 text-[var(--accent)]" />
                        <span>顾客有自己的域名？将子域名指向它</span>
                      </span>
                      <span className="text-[11px] text-[var(--ink-3)]">
                        {activeCustomDomain
                          ? isCustomActive
                            ? '已指向'
                            : '待验证'
                          : customExpanded
                            ? '收起'
                            : '展开'}
                      </span>
                    </button>

                    {customExpanded && (
                      <div className="mt-2.5 space-y-2">
                        <form onSubmit={handleBindCustom} className="flex gap-1.5">
                          <div className="relative flex-1 min-w-0">
                            <Link2 className="w-3 h-3 text-[var(--ink-3)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              type="text"
                              value={customInput}
                              onChange={(e) => setCustomInput(e.target.value.toLowerCase())}
                              placeholder="如 me.jack.com"
                              className="w-full h-[32px] pl-7 pr-2 rounded-[7px] border border-[var(--line)] text-[12px] focus:outline-none focus:border-[var(--accent)]"
                              style={{ fontFamily: 'var(--mono)' }}
                            />
                          </div>
                          <button
                            type="submit"
                            disabled={bindingCustom || !customInput.trim()}
                            className="bc-btn-dark !min-h-[32px] !px-2.5 !text-[11.5px] shrink-0 cursor-pointer"
                          >
                            {bindingCustom ? '保存…' : '绑定'}
                          </button>
                        </form>

                        {activeCustomDomain && (
                          <div className="p-2.5 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--line)] space-y-2 text-[11px]">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[var(--ink-3)]">CNAME 指向：</span>
                              <button
                                type="button"
                                onClick={() =>
                                  copyText(
                                    site?.dnsInstructions?.target || `${effectiveSubdomain}.${rootDomain}`,
                                    'CNAME 目标'
                                  )
                                }
                                className="inline-flex items-center gap-1 font-semibold text-[var(--ink)] hover:text-[var(--accent)] cursor-pointer truncate"
                                style={{ fontFamily: 'var(--mono)' }}
                              >
                                <span className="truncate">
                                  {site?.dnsInstructions?.target || `${effectiveSubdomain}.${rootDomain}`}
                                </span>
                                <Copy className="w-3 h-3 shrink-0" />
                              </button>
                            </div>

                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[var(--ink-2)]">子域名 301 自动指向此域名</span>
                              <button
                                type="button"
                                role="switch"
                                aria-checked={redirectToCustom}
                                onClick={handleToggleRedirect}
                                className={`w-8 h-4.5 rounded-full transition cursor-pointer ${
                                  redirectToCustom ? 'bg-[var(--btn-dark)]' : 'bg-[var(--line-strong)]'
                                }`}
                              >
                                <span
                                  className={`block w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                                    redirectToCustom ? 'translate-x-4' : 'translate-x-0.5'
                                  }`}
                                />
                              </button>
                            </div>

                            {dnsFeedback && (
                              <div
                                className={`text-[11px] leading-[1.45] ${
                                  dnsFeedback.ok ? 'text-[var(--fit-fg)]' : 'text-[var(--reach-fg)]'
                                }`}
                              >
                                {dnsFeedback.text}
                              </div>
                            )}

                            <div className="flex items-center justify-between pt-0.5">
                              <button
                                type="button"
                                disabled={verifyingCustom}
                                onClick={handleVerifyDns}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent)] hover:underline cursor-pointer"
                              >
                                <RefreshCw
                                  className={`w-3 h-3 ${verifyingCustom ? 'animate-spin' : ''}`}
                                />
                                <span>{verifyingCustom ? '检测中…' : '检测 DNS 生效'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={handleRemoveCustom}
                                className="inline-flex items-center gap-1 text-[11px] text-[var(--ink-3)] hover:text-[var(--stretch-fg)] cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>解绑</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>

            <FlowConnector
              active={true}
              tone={
                isCustomActive && redirectToCustom
                  ? 'success'
                  : activeBranch === 'random-digits'
                    ? 'amber'
                    : 'success'
              }
              label={
                isCustomActive && redirectToCustom && activeCustomDomain
                  ? '301 → 自有域名'
                  : activeBranch === 'random-digits'
                    ? '随机数字'
                    : '子域名'
              }
            />

            {/* ==================== NODE 04: LAUNCH & OUTPUT ==================== */}
            <section className="w-[265px] shrink-0 flex flex-col justify-center">
              <div
                className={`rounded-[14px] bg-white border shadow-[var(--shadow-md)] overflow-hidden select-text transition ${
                  isPublished
                    ? 'border-[var(--fit-border)] ring-3 ring-[var(--fit-bg)]'
                    : 'border-[var(--line)]'
                }`}
              >
                <div className="px-3.5 py-2.5 bg-[var(--bg-subtle)] border-b border-[var(--line)] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-5 h-5 rounded-[6px] text-white text-[10.5px] font-semibold grid place-items-center ${
                        isPublished ? 'bg-[var(--fit-dot)]' : 'bg-[var(--btn-dark)]'
                      }`}
                      style={{ fontFamily: 'var(--mono)' }}
                    >
                      04
                    </span>
                    <span className="text-[13px] font-semibold text-[var(--ink)]">自动建站上线</span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10.5px] font-medium border ${
                      isPublished
                        ? 'bg-[var(--fit-bg)] text-[var(--fit-fg)] border-[var(--fit-border)]'
                        : 'bg-[var(--bg)] text-[var(--ink-3)] border-[var(--line)]'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isPublished ? 'bg-[var(--fit-dot)]' : 'bg-[var(--ink-3)]'
                      }`}
                    />
                    {isPublished ? '已上线' : '待创建'}
                  </span>
                </div>

                <div className="p-3.5 space-y-3">
                  {/* Final Output URL Preview */}
                  <div className="p-2.5 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--line)]">
                    <div className="text-[10.5px] text-[var(--ink-3)]">
                      {isPublished ? '已生成的个人网站地址' : '即将自动创建的网站地址'}
                    </div>
                    <div
                      className="text-[12.5px] font-semibold text-[var(--ink)] break-all mt-1"
                      style={{ fontFamily: 'var(--mono)' }}
                    >
                      {finalLiveUrl}
                    </div>
                    {activeCustomDomain && redirectToCustom && (
                      <div
                        className="mt-1.5 text-[10.5px] text-[var(--fit-fg)] flex items-center gap-1"
                        style={{ fontFamily: 'var(--mono)' }}
                      >
                        <ArrowRight className="w-3 h-3 shrink-0" />
                        <span className="truncate">
                          {effectiveSubdomain}.{rootDomain} 301 → {activeCustomDomain}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Primary Create / Publish Action */}
                  <button
                    type="button"
                    disabled={publishing}
                    onClick={handleFlowPublish}
                    className="bc-btn-dark w-full !min-h-[38px] !text-[13px] cursor-pointer"
                  >
                    <Rocket className="w-4 h-4" />
                    <span>
                      {publishing
                        ? '正在自动创建网站…'
                        : isCloudReady && !platformStatus.authenticated
                          ? '注册并一键创建网站'
                          : isPublished
                            ? '同步更新我的网站'
                            : '一键创建并上线网站'}
                    </span>
                  </button>

                  {/* Secondary Output Actions */}
                  <div className="grid grid-cols-2 gap-1.5">
                    {isPublished && openablePreviewUrl ? (
                      <a
                        href={openablePreviewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bc-btn-outline !min-h-[32px] !text-[12px]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>打开网站</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => copyText(finalLiveUrl, '网站地址')}
                        className="bc-btn-outline !min-h-[32px] !text-[12px] cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>复制网址</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        downloadStandaloneHtml(page);
                        onNotify('独立网页文件 (.html) 已导出', 'success');
                      }}
                      className="bc-btn-outline !min-h-[32px] !text-[12px] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>导出 HTML</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* 3. Native Desktop Bottom Status Bar */}
      <footer className="h-[32px] shrink-0 bg-white border-t border-[var(--line)] px-4 flex items-center justify-between text-[11px] text-[var(--ink-3)]">
        <div className="flex items-center gap-2 min-w-0 truncate" style={{ fontFamily: 'var(--mono)' }}>
          <Globe className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
          <span>
            {accountStepDone ? '01 账号就绪' : '01 待登录'} → 02 主页({page.cards.length}卡) → 03{' '}
            {effectiveSubdomain}.{rootDomain}
            {activeCustomDomain && redirectToCustom ? ` → ${activeCustomDomain}` : ''} → 04{' '}
            {isPublished ? '已上线' : '待发布'}
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span>BentoCraft Desktop · Open Source</span>
        </div>
      </footer>
    </div>
  );
}
