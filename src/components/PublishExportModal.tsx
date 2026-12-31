import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  X,
  FileCode2,
  Download,
  Upload,
  Globe,
  ExternalLink,
  Copy,
  CheckCircle2,
  Dices,
  Sparkles,
  Link2,
  RefreshCw,
  Trash2,
  ArrowRightLeft,
  LogOut,
  UserPlus,
  LogIn,
  AlertCircle,
} from 'lucide-react';
import type { PageDocument } from '../types/page';
import type { PlatformStatus, SiteInfo, SubdomainCheckResult } from '../types/platform';
import { downloadStandaloneHtml } from '../utils/htmlExporter';
import { downloadJsonBackup, parseJsonBackupFile } from '../utils/storage';
import {
  bindCustomDomain,
  checkSubdomainAvailability,
  publishUserSite,
  removeCustomDomain,
  updateCustomDomainRedirect,
  updateUserSubdomain,
  verifyCustomDomain,
} from '../utils/cloudApi';
import type { AuthModalMode } from './AuthModal';

interface PublishExportModalProps {
  open: boolean;
  page: PageDocument;
  platformStatus: PlatformStatus;
  onClose: () => void;
  onOpenAuth: (mode: AuthModalMode) => void;
  onLogout: () => Promise<void>;
  onSiteUpdated: (site: SiteInfo) => void;
  onImportPage: (next: PageDocument) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

type ModalTab = 'publish' | 'export';

export function PublishExportModal({
  open,
  page,
  platformStatus,
  onClose,
  onOpenAuth,
  onLogout,
  onSiteUpdated,
  onImportPage,
  onNotify,
}: PublishExportModalProps) {
  const [tab, setTab] = useState<ModalTab>('publish');
  const [desiredSubdomain, setDesiredSubdomain] = useState('');
  const [subCheck, setSubCheck] = useState<SubdomainCheckResult | null>(null);
  const [checkingSub, setCheckingSub] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [rollingRandom, setRollingRandom] = useState(false);

  const [customDomainInput, setCustomDomainInput] = useState('');
  const [bindingDomain, setBindingDomain] = useState(false);
  const [verifyingDomain, setVerifyingDomain] = useState(false);
  const [verifyMessage, setVerifyMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [togglingRedirect, setTogglingRedirect] = useState(false);

  const site = platformStatus.site;
  const rootDomain = platformStatus.rootDomain || 'bentocraft.app';

  useEffect(() => {
    if (!open) return;
    setDesiredSubdomain(site?.subdomain || '');
    setCustomDomainInput(site?.customDomain || '');
    setSubCheck(null);
    setVerifyMessage(null);
  }, [open, site?.subdomain, site?.customDomain]);

  useEffect(() => {
    if (!open || !platformStatus.authenticated) return;
    const trimmed = desiredSubdomain.trim().toLowerCase();
    if (!trimmed || trimmed === site?.subdomain) {
      setSubCheck(null);
      setCheckingSub(false);
      return;
    }

    let cancelled = false;
    setCheckingSub(true);
    const timer = setTimeout(async () => {
      try {
        const res = await checkSubdomainAvailability(trimmed);
        if (!cancelled) setSubCheck(res);
      } catch {
        if (!cancelled) setSubCheck(null);
      } finally {
        if (!cancelled) setCheckingSub(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [desiredSubdomain, open, platformStatus.authenticated, site?.subdomain]);

  if (!open) return null;

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify(`已复制${label}`, 'success');
    } catch {
      onNotify('复制失败，请手动选中复制', 'error');
    }
  };

  const handlePublish = async (e?: FormEvent) => {
    e?.preventDefault();
    setPublishing(true);
    try {
      const trimmed = desiredSubdomain.trim();
      const result = await publishUserSite({
        page,
        desiredSubdomain: trimmed,
        forceRandom: !trimmed,
      });
      onSiteUpdated(result.site);
      setDesiredSubdomain(result.site.subdomain);
      setSubCheck(null);

      if (result.usedRandomFallback) {
        if (result.fallbackReason === 'taken') {
          onNotify(
            `目标域名已被占领，已自动分配随机数字域名 ${result.site.subdomain}.${rootDomain} 并上线！`,
            'success'
          );
        } else {
          onNotify(
            `已自动生成随机数字域名 ${result.site.subdomain}.${rootDomain} 并发布上线！`,
            'success'
          );
        }
      } else {
        onNotify(`网站已上线：${result.site.urls.primaryUrl}`, 'success');
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '发布失败', 'error');
    } finally {
      setPublishing(false);
    }
  };

  const handleAssignRandomSubdomain = async () => {
    setRollingRandom(true);
    try {
      const result = await updateUserSubdomain({ random: true });
      onSiteUpdated(result.site);
      setDesiredSubdomain(result.site.subdomain);
      setSubCheck(null);
      onNotify(`已切换为随机数字域名：${result.site.subdomain}.${rootDomain}`, 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '生成随机域名失败', 'error');
    } finally {
      setRollingRandom(false);
    }
  };

  const handleBindCustomDomain = async (e: FormEvent) => {
    e.preventDefault();
    if (!customDomainInput.trim()) return;
    setBindingDomain(true);
    setVerifyMessage(null);
    try {
      const res = await bindCustomDomain({
        customDomain: customDomainInput.trim(),
        redirectSubdomainToCustom: site ? site.redirectSubdomainToCustom : true,
      });
      onSiteUpdated(res.site);
      setCustomDomainInput(res.site.customDomain || '');
      onNotify('自定义域名已保存，请按下方提示添加 CNAME 解析后点击检测', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '绑定自定义域名失败', 'error');
    } finally {
      setBindingDomain(false);
    }
  };

  const handleVerifyCustomDomain = async () => {
    setVerifyingDomain(true);
    setVerifyMessage(null);
    try {
      const res = await verifyCustomDomain();
      onSiteUpdated(res.site);
      if (res.verified) {
        setVerifyMessage({
          ok: true,
          text: `解析验证通过！访问 ${res.site.customDomain} 即可打开你的主页${
            res.site.redirectSubdomainToCustom
              ? `，原默认子域名将自动 301 指向 ${res.site.customDomain}`
              : ''
          }。`,
        });
        onNotify('自定义域名已生效！', 'success');
      } else {
        setVerifyMessage({
          ok: false,
          text: res.dnsResult.reason || '暂未检测到有效的 CNAME 记录，请稍后重试',
        });
      }
    } catch (err) {
      setVerifyMessage({
        ok: false,
        text: err instanceof Error ? err.message : '验证失败',
      });
    } finally {
      setVerifyingDomain(false);
    }
  };

  const handleToggleRedirect = async () => {
    if (!site) return;
    setTogglingRedirect(true);
    try {
      const res = await updateCustomDomainRedirect(!site.redirectSubdomainToCustom);
      onSiteUpdated(res.site);
      onNotify(
        res.site.redirectSubdomainToCustom
          ? '已开启：访问默认子域名将自动 301 指向你的自有域名'
          : '已关闭：默认子域名与自有域名将分别独立访问'
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '更新设置失败', 'error');
    } finally {
      setTogglingRedirect(false);
    }
  };

  const handleRemoveCustomDomain = async () => {
    setBindingDomain(true);
    try {
      const res = await removeCustomDomain();
      onSiteUpdated(res.site);
      setCustomDomainInput('');
      setVerifyMessage(null);
      onNotify('已解绑自定义域名，默认子域名继续正常访问');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '解绑失败', 'error');
    } finally {
      setBindingDomain(false);
    }
  };

  const handleExportHtml = () => {
    downloadStandaloneHtml(page);
    onNotify('独立网页文件已下载，双击即可在浏览器打开', 'success');
  };

  const handleExportJson = () => {
    downloadJsonBackup(page);
    onNotify('配置备份文件 (.json) 已下载');
  };

  const handleImportJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const next = await parseJsonBackupFile(file);
      onImportPage(next);
      onNotify('已成功导入并恢复主页配置', 'success');
      onClose();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '导入失败', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const openableLiveUrl = site
    ? site.urls.localSubdomainUrl || site.urls.previewPathUrl
    : '';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#131517]/45 backdrop-blur-[4px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="发布上线与域名管理"
        className="w-full sm:max-w-[580px] max-h-[90vh] bg-[var(--bg)] text-[var(--ink)] border border-[var(--line)] rounded-t-[16px] sm:rounded-[14px] shadow-[var(--shadow-lg)] overflow-hidden flex flex-col bc-rise"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-[var(--bg-subtle)] border-b border-[var(--line)] flex items-center justify-between">
          <div>
            <h2 className="text-[15px] font-semibold">发布上线与域名管理</h2>
            <p className="text-[12px] text-[var(--ink-3)] mt-0.5">
              自动创建专属子域名（重名自动分配随机数字域名），支持绑定自有域名并自动指向
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-[6px] hover:bg-[var(--bg-muted)] grid place-items-center text-[var(--ink-3)] hover:text-[var(--ink)] cursor-pointer"
            aria-label="关闭"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Top Tabs */}
        <div className="px-5 pt-3.5 pb-0 bg-[var(--bg)]">
          <div className="grid grid-cols-2 p-1 rounded-[9px] bg-[var(--bg-muted)] border border-[var(--line)]">
            <button
              type="button"
              onClick={() => setTab('publish')}
              className={`inline-flex items-center justify-center gap-1.5 h-[32px] rounded-[7px] text-[12.5px] font-medium transition cursor-pointer ${
                tab === 'publish'
                  ? 'bg-[var(--bg)] text-[var(--ink)] font-semibold shadow-[var(--shadow-xs)]'
                  : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>在线建站 &amp; 域名</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('export')}
              className={`inline-flex items-center justify-center gap-1.5 h-[32px] rounded-[7px] text-[12.5px] font-medium transition cursor-pointer ${
                tab === 'export'
                  ? 'bg-[var(--bg)] text-[var(--ink)] font-semibold shadow-[var(--shadow-xs)]'
                  : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
              }`}
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span>导出单文件 HTML / 备份</span>
            </button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {tab === 'publish' ? (
            <>
              {!platformStatus.available || !platformStatus.dbBound ? (
                <section className="p-4 rounded-[12px] border border-[var(--line)] bg-[var(--bg-subtle)] space-y-2.5">
                  <div className="flex items-center gap-2 text-[13.5px] font-semibold text-[var(--ink)]">
                    <AlertCircle className="w-4 h-4 text-[var(--reach-fg)]" />
                    <span>当前运行在纯前端离线模式</span>
                  </div>
                  <p className="text-[12.5px] text-[var(--ink-2)] leading-[1.6]">
                    在线账号注册、自动创建子域名与自定义域名绑定需要启动 Cloudflare Workers + D1 后端。
                    本地体验请运行 <code className="px-1.5 py-0.5 rounded bg-[var(--bg-muted)]">npm run cf:dev</code>，线上部署请按 README 绑定 D1 数据库。
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('export')}
                    className="bc-btn-outline !min-h-[34px] !text-[12.5px] cursor-pointer"
                  >
                    先导出独立 HTML 文件离线使用
                  </button>
                </section>
              ) : !platformStatus.authenticated ? (
                <section className="p-5 rounded-[12px] border border-[var(--line)] bg-[var(--bg-subtle)] text-center space-y-3.5">
                  <div className="w-11 h-11 rounded-[12px] bg-[var(--btn-dark)] text-white mx-auto grid place-items-center shadow-[var(--shadow-btn)]">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-semibold text-[var(--ink)]">
                      注册账号，1 分钟自动创建你的个人网站
                    </h3>
                    <p className="text-[12.5px] text-[var(--ink-2)] mt-1 leading-[1.6] max-w-[420px] mx-auto">
                      输入想要的域名即可自动开通 <code className="px-1 py-0.5 rounded bg-[var(--bg-muted)]">xxx.{rootDomain}</code>；如果没想好或已被占用，会自动分配专属随机数字域名。支持绑定你自己的独立域名！
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-2.5 pt-1 flex-wrap">
                    <button
                      type="button"
                      onClick={() => onOpenAuth('register')}
                      className="bc-btn-dark !min-h-[38px] !px-4 cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>免费注册并领取域名</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenAuth('login')}
                      className="bc-btn-outline !min-h-[38px] !px-4 cursor-pointer"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>已有账号登录</span>
                    </button>
                  </div>
                </section>
              ) : (
                <>
                  {/* Account & Live Site Summary */}
                  <section className="p-3.5 rounded-[12px] border border-[var(--line)] bg-[var(--bg-subtle)] space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                            site?.isPublished
                              ? 'bg-[var(--fit-bg)] text-[var(--fit-fg)] border-[var(--fit-border)]'
                              : 'bg-[var(--bg)] text-[var(--ink-3)] border-[var(--line)]'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              site?.isPublished ? 'bg-[var(--fit-dot)]' : 'bg-[var(--ink-3)]'
                            }`}
                          />
                          {site?.isPublished ? '已上线' : '尚未发布'}
                        </span>
                        <span className="text-[12px] text-[var(--ink-3)] truncate">
                          {platformStatus.user?.email}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={onLogout}
                        className="inline-flex items-center gap-1 text-[12px] text-[var(--ink-3)] hover:text-[var(--stretch-fg)] cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>退出登录</span>
                      </button>
                    </div>

                    {site && (
                      <div className="p-2.5 rounded-[9px] bg-[var(--bg)] border border-[var(--line)] flex items-center justify-between gap-2 flex-wrap">
                        <div className="min-w-0">
                          <div className="text-[11px] text-[var(--ink-3)]">
                            {site.customDomain && site.customDomainStatus === 'active'
                              ? '当前主访问域名（自有域名已生效）'
                              : site.isRandomSubdomain
                                ? '当前站点地址（系统随机数字域名）'
                                : '当前站点地址（专属子域名）'}
                          </div>
                          <div
                            className="text-[13px] font-semibold text-[var(--ink)] truncate mt-0.5"
                            style={{ fontFamily: 'var(--mono)' }}
                          >
                            {site.urls.primaryUrl}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => copyText(site.urls.primaryUrl, '网站链接')}
                            className="bc-btn-outline !min-h-[30px] !px-2.5 !text-[12px] cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>复制</span>
                          </button>
                          {site.isPublished && (
                            <a
                              href={openableLiveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="bc-btn-dark !min-h-[30px] !px-2.5 !text-[12px]"
                            >
                              <span>访问网站</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    )}

                    {site?.isPublished && (
                      <div className="text-[11.5px] text-[var(--ink-3)] flex items-center justify-between gap-2 flex-wrap">
                        <span>
                          直达预览链接：
                          <a
                            href={site.urls.previewPathUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[var(--accent)] hover:underline ml-1"
                            style={{ fontFamily: 'var(--mono)' }}
                          >
                            {site.urls.previewPathUrl}
                          </a>
                        </span>
                        {site.urls.localSubdomainUrl && (
                          <a
                            href={site.urls.localSubdomainUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[var(--ink-2)] hover:text-[var(--ink)] underline"
                            style={{ fontFamily: 'var(--mono)' }}
                          >
                            本地子域名测试 ↗
                          </a>
                        )}
                      </div>
                    )}
                  </section>

                  {/* Section 1: Subdomain Claim + Auto Random Numeric Fallback + Publish */}
                  <form
                    onSubmit={handlePublish}
                    className="p-4 rounded-[12px] border border-[var(--line)] bg-[var(--bg)] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="text-[13.5px] font-semibold text-[var(--ink)]">
                          1. 默认子域名与一键发布
                        </h3>
                        <p className="text-[12px] text-[var(--ink-3)] mt-0.5">
                          输入想要的域名；若留空或已被占用，发布时将自动为你分配随机数字域名
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={rollingRandom}
                        onClick={handleAssignRandomSubdomain}
                        title="随机生成一个不重复的数字域名"
                        className="bc-btn-outline !min-h-[30px] !px-2.5 !text-[12px] shrink-0 cursor-pointer"
                      >
                        <Dices className="w-3.5 h-3.5" />
                        <span>{rollingRandom ? '生成中…' : '随机数字域名'}</span>
                      </button>
                    </div>

                    <div className="flex items-stretch rounded-[8px] border border-[var(--line)] focus-within:border-[var(--accent)] focus-within:ring-3 focus-within:ring-[var(--accent-soft)] bg-[var(--bg)] overflow-hidden">
                      <input
                        type="text"
                        value={desiredSubdomain}
                        onChange={(e) => setDesiredSubdomain(e.target.value.toLowerCase())}
                        placeholder="输入想要的域名（留空自动生成随机数字）"
                        maxLength={32}
                        className="flex-1 min-w-0 h-[38px] px-3 bg-transparent text-[13px] text-[var(--ink)] focus:outline-none"
                        style={{ fontFamily: 'var(--mono)' }}
                      />
                      <span
                        className="px-2.5 flex items-center bg-[var(--bg-subtle)] border-l border-[var(--line)] text-[12px] text-[var(--ink-3)] shrink-0"
                        style={{ fontFamily: 'var(--mono)' }}
                      >
                        .{rootDomain}
                      </span>
                    </div>

                    {checkingSub ? (
                      <div className="text-[11.5px] text-[var(--ink-3)]">正在检测域名是否已被占领…</div>
                    ) : subCheck ? (
                      subCheck.available ? (
                        <div className="flex items-center gap-1.5 text-[12px] text-[var(--fit-fg)] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{subCheck.normalized}.{rootDomain} 可用，点击下方按钮立即生效</span>
                        </div>
                      ) : (
                        <div className="flex items-start gap-1.5 text-[12px] text-[var(--reach-fg)] bg-[var(--reach-bg)] border border-[var(--reach-border)] rounded-[8px] px-3 py-2">
                          <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>
                            {subCheck.reason === 'TAKEN'
                              ? `「${subCheck.normalized}.${rootDomain}」已被占领。你可以换一个前缀，或直接点发布由系统自动分配随机数字域名（如 ${subCheck.suggestedRandom}.${rootDomain}）。`
                              : `${subCheck.message}。直接点发布将自动为你分配随机数字域名。`}
                          </span>
                        </div>
                      )
                    ) : null}

                    <button
                      type="submit"
                      disabled={publishing}
                      className="bc-btn-dark w-full !min-h-[40px] cursor-pointer"
                    >
                      <Globe className="w-4 h-4" />
                      <span>
                        {publishing
                          ? '正在发布并创建网站…'
                          : site?.isPublished
                            ? '保存画布并更新上线网站'
                            : '一键创建并发布我的网站'}
                      </span>
                    </button>
                  </form>

                  {/* Section 2: Custom Domain Binding + Subdomain 301 Redirect */}
                  <section className="p-4 rounded-[12px] border border-[var(--line)] bg-[var(--bg)] space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-[13.5px] font-semibold text-[var(--ink)]">
                            2. 绑定你自己的独立域名
                          </h3>
                          {site?.customDomain && (
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                                site.customDomainStatus === 'active'
                                  ? 'bg-[var(--fit-bg)] text-[var(--fit-fg)] border-[var(--fit-border)]'
                                  : 'bg-[var(--reach-bg)] text-[var(--reach-fg)] border-[var(--reach-border)]'
                              }`}
                            >
                              {site.customDomainStatus === 'active' ? '已生效' : '待验证 DNS'}
                            </span>
                          )}
                        </div>
                        <p className="text-[12px] text-[var(--ink-3)] mt-0.5">
                          已有自己的域名？通过 CNAME 绑定后即可直接访问，并自动将默认子域名指向你的域名
                        </p>
                      </div>
                    </div>

                    <form onSubmit={handleBindCustomDomain} className="flex gap-2">
                      <div className="relative flex-1 min-w-0">
                        <Link2 className="w-3.5 h-3.5 text-[var(--ink-3)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={customDomainInput}
                          onChange={(e) => setCustomDomainInput(e.target.value.toLowerCase())}
                          placeholder="例如：me.yourname.com 或 yourname.com"
                          className="w-full h-[36px] pl-8 pr-3 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[13px] text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)]"
                          style={{ fontFamily: 'var(--mono)' }}
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={bindingDomain || !customDomainInput.trim()}
                        className="bc-btn-dark !min-h-[36px] !px-3.5 shrink-0 cursor-pointer"
                      >
                        {bindingDomain ? '保存中…' : site?.customDomain ? '更换域名' : '绑定域名'}
                      </button>
                    </form>

                    {site?.customDomain && site.dnsInstructions && (
                      <div className="space-y-3 pt-1">
                        {/* DNS CNAME Guide */}
                        <div className="rounded-[10px] border border-[var(--line)] bg-[var(--bg-subtle)] p-3 space-y-2">
                          <div className="text-[11.5px] font-medium text-[var(--ink-2)]">
                            请在你的域名服务商后台添加以下 DNS 记录：
                          </div>
                          <div
                            className="grid grid-cols-1 sm:grid-cols-[72px_1fr_1.4fr] gap-2 text-[12px]"
                            style={{ fontFamily: 'var(--mono)' }}
                          >
                            <div className="p-2 rounded-[7px] bg-[var(--bg)] border border-[var(--line)]">
                              <div className="text-[10px] text-[var(--ink-3)] font-sans">类型</div>
                              <div className="font-semibold text-[var(--ink)] mt-0.5">CNAME</div>
                            </div>
                            <button
                              type="button"
                              onClick={() => copyText(site.dnsInstructions!.host, '主机记录')}
                              className="p-2 rounded-[7px] bg-[var(--bg)] border border-[var(--line)] hover:border-[var(--line-strong)] text-left cursor-pointer"
                            >
                              <div className="text-[10px] text-[var(--ink-3)] font-sans flex items-center justify-between">
                                <span>主机记录 (Host)</span>
                                <Copy className="w-3 h-3" />
                              </div>
                              <div className="font-semibold text-[var(--ink)] truncate mt-0.5">
                                {site.dnsInstructions.host}
                              </div>
                            </button>
                            <button
                              type="button"
                              onClick={() => copyText(site.dnsInstructions!.target, '指向目标')}
                              className="p-2 rounded-[7px] bg-[var(--bg)] border border-[var(--line)] hover:border-[var(--line-strong)] text-left cursor-pointer"
                            >
                              <div className="text-[10px] text-[var(--ink-3)] font-sans flex items-center justify-between">
                                <span>记录值 / 指向目标</span>
                                <Copy className="w-3 h-3" />
                              </div>
                              <div className="font-semibold text-[var(--ink)] truncate mt-0.5">
                                {site.dnsInstructions.target}
                              </div>
                            </button>
                          </div>
                          <p className="text-[11.5px] text-[var(--ink-3)] leading-[1.5]">
                            {site.dnsInstructions.tip}
                          </p>
                        </div>

                        {/* Subdomain -> Custom Domain 301 Redirect Toggle */}
                        <div className="flex items-center justify-between gap-3 p-3 rounded-[10px] border border-[var(--line)] bg-[var(--bg)]">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <ArrowRightLeft className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                            <div>
                              <div className="text-[12.5px] font-medium text-[var(--ink)]">
                                自动将子域名指向我的自有域名（301 重定向）
                              </div>
                              <div className="text-[11.5px] text-[var(--ink-3)] mt-0.5">
                                生效后，访问{' '}
                                <span style={{ fontFamily: 'var(--mono)' }}>
                                  {site.subdomain}.{rootDomain}
                                </span>{' '}
                                将自动跳转至{' '}
                                <span style={{ fontFamily: 'var(--mono)' }}>{site.customDomain}</span>
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={site.redirectSubdomainToCustom}
                            disabled={togglingRedirect}
                            onClick={handleToggleRedirect}
                            className={`relative w-10 h-5.5 rounded-full transition shrink-0 cursor-pointer ${
                              site.redirectSubdomainToCustom ? 'bg-[var(--btn-dark)]' : 'bg-[var(--line-strong)]'
                            }`}
                          >
                            <span
                              className={`block w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                                site.redirectSubdomainToCustom ? 'translate-x-5' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>

                        {verifyMessage && (
                          <div
                            className={`text-[12px] rounded-[8px] px-3 py-2 border ${
                              verifyMessage.ok
                                ? 'bg-[var(--fit-bg)] text-[var(--fit-fg)] border-[var(--fit-border)]'
                                : 'bg-[var(--reach-bg)] text-[var(--reach-fg)] border-[var(--reach-border)]'
                            }`}
                          >
                            {verifyMessage.text}
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            disabled={verifyingDomain}
                            onClick={handleVerifyCustomDomain}
                            className="bc-btn-outline !min-h-[34px] !text-[12.5px] cursor-pointer"
                          >
                            <RefreshCw
                              className={`w-3.5 h-3.5 ${verifyingDomain ? 'animate-spin' : ''}`}
                            />
                            <span>{verifyingDomain ? '正在检测 DNS…' : '检测 DNS 解析并启用'}</span>
                          </button>
                          <button
                            type="button"
                            disabled={bindingDomain}
                            onClick={handleRemoveCustomDomain}
                            className="inline-flex items-center gap-1 px-2.5 h-[34px] rounded-[8px] text-[12px] text-[var(--ink-3)] hover:text-[var(--stretch-fg)] hover:bg-[var(--stretch-bg)] transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>解绑域名</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </section>
                </>
              )}
            </>
          ) : (
            <>
              {/* Option 1: Standalone Single-File HTML */}
              <section className="p-4 rounded-[12px] border border-[var(--line)] bg-[var(--bg-subtle)] space-y-3">
                <div className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-[8px] bg-[var(--btn-dark)] text-white grid place-items-center shrink-0">
                    <FileCode2 className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-[14px] font-semibold text-[var(--ink)]">
                        导出独立单文件网页 (.html)
                      </h3>
                      <span className="bc-pill-status bc-pill-fit">零依赖 · 可离线打开</span>
                    </div>
                    <p className="text-[12.5px] text-[var(--ink-2)] mt-1 leading-[1.58]">
                      将头像、样式、响应式网格与「点击复制微信号」打包成 1 个独立文件，双击即可浏览，也可自由托管到任意服务器。
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleExportHtml}
                  className="bc-btn-dark w-full !min-h-[38px] cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>立即下载独立个人网页 (.html)</span>
                </button>
              </section>

              {/* Option 2: JSON Backup */}
              <section className="p-4 rounded-[12px] border border-[var(--line)] bg-[var(--bg)] space-y-2.5">
                <div
                  className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-3)]"
                  style={{ fontFamily: 'var(--mono)' }}
                >
                  BACKUP &amp; MIGRATION · 数据备份与跨设备迁移
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="bc-btn-outline !min-h-[36px] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>导出备份 (.json)</span>
                  </button>
                  <label className="bc-btn-outline !min-h-[36px] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>导入备份恢复</span>
                    <input
                      type="file"
                      accept="application/json,.json"
                      className="hidden"
                      onChange={handleImportJson}
                    />
                  </label>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
