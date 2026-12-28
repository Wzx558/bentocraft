import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import { ArrowRight } from 'lucide-react';
import type {
  CardItem,
  CardSize,
  PageDocument,
  RadiusPresetId,
  ThemePresetId,
  ToastMessage,
} from './types/page';
import { RADIUS_PRESETS, THEME_PRESETS } from './data/themes';
import { createBlankPage, createStarterPage } from './data/starterPage';
import { loadLocalPage, saveLocalPage } from './utils/storage';
import { downloadStandaloneHtml } from './utils/htmlExporter';
import {
  fetchCloudPage,
  fetchCloudStatus,
  loginCloudAdmin,
  logoutCloudAdmin,
  publishPageToCloud,
  type CloudStatus,
} from './utils/cloudApi';
import { SiteNav } from './components/SiteNav';
import { StudioStage } from './components/StudioStage';
import { CapabilitiesBento } from './components/CapabilitiesBento';
import { CatalogMasterDetail } from './components/CatalogMasterDetail';
import { SiteFooter } from './components/SiteFooter';
import { WorkspacePage } from './components/workspace/WorkspacePage';
import { BentoGrid } from './components/BentoGrid';
import { CardInspector } from './components/CardInspector';
import { CommandPalette } from './components/CommandPalette';
import { AddCardModal } from './components/AddCardModal';
import { ThemeModal } from './components/ThemeModal';
import { PublishExportModal } from './components/PublishExportModal';
import { InstallAppModal } from './components/InstallAppModal';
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

const DEFAULT_CLOUD_STATUS: CloudStatus = {
  available: false,
  configured: false,
  kvBound: false,
  authenticated: false,
};

export function App() {
  const [route, setRoute] = useState<AppRoute>(readCurrentRoute);
  const [page, setPage] = useState<PageDocument>(() => loadLocalPage() || createStarterPage());
  const [history, setHistory] = useState<PageDocument[]>([]);
  const [future, setFuture] = useState<PageDocument[]>([]);
  const [isPreview, setIsPreview] = useState(false);
  const [isVisitorOnly, setIsVisitorOnly] = useState(false);
  const [isFullscreenPreview, setIsFullscreenPreview] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);

  const [commandOpen, setCommandOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [themeModalOpen, setThemeModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);

  const [cloudStatus, setCloudStatus] = useState<CloudStatus>(DEFAULT_CLOUD_STATUS);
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

  // Optional Cloudflare cloud sync discovery
  useEffect(() => {
    let active = true;
    (async () => {
      const [status, cloudPage] = await Promise.all([fetchCloudStatus(), fetchCloudPage()]);
      if (!active) return;
      setCloudStatus(status);
      if (cloudPage?.exists && cloudPage.page) {
        setPage(cloudPage.page);
        if (!status.authenticated && readCurrentRoute() === 'home') {
          setIsVisitorOnly(true);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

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
        if (commandOpen) {
          setCommandOpen(false);
        } else if (addModalOpen || themeModalOpen || exportModalOpen || installModalOpen) {
          setAddModalOpen(false);
          setThemeModalOpen(false);
          setExportModalOpen(false);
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
    commandOpen,
    exportModalOpen,
    handleRedo,
    handleUndo,
    installModalOpen,
    isFullscreenPreview,
    themeModalOpen,
  ]);

  const activeTheme = THEME_PRESETS[page.theme.preset] || THEME_PRESETS.cream;
  const activeRadius = (RADIUS_PRESETS[page.theme.radius] || RADIUS_PRESETS.rounded).value;

  useEffect(() => {
    if (isVisitorOnly || isFullscreenPreview) {
      document.title = page.meta.pageTitle || '我的个人主页';
    } else if (route === 'studio') {
      document.title = `${page.meta.pageTitle || '我的个人主页'} · BentoCraft 工作台`;
    } else {
      document.title = 'BentoCraft · 模块化拖拽个人主页搭建器';
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        isVisitorOnly || isFullscreenPreview ? activeTheme.vars.pageBg : '#ffffff'
      );
    }
  }, [activeTheme.vars.pageBg, isFullscreenPreview, isVisitorOnly, page.meta.pageTitle, route]);

  const themeCssVars = useMemo(
    () =>
      ({
        '--bc-page-bg': activeTheme.vars.pageBg,
        '--bc-page-bg-image': activeTheme.vars.pageBgImage,
        '--bc-card-bg': activeTheme.vars.cardBg,
        '--bc-card-border': activeTheme.vars.cardBorder,
        '--bc-card-shadow': activeTheme.vars.cardShadow,
        '--bc-text-primary': activeTheme.vars.textPrimary,
        '--bc-text-secondary': activeTheme.vars.textSecondary,
        '--bc-text-muted': activeTheme.vars.textMuted,
        '--bc-chip-bg': activeTheme.vars.chipBg,
        '--bc-chip-text': activeTheme.vars.chipText,
        '--bc-radius': activeRadius,
      }) as CSSProperties,
    [activeTheme, activeRadius]
  );

  // Card mutations
  const handleReorder = (activeId: string, overId: string) => {
    commitPage((prev) => {
      const oldIdx = prev.cards.findIndex((c) => c.id === activeId);
      const newIdx = prev.cards.findIndex((c) => c.id === overId);
      if (oldIdx === -1 || newIdx === -1) return prev;
      return { ...prev, cards: arrayMove(prev.cards, oldIdx, newIdx) };
    });
  };

  const handleInsertCardAt = (card: CardItem, index?: number) => {
    commitPage((prev) => {
      const nextCards = [...prev.cards];
      if (typeof index === 'number' && index >= 0 && index <= nextCards.length) {
        nextCards.splice(index, 0, card);
      } else {
        nextCards.push(card);
      }
      return { ...prev, cards: nextCards };
    });
    setIsPreview(false);
    setSelectedCardId(card.id);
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
        if (c.id !== id || c.type === 'section') return c;
        return { ...c, size: nextSize };
      }),
    }));
  };

  const handleDuplicate = (id: string) => {
    const target = page.cards.find((c) => c.id === id);
    if (!target) return;
    const copy: CardItem = {
      ...structuredClone(target),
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
    commitPage((prev) => ({ ...prev, theme: { preset, radius } }));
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

  const handleCloudLogin = async (password: string) => {
    try {
      await loginCloudAdmin(password, true);
      setCloudStatus((prev) => ({ ...prev, authenticated: true }));
      setIsVisitorOnly(false);
      notify('验证通过，已解锁云端发布权限', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : '登录失败', 'error');
    }
  };

  const handleCloudLogout = async () => {
    await logoutCloudAdmin();
    setCloudStatus((prev) => ({ ...prev, authenticated: false }));
    notify('已退出站长登录');
  };

  const handleCloudPublish = async () => {
    try {
      const saved = await publishPageToCloud(page);
      setPage(saved);
      saveLocalPage(saved);
      notify('已发布到云端公开主页', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : '发布失败', 'error');
    }
  };

  const selectedCardHome =
    route === 'home' && !isPreview && !isVisitorOnly && !isFullscreenPreview && selectedCardId
      ? page.cards.find((c) => c.id === selectedCardId) || null
      : null;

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
        onChangeTheme={handleChangeTheme}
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
      />

      <PublishExportModal
        open={exportModalOpen}
        page={page}
        cloudStatus={cloudStatus}
        onClose={() => setExportModalOpen(false)}
        onImportPage={(imported) => {
          commitPage(() => imported);
          setSelectedCardId(null);
        }}
        onCloudLogin={handleCloudLogin}
        onCloudLogout={handleCloudLogout}
        onCloudPublish={handleCloudPublish}
        onNotify={notify}
      />

      <InstallAppModal
        open={installModalOpen}
        canPromptInstall={Boolean(deferredInstall)}
        isStandalonePwa={isStandalonePwa}
        onClose={() => setInstallModalOpen(false)}
        onTriggerInstall={handleTriggerInstall}
      />

      <ToastStack toasts={toasts} />
    </>
  );

  // 1. Clean Fullscreen Visitor / Published Homepage Mode
  if (isVisitorOnly || isFullscreenPreview) {
    return (
      <div
        className="bc-canvas-theme min-h-screen py-10 sm:py-14 px-4"
        style={{
          ...themeCssVars,
          backgroundSize: page.theme.preset === 'cream' ? '18px 18px' : undefined,
        }}
      >
        <SiteNav
          cardCount={page.cards.length}
          isVisitorOnly={isVisitorOnly}
          isFullscreenPreview={isFullscreenPreview}
          isStandalonePwa={isStandalonePwa}
          onEnterWorkspace={() => navigate('studio')}
          onOpenCommand={() => setCommandOpen(true)}
          onOpenExport={() => setExportModalOpen(true)}
          onOpenInstall={() => setInstallModalOpen(true)}
          onExitVisitorMode={() => {
            if (isVisitorOnly) {
              navigate('studio');
            } else {
              setIsFullscreenPreview(false);
            }
          }}
        />
        <main className="max-w-[980px] mx-auto sm:border-x sm:border-[var(--bc-card-border)] sm:px-7">
          <BentoGrid
            cards={page.cards}
            isPreview={true}
            isMobileViewport={false}
            selectedCardId={null}
            onSelectCard={() => {}}
            onReorder={() => {}}
            onCycleSize={() => {}}
            onDuplicate={() => {}}
            onDelete={() => {}}
            onOpenAddModal={() => {}}
            onNotify={notify}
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
          onBackHome={() => navigate('home')}
          onSelectCard={setSelectedCardId}
          onReorderCards={handleReorder}
          onInsertCardAt={handleInsertCardAt}
          onUpdateCard={handleUpdateCard}
          onCycleCardSize={handleCycleSize}
          onDuplicateCard={handleDuplicate}
          onDeleteCard={handleDelete}
          onMoveCardByDelta={handleMoveCardByDelta}
          onChangeTheme={handleChangeTheme}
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
        />
        {sharedModals}
      </>
    );
  }

  // 3. Product Landing Page (/)
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink-2)]">
      <SiteNav
        cardCount={page.cards.length}
        isVisitorOnly={false}
        isFullscreenPreview={false}
        isStandalonePwa={isStandalonePwa}
        onEnterWorkspace={() => navigate('studio')}
        onOpenCommand={() => setCommandOpen(true)}
        onOpenExport={() => setExportModalOpen(true)}
        onOpenInstall={() => setInstallModalOpen(true)}
        onExitVisitorMode={() => {}}
      />

      <main className="flex-1">
        {/* 1. Centered Attio Declaration Hero + Interactive Live Preview */}
        <StudioStage
          page={page}
          themeCssVars={themeCssVars}
          isPreview={isPreview}
          isMobileViewport={isMobileViewport}
          selectedCardId={selectedCardId}
          canUndo={history.length > 0}
          onTogglePreview={(next) => {
            setIsPreview(next);
            if (next) setSelectedCardId(null);
          }}
          onToggleMobileViewport={() => setIsMobileViewport((v) => !v)}
          onEnterWorkspace={() => navigate('studio')}
          onEnterFullscreenPreview={() => {
            setSelectedCardId(null);
            setIsFullscreenPreview(true);
          }}
          onSelectCard={setSelectedCardId}
          onReorder={handleReorder}
          onCycleSize={handleCycleSize}
          onDuplicate={handleDuplicate}
          onDelete={handleDelete}
          onAddCard={handleAddCard}
          onUndo={handleUndo}
          onOpenAddModal={() => setAddModalOpen(true)}
          onOpenThemeModal={() => setThemeModalOpen(true)}
          onOpenExportModal={() => setExportModalOpen(true)}
          onOpenCommand={() => setCommandOpen(true)}
          onNotify={notify}
        />

        {/* 2. Asymmetric 7:5 + 5:7 Interactive Capabilities Bento Matrix */}
        <CapabilitiesBento
          page={page}
          onChangeTheme={handleChangeTheme}
          onAddCard={handleAddCard}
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
          onOpenExport={() => setExportModalOpen(true)}
          onOpenInstall={() => setInstallModalOpen(true)}
          onNotify={notify}
        />

        {/* 3. Master-Detail 14-Platform Preset Directory */}
        <CatalogMasterDetail
          onAddCardAndOpenWorkspace={(card) => {
            handleInsertCardAt(card);
            navigate('studio');
          }}
          onEnterWorkspace={() => navigate('studio')}
          onNotify={notify}
        />

        {/* 4. Dark Carbon Architectural Invitation Banner */}
        <section className="bc-band bc-band-subtle">
          <div className="bc-wrap bc-rail bc-crosshair py-14 sm:py-[68px]">
            <div className="bc-invitation">
              <div className="bc-invitation-grid" aria-hidden="true" />
              <div className="relative z-10 max-w-[540px]">
                <div
                  className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#7ea8ff] mb-3"
                  style={{ fontFamily: 'var(--mono)' }}
                >
                  OPEN SOURCE · ZERO CODE HOMEPAGE
                </div>
                <h2 className="text-[clamp(22px,2.5vw,31px)] font-semibold leading-[1.22] tracking-[-0.03em] text-white">
                  打开工作台，像搭积木一样拼出你的主页
                </h2>
                <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#a6adb9]">
                  左侧分类卡片库即拖即用，右侧实时画布与属性面板所见即所得。完成后一键导出独立 HTML 或安装 PWA App。
                </p>
              </div>
              <div className="relative z-10 flex items-center gap-3 flex-wrap shrink-0">
                <a
                  href="/studio"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('studio');
                  }}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-5 rounded-[8px] bg-white hover:bg-[#f0f2f5] text-[var(--ink)] text-[13.5px] font-semibold shadow-[0_2px_8px_rgba(0,0,0,0.25)] transition cursor-pointer"
                >
                  <span>进入独立工作台</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    downloadStandaloneHtml(page);
                    notify('独立网页文件已下载', 'success');
                  }}
                  className="inline-flex items-center justify-center min-h-[42px] px-4 rounded-[8px] text-[13.5px] font-medium text-[#e4e7ec] hover:text-white border border-white/20 hover:border-white/40 bg-white/5 hover:bg-white/10 transition cursor-pointer"
                >
                  直接导出示例网页 (.html)
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter
        onEnterWorkspace={() => navigate('studio')}
        onAddCard={handleAddCard}
        onOpenExport={() => setExportModalOpen(true)}
        onOpenInstall={() => setInstallModalOpen(true)}
        onOpenCommand={() => setCommandOpen(true)}
      />

      {/* Slide-Over Card Inspector on Home Preview */}
      <CardInspector
        card={selectedCardHome}
        onClose={() => setSelectedCardId(null)}
        onUpdateCard={handleUpdateCard}
        onDuplicate={handleDuplicate}
        onDelete={handleDelete}
        onNotify={notify}
      />

      {sharedModals}
    </div>
  );
}

export default App;
