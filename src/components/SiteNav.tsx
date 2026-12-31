import { useEffect, useState } from 'react';
import { Search, Menu, X, Download, Pencil, Globe, UserCircle2, Sparkles } from 'lucide-react';
import type { PlatformStatus, SiteInfo } from '../types/platform';
import type { AuthModalMode } from './AuthModal';

interface SiteNavProps {
  cardCount: number;
  isVisitorOnly: boolean;
  isFullscreenPreview: boolean;
  isStandalonePwa: boolean;
  platformStatus: PlatformStatus;
  publicSite: SiteInfo | null;
  onEnterWorkspace: () => void;
  onOpenCommand: () => void;
  onOpenExport: () => void;
  onOpenInstall: () => void;
  onOpenAuth: (mode: AuthModalMode) => void;
  onExitVisitorMode: () => void;
}

export function SiteNav({
  cardCount,
  isVisitorOnly,
  isFullscreenPreview,
  isStandalonePwa,
  platformStatus,
  publicSite,
  onEnterWorkspace,
  onOpenCommand,
  onOpenExport,
  onOpenInstall,
  onOpenAuth,
  onExitVisitorMode,
}: SiteNavProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // When visiting a published user homepage or fullscreen preview, stay ultra-minimal
  if (isVisitorOnly || isFullscreenPreview) {
    const isOwner = Boolean(
      publicSite && platformStatus.site && publicSite.id === platformStatus.site.id
    );
    const mainAppHref =
      typeof window !== 'undefined' && window.location.hostname.endsWith('.localhost')
        ? `http://localhost${window.location.port ? `:${window.location.port}` : ''}`
        : `https://${platformStatus.rootDomain || 'bentocraft.app'}`;

    return (
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2">
        {!isStandalonePwa && isFullscreenPreview && (
          <button
            type="button"
            onClick={onOpenInstall}
            className="bc-btn-outline shadow-md bg-white/95 backdrop-blur-md"
          >
            <Download className="w-3.5 h-3.5" />
            <span>安装 App</span>
          </button>
        )}
        {isFullscreenPreview ? (
          <button
            type="button"
            onClick={onExitVisitorMode}
            className="bc-btn-dark shadow-md cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>返回工作台编辑</span>
          </button>
        ) : isOwner ? (
          <button
            type="button"
            onClick={onExitVisitorMode}
            className="bc-btn-dark shadow-md cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>编辑我的主页</span>
          </button>
        ) : (
          <a
            href={mainAppHref}
            className="inline-flex items-center gap-1.5 h-[32px] px-3 rounded-full bg-white/90 hover:bg-white border border-[var(--line)] text-[12px] font-medium text-[var(--ink-2)] hover:text-[var(--ink)] shadow-sm backdrop-blur-md transition"
          >
            <Sparkles className="w-3 h-3 text-[var(--accent)]" />
            <span>用 BentoCraft 免费建站</span>
          </a>
        )}
      </div>
    );
  }

  return (
    <header
      id="siteNav"
      className={`fixed top-0 inset-x-0 z-30 h-[58px] border-b border-[var(--line)] transition-all ${
        scrolled
          ? 'bg-white/94 shadow-[0_1px_8px_rgba(16,24,40,0.04)]'
          : 'bg-white/86'
      } backdrop-blur-md`}
    >
      <div className="bc-wrap bc-rail h-full flex items-center gap-5 text-[13.5px]">
        {/* Brand */}
        <a href="#studio" className="inline-flex items-center gap-2.5 text-[var(--ink)] font-semibold tracking-[-0.025em] shrink-0">
          <span className="w-[26px] h-[26px] rounded-[6px] bg-[var(--btn-dark)] text-white grid place-items-center shadow-[var(--shadow-btn)] shrink-0">
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" aria-hidden="true">
              <rect x="3" y="3" width="9" height="9" rx="2" fill="currentColor" />
              <rect x="14" y="3" width="7" height="9" rx="2" fill="#4f8bff" />
              <rect x="3" y="14" width="7" height="7" rx="2" fill="currentColor" fillOpacity="0.72" />
              <rect x="12" y="14" width="9" height="7" rx="2" fill="currentColor" fillOpacity="0.92" />
            </svg>
          </span>
          <span className="text-[15px] font-semibold">BentoCraft</span>
          <span
            className="hidden sm:inline-flex items-center px-1.5 py-[3px] rounded-[5px] bg-[var(--bg-muted)] border border-[var(--line)] text-[11px] leading-none text-[var(--ink-3)] font-medium tracking-[0.02em]"
            style={{ fontFamily: 'var(--mono)' }}
          >
            OPEN V1
          </span>
        </a>

        {/* Primary Desktop Nav */}
        <nav aria-label="主导航" className="hidden md:flex items-center gap-1 ml-2 mr-auto">
          <a
            href="#studio"
            className="px-2.5 py-1.5 rounded-[7px] text-[var(--ink)] bg-[var(--bg-muted)] font-semibold whitespace-nowrap"
          >
            产品概览
          </a>
          <a
            href="#capabilities"
            className="px-2.5 py-1.5 rounded-[7px] text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--bg-muted)] font-medium whitespace-nowrap transition-colors"
          >
            模块化能力
          </a>
          <a
            href="#catalog"
            className="px-2.5 py-1.5 rounded-[7px] text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--bg-muted)] font-medium whitespace-nowrap transition-colors"
          >
            预设卡片库
          </a>
          <a
            href="/studio"
            onClick={(e) => {
              e.preventDefault();
              onEnterWorkspace();
            }}
            className="inline-flex items-center px-2.5 py-1.5 rounded-[7px] text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--bg-muted)] font-medium whitespace-nowrap transition-colors"
          >
            工作台
            <span
              className="ml-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-[5px] bg-[var(--bg)] border border-[var(--line)] text-[11px] font-semibold text-[var(--ink)]"
              style={{ fontFamily: 'var(--mono)' }}
            >
              {cardCount}
            </span>
          </a>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 ml-auto md:ml-0 shrink-0">
          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="打开快捷命令搜索"
            className="inline-flex items-center gap-2 h-[33px] px-2.5 rounded-[8px] bg-[var(--bg-subtle)] hover:bg-[var(--bg)] border border-[var(--line)] hover:border-[var(--line-strong)] text-[var(--ink-3)] hover:text-[var(--ink)] text-[12.5px] shadow-[var(--shadow-xs)] transition cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline mr-1">找卡片 / 换肤</span>
            <kbd className="bc-kbd">⌘K</kbd>
          </button>

          {platformStatus.authenticated && platformStatus.user ? (
            <button
              type="button"
              onClick={onOpenExport}
              className="hidden sm:inline-flex items-center gap-1.5 h-[33px] px-3 rounded-[8px] border border-[var(--line)] hover:border-[var(--line-strong)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] text-[12.5px] font-medium text-[var(--ink)] shadow-[var(--shadow-xs)] transition cursor-pointer max-w-[200px]"
            >
              <Globe className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
              <span className="truncate" style={{ fontFamily: 'var(--mono)' }}>
                {platformStatus.site?.customDomain && platformStatus.site.customDomainStatus === 'active'
                  ? platformStatus.site.customDomain
                  : platformStatus.site
                    ? `${platformStatus.site.subdomain}.${platformStatus.rootDomain}`
                    : platformStatus.user.displayName}
              </span>
            </button>
          ) : platformStatus.available && platformStatus.dbBound ? (
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="hidden sm:inline-flex items-center gap-1.5 h-[33px] px-3 rounded-[8px] border border-[var(--line)] hover:border-[var(--line-strong)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] text-[12.5px] font-medium text-[var(--ink)] shadow-[var(--shadow-xs)] transition cursor-pointer"
            >
              <UserCircle2 className="w-3.5 h-3.5 text-[var(--ink-3)]" />
              <span>登录 / 注册</span>
            </button>
          ) : null}

          {!isStandalonePwa && (
            <button
              type="button"
              onClick={onOpenInstall}
              className="hidden xl:inline-flex items-center gap-1.5 h-[33px] px-3 rounded-[8px] border border-[var(--line)] hover:border-[var(--line-strong)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] text-[12.5px] font-medium text-[var(--ink)] shadow-[var(--shadow-xs)] transition cursor-pointer"
            >
              安装 App
            </button>
          )}

          <a
            href="/studio"
            onClick={(e) => {
              e.preventDefault();
              onEnterWorkspace();
            }}
            className="bc-btn-dark !min-h-[33px] !px-3.5 !text-[13px] cursor-pointer"
          >
            进入工作台
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="展开导航菜单"
            aria-expanded={mobileOpen}
            className="md:hidden w-[34px] h-[34px] rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] grid place-items-center cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-[var(--line)] shadow-[var(--shadow-md)] px-4 py-3 flex flex-col gap-1">
          <a
            href="/studio"
            onClick={(e) => {
              e.preventDefault();
              setMobileOpen(false);
              onEnterWorkspace();
            }}
            className="px-3 py-2 rounded-[7px] text-[13.5px] font-semibold text-[var(--ink)] bg-[var(--bg-muted)]"
          >
            进入独立工作台 ({cardCount} 张卡片)
          </a>
          <a
            href="#capabilities"
            onClick={() => setMobileOpen(false)}
            className="px-3 py-2 rounded-[7px] text-[13.5px] font-medium text-[var(--ink-2)] hover:bg-[var(--bg-subtle)]"
          >
            模块化能力
          </a>
          <a
            href="#catalog"
            onClick={() => setMobileOpen(false)}
            className="px-3 py-2 rounded-[7px] text-[13.5px] font-medium text-[var(--ink-2)] hover:bg-[var(--bg-subtle)]"
          >
            预设卡片库
          </a>
          {platformStatus.available && platformStatus.dbBound && !platformStatus.authenticated && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuth('register');
              }}
              className="px-3 py-2 rounded-[7px] text-left text-[13.5px] font-semibold text-[var(--accent)] hover:bg-[var(--accent-soft)] cursor-pointer"
            >
              免费注册 / 登录账号
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenExport();
            }}
            className="px-3 py-2 rounded-[7px] text-left text-[13.5px] font-medium text-[var(--ink-2)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            发布上线 / 域名管理 / 导出 HTML
          </button>
          {!isStandalonePwa && (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenInstall();
              }}
              className="px-3 py-2 rounded-[7px] text-left text-[13.5px] font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)] cursor-pointer"
            >
              安装 BentoCraft App 到主屏幕
            </button>
          )}
        </div>
      )}
    </header>
  );
}
