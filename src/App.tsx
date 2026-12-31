import { useCallback, useEffect, useMemo, useState } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import type {
  CardItem,
  CardShape,
  CardSize,
  PageDocument,
  PageTheme,
  PreviewModalPayload,
  RadiusPresetId,
  ThemePresetId,
  ToastMessage,
} from './types/page';
import type { AuthResponse, PlatformStatus, SiteInfo } from './types/platform';
import { THEME_PRESETS } from './data/themes';
import { createBlankPage, createStarterPage } from './data/starterPage';
import { loadLocalPage, saveLocalPage } from './utils/storage';
import {
  clampCardRect,
  convertCardShape,
  ensurePageDocument,
  findOpenSpot,
} from './utils/layout';
import { buildCanvasThemeStyle } from './utils/canvasStyle';
import {
  fetchPlatformStatus,
  fetchPublicSiteBySubdomain,
  logoutAccount,
} from './utils/cloudApi';
import { SiteNav } from './components/SiteNav';
import { FlowLauncher } from './components/FlowLauncher';
import { WorkspacePage } from './components/workspace/WorkspacePage';
import { BentoGrid } from './components/BentoGrid';
import { CommandPalette } from './components/CommandPalette';
import { AddCardModal } from './components/AddCardModal';
import { ThemeModal } from './components/ThemeModal';
import { PublishExportModal } from './components/PublishExportModal';
import { AuthModal, type AuthModalMode } from './components/AuthModal';
import { InstallAppModal } from './components/InstallAppModal';
import { CardDetailModal } from './components/CardDetailModal';
import { ToastStack } from './components/Toast';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

type AppRoute = 'home' | 'studio';

function readCurrentRoute(): AppRoute {
  if (typeof window === 'undefined') return 'home';
  return window.location.pathname.startsWith('/studio') ? 'studio' : 'home';
}

function readPublicSiteBootstrap(): SiteInfo | null {
  if (typeof window === 'undefined') return null;
  return window.__BENTOCRAFT_PUBLIC_SITE__ || null;
}

function readPathSubdomain(): string | null {
  if (typeof window === 'undefined') return null;
  const match = window.location.pathname.match(/^\/s\/([a-z0-9-]+)\/?$/i);
  return match ? match[1].toLowerCase() : null;
}

const DEFAULT_PLATFORM_STATUS: PlatformStatus = {
  available: false,
  dbBound: false,
  rootDomain: 'bentocraft.app',
  cnameTarget: 'cname.bentocraft.app',
  cfSaasEnabled: false,
  authenticated: false,
  user: null,
  site: null,
};

export function App() {
  const initialPublicSite = useMemo(() => readPublicSiteBootstrap(), []);
  const [route, setRoute] = useState<AppRoute>(readCurrentRoute);
  const [publicSite, setPublicSite] = useState<SiteInfo | null>(initialPublicSite);
  const [page, setPage] = useState<PageDocument>(() => {
    if (initialPublicSite?.page) {
      return ensurePageDocument(initialPublicSite.page);
    }
    return loadLocalPage() || createStarterPage();
  });
  const [history, setHistory] = useState<PageDocument[]>([]);
  const [future, setFuture] = useState<PageDocument[]>([]);
  const [isVisitorOnly, setIsVisitorOnly] = useState<boolean>(Boolean(initialPublicSite));
  const [isFullscreenPreview, setIsFullscreenPreview] = useState(false);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);

  const [commandOpen, setCommandOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [themeModalOpen, setThemeModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('register');
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [detailModal, setDetailModal] = useState<PreviewModalPayload | null>(null);

  const [platformStatus, setPlatformStatus] = useState<PlatformStatus>(DEFAULT_PLATFORM_STATUS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [deferredInstall, setDeferredInstall] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalonePwa, setIsStandalonePwa] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    );
  });

  const navigate = useCallback((nextRoute: AppRoute) => {
    setRoute(nextRoute);
    setPublicSite(null);
    setIsVisitorOnly(false);
    setIsFullscreenPreview(false);
    const targetPath = nextRoute === 'studio' ? '/studio' : '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ route: nextRoute }, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(readCurrentRoute());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const notify = useCallback((text: string, tone: ToastMessage['tone'] = 'default') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 2600);
  }, []);

  const commitPage = useCallback((updater: (prev: PageDocument) => PageDocument) => {
    setPage((prev) => {
      const next = { ...updater(prev), updatedAt: new Date().toISOString() };
      setHistory((h) => [...h.slice(-24), prev]);
      setFuture([]);
      saveLocalPage(next);
      return next;
    });
  }, []);

  const updatePageLive = useCallback((updater: (prev: PageDocument) => PageDocument) => {
    setPage((prev) => {
      const next = { ...updater(prev), updatedAt: new Date().toISOString() };
      saveLocalPage(next);
      return next;
    });
  }, []);

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const previous = h[h.length - 1];
      setPage((current) => {
        setFuture((f) => [current, ...f.slice(0, 24)]);
        saveLocalPage(previous);
        return previous;
      });
      return h.slice(0, -1);
    });
    notify('已撤销上一步操作');
  }, [notify]);

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const nextDoc = f[0];
      setPage((current) => {
        setHistory((h) => [...h.slice(-24), current]);
        saveLocalPage(nextDoc);
        return nextDoc;
      });
      return f.slice(1);
    });
    notify('已重做上一步操作');
  }, [notify]);

  // PWA install prompt listener
  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredInstall(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setDeferredInstall(null);
      setIsStandalonePwa(true);
      setInstallModalOpen(false);
      notify('BentoCraft App 安装成功', 'success');
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, [notify]);

  const refreshPlatformStatus = useCallback(async () => {
    const status = await fetchPlatformStatus();
    setPlatformStatus(status);
    if (status.authenticated && status.site?.page && status.site.page.cards.length > 0) {
      const normalized = ensurePageDocument(status.site.page);
      setPage(normalized);
      saveLocalPage(normalized);
    }
  }, []);

  // Multi-user platform discovery & client-side /s/:subdomain fallback
  useEffect(() => {
    let active = true;
    (async () => {
      const status = await fetchPlatformStatus();
      if (!active) return;
      setPlatformStatus(status);

      // If visiting a hydrated public subdomain/custom domain, keep displaying that public site
      if (initialPublicSite) return;

      // Client-side /s/:subdomain fallback (e.g. Vite dev or SPA navigation)
      const pathSub = readPathSubdomain();
      if (pathSub) {
        const res = await fetchPublicSiteBySubdomain(pathSub);
        if (!active) return;
        if (res?.exists && res.site?.page) {
          setPublicSite(res.site);
          setPage(ensurePageDocument(res.site.page));
          setIsVisitorOnly(true);
          return;
        }
      }

      // If logged in and user already has saved cloud cards, sync into editor
      if (status.authenticated && status.site?.page && status.site.page.cards.length > 0) {
        const normalized = ensurePageDocument(status.site.page);
        setPage(normalized);
        saveLocalPage(normalized);
      }
    })();
    return () => {
      active = false;
    };
  }, [initialPublicSite]);

  // Global keyboard shortcuts (⌘K, ⌘Z, ⇧⌘Z, Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((open) => !open);
        return;
      }

      if (e.key === 'Escape') {
        if (detailModal) {
          setDetailModal(null);
        } else if (commandOpen) {
          setCommandOpen(false);
        } else if (
          addModalOpen ||
          themeModalOpen ||
          exportModalOpen ||
          authModalOpen ||
          installModalOpen
        ) {
          setAddModalOpen(false);
          setThemeModalOpen(false);
          setExportModalOpen(false);
          setAuthModalOpen(false);
          setInstallModalOpen(false);
        } else if (isFullscreenPreview) {
          setIsFullscreenPreview(false);
        } else {
          setSelectedCardId(null);
        }
        return;
      }

      if (!isInput && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
        return;
      }

      if (!isInput && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    addModalOpen,
    authModalOpen,
    commandOpen,
    detailModal,
    exportModalOpen,
    handleRedo,
    handleUndo,
    installModalOpen,
    isFullscreenPreview,
    themeModalOpen,
  ]);

  const activeTheme = THEME_PRESETS[page.theme.preset] || THEME_PRESETS.cream;

  useEffect(() => {
    if (isVisitorOnly || isFullscreenPreview) {
      document.title = page.meta.pageTitle || '我的个人主页';
    } else if (route === 'studio') {
      document.title = `${page.meta.pageTitle || '我的个人主页'} · BentoCraft 画布编辑器`;
    } else {
      document.title = 'BentoCraft · 建站流程图工作台';
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        isVisitorOnly || isFullscreenPreview ? activeTheme.vars.pageBg : '#ffffff'
      );
    }
  }, [activeTheme.vars.pageBg, isFullscreenPreview, isVisitorOnly, page.meta.pageTitle, route]);

  const themeCssVars = useMemo(() => buildCanvasThemeStyle(page.theme), [page.theme]);

  // Card mutations
  const handleReorder = (activeId: string, overId: string) => {
    commitPage((prev) => {
      const oldIdx = prev.cards.findIndex((c) => c.id === activeId);
      const newIdx = prev.cards.findIndex((c) => c.id === overId);
      if (oldIdx === -1 || newIdx === -1) return prev;
      return { ...prev, cards: arrayMove(prev.cards, oldIdx, newIdx) };
    });
  };

  const handleInsertCardAt = (
    card: CardItem,
    indexOrDrop?: number | { x: number; y: number }
  ) => {
    let insertedId = card.id;
    commitPage((prev) => {
      const w = card.w ?? 260;
      const h = card.h ?? 160;
      const shape = card.shape || 'rect';
      const spot =
        indexOrDrop && typeof indexOrDrop === 'object'
          ? clampCardRect(indexOrDrop.x, indexOrDrop.y, w, h, shape)
          : (() => {
              const open = findOpenSpot(prev.cards, w, h);
              return clampCardRect(open.x, open.y, w, h, shape);
            })();
      const placed = { ...card, ...spot } as CardItem;
      insertedId = placed.id;
      const nextCards = [...prev.cards];
      if (typeof indexOrDrop === 'number' && indexOrDrop >= 0 && indexOrDrop <= nextCards.length) {
        nextCards.splice(indexOrDrop, 0, placed);
      } else {
        nextCards.push(placed);
      }
      return { ...prev, cards: nextCards };
    });
    setSelectedCardId(insertedId);
    notify('已加入画布，右侧可直接编辑属性', 'success');
  };

  const handleAddCard = (card: CardItem) => {
    handleInsertCardAt(card);
  };

  const handleUpdateCard = (nextCard: CardItem) => {
    updatePageLive((prev) => ({
      ...prev,
      cards: prev.cards.map((c) => (c.id === nextCard.id ? nextCard : c)),
    }));
  };

  const handleCycleSize = (id: string, nextSize: CardSize) => {
    commitPage((prev) => ({
      ...prev,
      cards: prev.cards.map((c) => {
        if (c.id !== id) return c;
        return { ...c, size: nextSize } as CardItem;
      }),
    }));
  };

  const handleCommitGeometry = (
    id: string,
    rect: { x: number; y: number; w: number; h: number }
  ) => {
    commitPage((prev) => ({
      ...prev,
      cards: prev.cards.map((c) => {
        if (c.id !== id) return c;
        const clamped = clampCardRect(rect.x, rect.y, rect.w, rect.h, c.shape || 'rect');
        return { ...c, ...clamped };
      }),
    }));
  };

  const handleTogglePin = (id: string) => {
    const target = page.cards.find((c) => c.id === id);
    if (!target) return;
    const nextPinned = !target.pinned;
    commitPage((prev) => ({
      ...prev,
      cards: prev.cards.map((c) => (c.id === id ? { ...c, pinned: nextPinned } : c)),
    }));
    notify(nextPinned ? '已固定位置，防误拖' : '已解除固定，可自由拖动');
  };

  const handleToggleShape = (id: string, shape: CardShape) => {
    commitPage((prev) => ({
      ...prev,
      cards: prev.cards.map((c) => (c.id === id ? convertCardShape(c, shape) : c)),
    }));
  };

  const handleDuplicate = (id: string) => {
    const target = page.cards.find((c) => c.id === id);
    if (!target) return;
    const offset = clampCardRect(
      (target.x ?? 32) + 28,
      (target.y ?? 32) + 28,
      target.w ?? 260,
      target.h ?? 160,
      target.shape || 'rect'
    );
    const copy: CardItem = {
      ...structuredClone(target),
      ...offset,
      pinned: false,
      id: `${target.type}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    };
    commitPage((prev) => {
      const idx = prev.cards.findIndex((c) => c.id === id);
      const nextCards = [...prev.cards];
      nextCards.splice(idx + 1, 0, copy);
      return { ...prev, cards: nextCards };
    });
    setSelectedCardId(copy.id);
    notify('已复制一份卡片', 'success');
  };

  const handleDelete = (id: string) => {
    commitPage((prev) => ({
      ...prev,
      cards: prev.cards.filter((c) => c.id !== id),
    }));
    if (selectedCardId === id) setSelectedCardId(null);
    notify('已删除卡片（按 ⌘Z 可撤销）');
  };

  const handleMoveCardByDelta = (id: string, dir: -1 | 1) => {
    commitPage((prev) => {
      const idx = prev.cards.findIndex((c) => c.id === id);
      const targetIdx = idx + dir;
      if (idx === -1 || targetIdx < 0 || targetIdx >= prev.cards.length) return prev;
      return { ...prev, cards: arrayMove(prev.cards, idx, targetIdx) };
    });
  };

  const handleChangeTheme = (preset: ThemePresetId, radius: RadiusPresetId) => {
    commitPage((prev) => ({ ...prev, theme: { ...prev.theme, preset, radius } }));
  };

  const handlePatchTheme = (partial: Partial<PageTheme>) => {
    commitPage((prev) => ({
      ...prev,
      theme: {
        ...prev.theme,
        ...partial,
        canvasBg: partial.canvasBg
          ? { ...(prev.theme.canvasBg || {}), ...partial.canvasBg }
          : prev.theme.canvasBg,
      },
    }));
  };

  const handleChangeMeta = (meta: PageDocument['meta']) => {
    updatePageLive((prev) => ({ ...prev, meta }));
  };

  const handleTriggerInstall = async () => {
    if (!deferredInstall) return;
    await deferredInstall.prompt();
    const { outcome } = await deferredInstall.userChoice;
    if (outcome === 'accepted') {
      setDeferredInstall(null);
      setInstallModalOpen(false);
    }
  };

  const handleOpenAuth = useCallback((mode: AuthModalMode) => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const handleAuthenticated = useCallback(
    (result: AuthResponse, isNewUser: boolean) => {
      setPlatformStatus((prev) => ({
        ...prev,
        available: true,
        dbBound: true,
        authenticated: true,
        user: result.user,
        site: result.site,
      }));

      if (!isNewUser && result.site?.page && result.site.page.cards.length > 0) {
        const normalized = ensurePageDocument(result.site.page);
        setPage(normalized);
        saveLocalPage(normalized);
      }

      if (isNewUser) {
        const subHost = result.site.urls.subdomainHost;
        if (result.fallbackReason === 'taken') {
          notify(`注册成功！目标域名已被占用，已自动分配随机数字域名 ${subHost}`, 'success');
        } else if (result.fallbackReason === 'empty' || result.fallbackReason === 'invalid') {
          notify(`注册成功！已为你生成专属随机数字域名 ${subHost}`, 'success');
        } else {
          notify(`注册成功！你的专属子域名 ${subHost} 已就绪`, 'success');
        }
        setExportModalOpen(true);
      } else {
        notify(`欢迎回来，${result.user.displayName}`, 'success');
      }
    },
    [notify]
  );

  const handleLogout = useCallback(async () => {
    await logoutAccount();
    setPlatformStatus((prev) => ({
      ...prev,
      authenticated: false,
      user: null,
      site: null,
    }));
    notify('已退出登录');
  }, [notify]);

  const handleSiteUpdated = useCallback((site: SiteInfo) => {
    setPlatformStatus((prev) => ({
      ...prev,
      site,
    }));
    if (site.page) {
      const normalized = ensurePageDocument(site.page);
      setPage(normalized);
      saveLocalPage(normalized);
    }
  }, []);

  const sharedModals = (
    <>
      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onEnterWorkspace={() => navigate('studio')}
        onAddCard={handleAddCard}
        onSelectTheme={(preset) => {
          handleChangeTheme(preset, page.theme.radius);
          notify('已切换页面主题', 'success');
        }}
        onOpenExport={() => setExportModalOpen(true)}
        onOpenInstall={() => setInstallModalOpen(true)}
        onToggleFullscreenPreview={() => setIsFullscreenPreview(true)}
        onUndo={handleUndo}
      />

      <AddCardModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAddCard={handleAddCard}
      />

      <ThemeModal
        open={themeModalOpen}
        page={page}
        onClose={() => setThemeModalOpen(false)}
        onPatchTheme={handlePatchTheme}
        onChangeMeta={handleChangeMeta}
        onLoadStarter={() => {
          commitPage(() => createStarterPage());
          setSelectedCardId(null);
          notify('已载入示范主页模板', 'success');
        }}
        onResetBlank={() => {
          commitPage(() => createBlankPage());
          setSelectedCardId(null);
          notify('已清空画布，可以自由搭建了');
        }}
        onNotify={notify}
      />

      <PublishExportModal
        open={exportModalOpen}
        page={page}
        platformStatus={platformStatus}
        onClose={() => setExportModalOpen(false)}
        onOpenAuth={(mode) => {
          setExportModalOpen(false);
          handleOpenAuth(mode);
        }}
        onLogout={handleLogout}
        onSiteUpdated={handleSiteUpdated}
        onImportPage={(imported) => {
          commitPage(() => ensurePageDocument(imported));
          setSelectedCardId(null);
        }}
        onNotify={notify}
      />

      <AuthModal
        open={authModalOpen}
        initialMode={authModalMode}
        rootDomain={platformStatus.rootDomain}
        currentPage={page}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
      />

      <InstallAppModal
        open={installModalOpen}
        canPromptInstall={Boolean(deferredInstall)}
        isStandalonePwa={isStandalonePwa}
        onClose={() => setInstallModalOpen(false)}
        onTriggerInstall={handleTriggerInstall}
      />

      <CardDetailModal
        payload={detailModal}
        onClose={() => setDetailModal(null)}
        onNotify={notify}
      />

      <ToastStack toasts={toasts} />
    </>
  );

  // 1. Clean Fullscreen Visitor / Published Homepage Mode
  if (isVisitorOnly || isFullscreenPreview) {
    return (
      <div className="bc-canvas-theme min-h-screen pt-20 pb-14 px-4" style={themeCssVars}>
        <SiteNav
          cardCount={page.cards.length}
          isVisitorOnly={isVisitorOnly}
          isFullscreenPreview={isFullscreenPreview}
          isStandalonePwa={isStandalonePwa}
          platformStatus={platformStatus}
          publicSite={publicSite}
          onEnterWorkspace={() => navigate('studio')}
          onOpenCommand={() => setCommandOpen(true)}
          onOpenExport={() => setExportModalOpen(true)}
          onOpenInstall={() => setInstallModalOpen(true)}
          onOpenAuth={handleOpenAuth}
          onExitVisitorMode={() => {
            if (isVisitorOnly) {
              navigate('studio');
            } else {
              setIsFullscreenPreview(false);
            }
          }}
        />
        <main className="max-w-[992px] mx-auto sm:px-4">
          <BentoGrid
            cards={page.cards}
            layoutMode={page.theme.layoutMode || 'grid'}
            cardStyle={page.theme.cardStyle || 'solid'}
            hoverEffect={page.theme.hoverEffect || 'lift'}
            isPreview={true}
            isMobileViewport={false}
            selectedCardId={null}
            onSelectCard={() => {}}
            onReorder={() => {}}
            onCycleSize={() => {}}
            onCommitGeometry={() => {}}
            onTogglePin={() => {}}
            onToggleShape={() => {}}
            onDuplicate={() => {}}
            onDelete={() => {}}
            onNotify={notify}
            onOpenModal={setDetailModal}
          />
          {page.meta.footerText && (
            <footer
              className="text-center text-[12px] mt-10 pt-5 border-t border-[var(--bc-card-border)]"
              style={{ color: 'var(--bc-text-muted)', fontFamily: 'var(--mono)' }}
            >
              {page.meta.footerText}
            </footer>
          )}
        </main>
        {sharedModals}
      </div>
    );
  }

  // 2. Dedicated Full-Screen Workspace Page (/studio)
  if (route === 'studio') {
    return (
      <>
        <WorkspacePage
          page={page}
          themeCssVars={themeCssVars}
          selectedCardId={selectedCardId}
          canUndo={history.length > 0}
          canRedo={future.length > 0}
          isStandalonePwa={isStandalonePwa}
          platformStatus={platformStatus}
          onBackHome={() => navigate('home')}
          onOpenAuth={handleOpenAuth}
          onSelectCard={setSelectedCardId}
          onReorderCards={handleReorder}
          onInsertCardAt={handleInsertCardAt}
          onUpdateCard={handleUpdateCard}
          onCycleCardSize={handleCycleSize}
          onCommitGeometry={handleCommitGeometry}
          onTogglePin={handleTogglePin}
          onToggleShape={handleToggleShape}
          onDuplicateCard={handleDuplicate}
          onDeleteCard={handleDelete}
          onMoveCardByDelta={handleMoveCardByDelta}
          onPatchTheme={handlePatchTheme}
          onChangeMeta={handleChangeMeta}
          onLoadStarter={() => {
            commitPage(() => createStarterPage());
            setSelectedCardId(null);
            notify('已载入示范个人主页', 'success');
          }}
          onResetBlank={() => {
            commitPage(() => createBlankPage());
            setSelectedCardId(null);
            notify('已清空画布，可以自由搭建了');
          }}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onEnterFullscreenPreview={() => {
            setSelectedCardId(null);
            setIsFullscreenPreview(true);
          }}
          onOpenCommand={() => setCommandOpen(true)}
          onOpenExport={() => setExportModalOpen(true)}
          onOpenInstall={() => setInstallModalOpen(true)}
          onNotify={notify}
          onOpenModal={setDetailModal}
        />
        {sharedModals}
      </>
    );
  }

  // 3. Desktop Flowchart-Guided Main App Entry (/)
  return (
    <>
      <FlowLauncher
        page={page}
        platformStatus={platformStatus}
        onEnterWorkspace={() => navigate('studio')}
        onEnterFullscreenPreview={() => {
          setSelectedCardId(null);
          setIsFullscreenPreview(true);
        }}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
        onSiteUpdated={handleSiteUpdated}
        onRefreshPlatform={refreshPlatformStatus}
        onOpenCommand={() => setCommandOpen(true)}
        onOpenExportModal={() => setExportModalOpen(true)}
        onNotify={notify}
      />
      {sharedModals}
    </>
  );
}

export default App;
