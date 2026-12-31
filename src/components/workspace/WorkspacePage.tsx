import { useRef, useState, type CSSProperties } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  KeyboardSensor,
  closestCenter,
  pointerWithin,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import {
  ArrowLeft,
  Monitor,
  Smartphone,
  Pencil,
  Eye,
  Undo2,
  Redo2,
  Globe,
  UserCircle2,
  Search,
  Maximize2,
  Plus,
  LayoutGrid,
  Move,
  Layers,
  Palette,
  SlidersHorizontal,
  X,
  RotateCcw,
} from 'lucide-react';
import type {
  CardItem,
  CardShape,
  CardSize,
  PageDocument,
  PageTheme,
  PreviewModalPayload,
} from '../../types/page';
import type { PlatformStatus } from '../../types/platform';
import type { AuthModalMode } from '../AuthModal';
import { findLibraryTemplate, type LibraryTemplateItem } from '../../data/cardLibrary';
import { CARD_STYLES, THEME_PRESETS } from '../../data/themes';
import { SortableCardShell, renderCardBody } from '../SortableCardShell';
import { FreeCanvas } from '../FreeCanvas';
import { getCardCustomBg } from '../cardSurface';
import { WorkspaceLeftSidebar, type LeftSidebarTab } from './WorkspaceLeftSidebar';
import { WorkspaceInspectorPanel } from './WorkspaceInspectorPanel';

interface WorkspacePageProps {
  page: PageDocument;
  themeCssVars: CSSProperties;
  selectedCardId: string | null;
  canUndo: boolean;
  canRedo: boolean;
  isStandalonePwa: boolean;
  platformStatus: PlatformStatus;
  onBackHome: () => void;
  onOpenAuth: (mode: AuthModalMode) => void;
  onSelectCard: (id: string | null) => void;
  onReorderCards: (activeId: string, overId: string) => void;
  onInsertCardAt: (
    card: CardItem,
    indexOrDrop?: number | { x: number; y: number }
  ) => void;
  onUpdateCard: (next: CardItem) => void;
  onCycleCardSize: (id: string, nextSize: CardSize) => void;
  onCommitGeometry: (id: string, rect: { x: number; y: number; w: number; h: number }) => void;
  onTogglePin: (id: string) => void;
  onToggleShape: (id: string, shape: CardShape) => void;
  onDuplicateCard: (id: string) => void;
  onDeleteCard: (id: string) => void;
  onMoveCardByDelta: (id: string, dir: -1 | 1) => void;
  onPatchTheme: (partial: Partial<PageTheme>) => void;
  onChangeMeta: (meta: PageDocument['meta']) => void;
  onLoadStarter: () => void;
  onResetBlank: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onEnterFullscreenPreview: () => void;
  onOpenCommand: () => void;
  onOpenExport: () => void;
  onOpenInstall: () => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
  onOpenModal: (payload: PreviewModalPayload) => void;
}

const CANVAS_DROP_ID = 'workspace-canvas-dropzone';

const studioCollisionDetection: CollisionDetection = (args) => {
  const pointerHits = pointerWithin(args);
  if (pointerHits.length > 0) {
    const specific = pointerHits.filter((c) => c.id !== CANVAS_DROP_ID);
    return specific.length > 0 ? specific : pointerHits;
  }
  return closestCenter(args);
};

function DroppableCanvasArtboard({
  children,
  themeCssVars,
  isDraggingLibraryItem,
  isMobileViewport,
  isFreeMode,
  onClearSelection,
}: {
  children: React.ReactNode;
  themeCssVars: CSSProperties;
  isDraggingLibraryItem: boolean;
  isMobileViewport: boolean;
  isFreeMode: boolean;
  onClearSelection: () => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: CANVAS_DROP_ID });

  return (
    <div
      ref={setNodeRef}
      onClick={onClearSelection}
      className={`bc-canvas-theme mx-auto w-full rounded-[14px] border transition-all duration-200 shadow-[var(--shadow-md)] min-h-[560px] p-4 sm:p-6 ${
        isMobileViewport
          ? 'max-w-[420px]'
          : isFreeMode
            ? 'max-w-[1008px]'
            : 'max-w-[920px]'
      } ${
        isDraggingLibraryItem && isOver
          ? 'border-[var(--accent)] ring-4 ring-[var(--accent-soft)]'
          : isDraggingLibraryItem
            ? 'border-dashed border-[var(--accent-border)]'
            : 'border-[var(--line)]'
      }`}
      style={themeCssVars}
    >
      {children}
    </div>
  );
}

export function WorkspacePage({
  page,
  themeCssVars,
  selectedCardId,
  canUndo,
  canRedo,
  isStandalonePwa,
  platformStatus,
  onBackHome,
  onOpenAuth,
  onSelectCard,
  onReorderCards,
  onInsertCardAt,
  onUpdateCard,
  onCycleCardSize,
  onCommitGeometry,
  onTogglePin,
  onToggleShape,
  onDuplicateCard,
  onDeleteCard,
  onMoveCardByDelta,
  onPatchTheme,
  onChangeMeta,
  onLoadStarter,
  onResetBlank,
  onUndo,
  onRedo,
  onEnterFullscreenPreview,
  onOpenCommand,
  onOpenExport,
  onOpenInstall,
  onNotify,
  onOpenModal,
}: WorkspacePageProps) {
  const [leftTab, setLeftTab] = useState<LeftSidebarTab>('library');
  const [isPreview, setIsPreview] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [mobileSheet, setMobileSheet] = useState<'none' | 'library' | 'layers' | 'theme' | 'inspector'>('none');

  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [draggedTemplate, setDraggedTemplate] = useState<LibraryTemplateItem | null>(null);

  const artboardRef = useRef<HTMLDivElement | null>(null);
  const canvasScaleRef = useRef(1);

  const layoutMode = page.theme.layoutMode || 'grid';
  const cardStyle = page.theme.cardStyle || 'solid';
  const hoverEffect = page.theme.hoverEffect || 'lift';
  const activeStyleLabel = CARD_STYLES.find((s) => s.id === cardStyle)?.label || '经典实底';

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const selectedCard = !isPreview && selectedCardId
    ? page.cards.find((c) => c.id === selectedCardId) || null
    : null;

  const activeTheme = THEME_PRESETS[page.theme.preset] || THEME_PRESETS.cream;
  const activeDraggedCard = draggedCardId
    ? page.cards.find((c) => c.id === draggedCardId) || null
    : null;

  const handleAddTemplateClick = (item: LibraryTemplateItem) => {
    const created = item.create();
    onInsertCardAt(created);
    setIsPreview(false);
    setMobileSheet('none');
  };

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current;
    if (data?.kind === 'library' && typeof data.templateId === 'string') {
      const tpl = findLibraryTemplate(data.templateId) || null;
      setDraggedTemplate(tpl);
      setDraggedCardId(null);
      return;
    }
    setDraggedCardId(String(event.active.id));
    setDraggedTemplate(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    const data = active.data.current;

    setDraggedCardId(null);
    setDraggedTemplate(null);

    if (!over) return;

    // Case 1: Dragged a brand-new card template from Left Library onto Canvas
    if (data?.kind === 'library' && typeof data.templateId === 'string') {
      const tpl = findLibraryTemplate(data.templateId);
      if (!tpl) return;
      const newCard = tpl.create();

      if (layoutMode === 'free') {
        const translated = active.rect.current.translated;
        const boardEl = artboardRef.current;
        const scale = canvasScaleRef.current || 1;
        if (translated && boardEl) {
          const boardRect = boardEl.getBoundingClientRect();
          const centerX = translated.left + translated.width / 2;
          const centerY = translated.top + translated.height / 2;
          const dropX = (centerX - boardRect.left) / scale - (newCard.w ?? 260) / 2;
          const dropY = (centerY - boardRect.top) / scale - (newCard.h ?? 150) / 2;
          onInsertCardAt(newCard, { x: dropX, y: dropY });
        } else {
          onInsertCardAt(newCard);
        }
      } else if (over.id === CANVAS_DROP_ID) {
        onInsertCardAt(newCard);
      } else {
        const targetIndex = page.cards.findIndex((c) => c.id === String(over.id));
        onInsertCardAt(newCard, targetIndex >= 0 ? targetIndex : undefined);
      }
      setIsPreview(false);
      return;
    }

    // Case 2: Reordering existing cards inside Grid Canvas
    if (layoutMode === 'grid' && over.id !== CANVAS_DROP_ID && active.id !== over.id) {
      onReorderCards(String(active.id), String(over.id));
    }
  };

  const handleSelectCanvasCard = (id: string | null) => {
    onSelectCard(id);
    if (id && typeof window !== 'undefined' && window.innerWidth < 1280) {
      setMobileSheet('inspector');
    }
  };

  return (
    <div className="h-[100dvh] flex flex-col bg-[#f5f6f8] text-[var(--ink)] overflow-hidden">
      {/* 1. Top Studio Header */}
      <header className="h-[52px] shrink-0 bg-[var(--bg)] border-b border-[var(--line)] px-3 sm:px-4 flex items-center justify-between gap-2 z-30">
        {/* Left: Back Home + Brand + Inline Editable Title */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBackHome}
            title="返回产品首页"
            className="inline-flex items-center gap-1.5 h-[30px] px-2 rounded-[7px] text-[12.5px] font-medium text-[var(--ink-2)] hover:text-[var(--ink)] hover:bg-[var(--bg-muted)] transition cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">返回流程图</span>
          </button>

          <span className="h-4 w-px bg-[var(--line)] shrink-0" aria-hidden="true" />

          <span className="w-[24px] h-[24px] rounded-[5px] bg-[var(--btn-dark)] text-white grid place-items-center shrink-0">
            <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" aria-hidden="true">
              <rect x="3" y="3" width="9" height="9" rx="2" fill="currentColor" />
              <rect x="14" y="3" width="7" height="9" rx="2" fill="#4f8bff" />
              <rect x="3" y="14" width="7" height="7" rx="2" fill="currentColor" fillOpacity="0.72" />
              <rect x="12" y="14" width="9" height="7" rx="2" fill="currentColor" fillOpacity="0.92" />
            </svg>
          </span>

          <input
            type="text"
            value={page.meta.pageTitle}
            maxLength={50}
            onChange={(e) => onChangeMeta({ ...page.meta, pageTitle: e.target.value })}
            aria-label="编辑主页名称"
            className="w-[110px] sm:w-[170px] h-[30px] px-2 rounded-[6px] text-[13px] font-semibold text-[var(--ink)] bg-transparent hover:bg-[var(--bg-subtle)] focus:bg-[var(--bg)] border border-transparent focus:border-[var(--accent)] focus:outline-none truncate transition"
          />

          <span
            className="hidden xl:inline-flex items-center gap-1.5 px-2 py-[3px] rounded-full text-[10.5px] font-medium bg-[var(--fit-bg)] text-[var(--fit-fg)] border border-[var(--fit-border)] shrink-0"
            style={{ fontFamily: 'var(--mono)' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--fit-dot)]" />
            已自动保存
          </span>
        </div>

        {/* Center: Mode + Layout Mode (Grid vs Figma Free) + Viewport */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          <div className="inline-flex p-0.5 rounded-[8px] bg-[var(--bg-muted)] border border-[var(--line)]">
            <button
              type="button"
              onClick={() => setIsPreview(false)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] text-[12px] font-medium transition cursor-pointer ${
                !isPreview
                  ? 'bg-[var(--bg)] text-[var(--ink)] font-semibold shadow-[var(--shadow-xs)]'
                  : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
              }`}
            >
              <Pencil className="w-3 h-3" />
              <span>编辑</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPreview(true);
                onSelectCard(null);
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] text-[12px] font-medium transition cursor-pointer ${
                isPreview
                  ? 'bg-[var(--bg)] text-[var(--ink)] font-semibold shadow-[var(--shadow-xs)]'
                  : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
              }`}
            >
              <Eye className="w-3 h-3" />
              <span>预览</span>
            </button>
          </div>

          <div className="inline-flex p-0.5 rounded-[8px] bg-[var(--bg-muted)] border border-[var(--line)]">
            <button
              type="button"
              onClick={() => {
                onPatchTheme({ layoutMode: 'grid' });
                onNotify('已切换为经典 4 列网格模式');
              }}
              title="经典 4 列自动对齐网格"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] text-[12px] font-medium transition cursor-pointer ${
                layoutMode === 'grid'
                  ? 'bg-[var(--bg)] text-[var(--ink)] font-semibold shadow-[var(--shadow-xs)]'
                  : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>网格</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onPatchTheme({ layoutMode: 'free' });
                onNotify('已切换为 Figma 自由画布（靠近自动吸附对齐）', 'success');
              }}
              title="仿 Figma 自由画布（支持智能参考线吸附与单卡固定）"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] text-[12px] font-medium transition cursor-pointer ${
                layoutMode === 'free'
                  ? 'bg-[var(--bg)] text-[var(--ink)] font-semibold shadow-[var(--shadow-xs)]'
                  : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
              }`}
            >
              <Move className="w-3.5 h-3.5" />
              <span>自由画布</span>
            </button>
          </div>

          <div className="inline-flex p-0.5 rounded-[8px] bg-[var(--bg-muted)] border border-[var(--line)]">
            <button
              type="button"
              onClick={() => setIsMobileViewport(false)}
              title="电脑宽屏"
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-[6px] text-[12px] font-medium transition cursor-pointer ${
                !isMobileViewport
                  ? 'bg-[var(--bg)] text-[var(--ink)] font-semibold shadow-[var(--shadow-xs)]'
                  : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setIsMobileViewport(true)}
              title="手机竖屏预览"
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-[6px] text-[12px] font-medium transition cursor-pointer ${
                isMobileViewport
                  ? 'bg-[var(--bg)] text-[var(--ink)] font-semibold shadow-[var(--shadow-xs)]'
                  : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Undo/Redo + Command + Fullscreen + Export */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="hidden sm:inline-flex items-center border border-[var(--line)] rounded-[7px] bg-[var(--bg)] overflow-hidden">
            <button
              type="button"
              disabled={!canUndo}
              onClick={onUndo}
              title="撤销 (⌘Z)"
              className="w-[30px] h-[30px] grid place-items-center text-[var(--ink-2)] hover:bg-[var(--bg-subtle)] disabled:opacity-35 cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <span className="w-px h-4 bg-[var(--line)]" />
            <button
              type="button"
              disabled={!canRedo}
              onClick={onRedo}
              title="重做 (⇧⌘Z)"
              className="w-[30px] h-[30px] grid place-items-center text-[var(--ink-2)] hover:bg-[var(--bg-subtle)] disabled:opacity-35 cursor-pointer"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="打开快捷命令搜索"
            title="快捷命令 (⌘K)"
            className="hidden lg:inline-flex items-center gap-1.5 h-[30px] px-2 rounded-[7px] border border-[var(--line)] bg-[var(--bg-subtle)] hover:bg-[var(--bg)] text-[12px] text-[var(--ink-3)] hover:text-[var(--ink)] cursor-pointer"
          >
            <Search className="w-3 h-3" />
            <kbd className="bc-kbd !text-[10px]">⌘K</kbd>
          </button>

          <button
            type="button"
            onClick={() => setIsPreview((v) => !v)}
            className="md:hidden bc-btn-outline !min-h-[30px] !px-2.5 !text-[12px] cursor-pointer"
          >
            {isPreview ? '编辑' : '预览'}
          </button>

          <button
            type="button"
            onClick={onEnterFullscreenPreview}
            title="全屏沉浸预览"
            className="hidden sm:inline-flex items-center justify-center w-[30px] h-[30px] rounded-[7px] border border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>

          {platformStatus.authenticated && platformStatus.site ? (
            <button
              type="button"
              onClick={onOpenExport}
              title="查看与管理网站域名"
              className="hidden lg:inline-flex items-center gap-1.5 h-[30px] px-2.5 rounded-[7px] border border-[var(--line)] bg-[var(--bg-subtle)] hover:bg-[var(--bg)] text-[11.5px] font-medium text-[var(--ink)] max-w-[190px] cursor-pointer"
              style={{ fontFamily: 'var(--mono)' }}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  platformStatus.site.isPublished ? 'bg-[var(--fit-dot)]' : 'bg-[var(--ink-3)]'
                }`}
              />
              <span className="truncate">
                {platformStatus.site.customDomain && platformStatus.site.customDomainStatus === 'active'
                  ? platformStatus.site.customDomain
                  : `${platformStatus.site.subdomain}.${platformStatus.rootDomain}`}
              </span>
            </button>
          ) : platformStatus.available && platformStatus.dbBound ? (
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="hidden sm:inline-flex items-center gap-1.5 h-[30px] px-2.5 rounded-[7px] border border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] text-[12px] font-medium text-[var(--ink)] cursor-pointer"
            >
              <UserCircle2 className="w-3.5 h-3.5 text-[var(--ink-3)]" />
              <span>登录 / 注册</span>
            </button>
          ) : null}

          {!isStandalonePwa && (
            <button
              type="button"
              onClick={onOpenInstall}
              className="hidden 2xl:inline-flex items-center h-[30px] px-2.5 rounded-[7px] border border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] text-[12px] font-medium text-[var(--ink)] cursor-pointer"
            >
              安装 App
            </button>
          )}

          <button
            type="button"
            onClick={onOpenExport}
            className="bc-btn-dark !min-h-[30px] !px-3 !text-[12px] cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{platformStatus.site?.isPublished ? '更新发布' : '发布上线'}</span>
          </button>
        </div>
      </header>

      {/* 2. Three-Column Dedicated Studio Workspace */}
      <DndContext
        sensors={sensors}
        collisionDetection={studioCollisionDetection}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex-1 min-h-0 flex overflow-hidden">
          {/* Left Panel */}
          <aside
            aria-label="左侧分类卡片库"
            className="hidden lg:block w-[280px] shrink-0 border-r border-[var(--line)] h-full min-w-0"
          >
            <WorkspaceLeftSidebar
              activeTab={leftTab}
              onChangeTab={setLeftTab}
              page={page}
              selectedCardId={selectedCardId}
              onAddTemplate={handleAddTemplateClick}
              onAddCard={(c) => {
                onInsertCardAt(c);
                setIsPreview(false);
              }}
              onSelectCard={(id) => {
                setIsPreview(false);
                onSelectCard(id);
              }}
              onMoveCard={onMoveCardByDelta}
              onDeleteCard={onDeleteCard}
              onPatchTheme={onPatchTheme}
              onLoadStarter={onLoadStarter}
              onResetBlank={onResetBlank}
              onNotify={onNotify}
            />
          </aside>

          {/* Center Canvas */}
          <main
            aria-label="可视化拖拽画布"
            className="flex-1 min-w-0 h-full overflow-y-auto px-3 sm:px-6 lg:px-8 pt-4 pb-24 lg:pb-12"
            style={{
              backgroundImage: 'radial-gradient(rgba(19, 21, 23, 0.08) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
            onClick={() => onSelectCard(null)}
          >
            <div
              className={`mx-auto mb-3 flex items-center justify-between gap-2 text-[11.5px] text-[var(--ink-3)] ${
                isMobileViewport
                  ? 'max-w-[420px]'
                  : layoutMode === 'free'
                    ? 'max-w-[1008px]'
                    : 'max-w-[920px]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="px-1.5 py-[2px] rounded-[4px] bg-[var(--bg)] border border-[var(--line)] text-[10.5px] font-semibold text-[var(--ink-2)]"
                  style={{ fontFamily: 'var(--mono)' }}
                >
                  {layoutMode === 'free'
                    ? isMobileViewport
                      ? 'FREEFORM · SCALE'
                      : 'FIGMA FREEFORM · 960PX'
                    : isMobileViewport
                      ? '390PX · 2 COL'
                      : 'BENTO GRID · 4 COL'}
                </span>
                <span className="truncate hidden sm:inline">
                  {activeTheme.name} · {activeStyleLabel} · {page.cards.length} 张卡片
                </span>
              </div>

              <span className="text-[11px] text-[var(--ink-3)] truncate">
                {draggedTemplate
                  ? `松开鼠标，将「${draggedTemplate.label}」放入画布`
                  : isPreview
                    ? '预览模式：测试点击跳转、复制与二维码/大图弹窗'
                    : layoutMode === 'free'
                      ? '自由拖动自动吸附对齐（按住 Alt 自由微调）· 拖右下角调大小'
                      : '从左侧拖入卡片，或拖动现有卡片排序'}
              </span>
            </div>

            <DroppableCanvasArtboard
              themeCssVars={themeCssVars}
              isDraggingLibraryItem={Boolean(draggedTemplate)}
              isMobileViewport={isMobileViewport}
              isFreeMode={layoutMode === 'free'}
              onClearSelection={() => onSelectCard(null)}
            >
              {page.cards.length === 0 ? (
                <div className="h-[460px] flex flex-col items-center justify-center text-center px-6">
                  <div className="w-11 h-11 rounded-[10px] border border-[var(--line)] bg-[var(--bg)] grid place-items-center text-[var(--ink)] shadow-[var(--shadow-xs)] mb-3">
                    <Plus className="w-5 h-5" />
                  </div>
                  <h2 className="text-[16px] font-semibold text-[var(--bc-text-primary)]">
                    画布现在是空的
                  </h2>
                  <p className="text-[13px] mt-1 max-w-[340px]" style={{ color: 'var(--bc-text-secondary)' }}>
                    从左侧栏拖入「个人名片」「图片作品」「文字便签」「二维码弹窗」等积木，或一键载入示范主页。
                  </p>
                  <div className="flex items-center gap-2 mt-5 flex-wrap justify-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onLoadStarter();
                      }}
                      className="bc-btn-dark !min-h-[34px] !text-[12.5px] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>一键载入示范主页</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setMobileSheet('library');
                      }}
                      className="lg:hidden bc-btn-outline !min-h-[34px] !text-[12.5px] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>打开卡片库</span>
                    </button>
                  </div>
                </div>
              ) : layoutMode === 'free' ? (
                <FreeCanvas
                  cards={page.cards}
                  cardStyle={cardStyle}
                  hoverEffect={hoverEffect}
                  isPreview={isPreview}
                  isMobileViewport={isMobileViewport}
                  selectedCardId={selectedCardId}
                  artboardRef={artboardRef}
                  onScaleChange={(s) => {
                    canvasScaleRef.current = s;
                  }}
                  onSelectCard={handleSelectCanvasCard}
                  onCommitGeometry={onCommitGeometry}
                  onTogglePin={onTogglePin}
                  onToggleShape={onToggleShape}
                  onDuplicate={onDuplicateCard}
                  onDelete={onDeleteCard}
                  onNotify={onNotify}
                  onOpenModal={onOpenModal}
                />
              ) : (
                <SortableContext items={page.cards.map((c) => c.id)} strategy={rectSortingStrategy}>
                  <div className={`bc-bento-grid ${isMobileViewport ? 'is-mobile-preview' : ''}`}>
                    {page.cards.map((card) => (
                      <SortableCardShell
                        key={card.id}
                        card={card}
                        cardStyle={cardStyle}
                        hoverEffect={hoverEffect}
                        isPreview={isPreview}
                        isSelected={selectedCardId === card.id}
                        onSelect={handleSelectCanvasCard}
                        onCycleSize={onCycleCardSize}
                        onToggleShape={onToggleShape}
                        onDuplicate={onDuplicateCard}
                        onDelete={onDeleteCard}
                        onNotify={onNotify}
                        onOpenModal={onOpenModal}
                      />
                    ))}
                  </div>
                </SortableContext>
              )}

              {page.meta.footerText && page.cards.length > 0 && (
                <div
                  className="text-center text-[11.5px] mt-8 pt-4 border-t border-[var(--bc-card-border)] opacity-75"
                  style={{ color: 'var(--bc-text-muted)', fontFamily: 'var(--mono)' }}
                >
                  {page.meta.footerText}
                </div>
              )}
            </DroppableCanvasArtboard>
          </main>

          {/* Right Panel: Inspector */}
          <aside
            aria-label="右侧属性检查器"
            className="hidden xl:block w-[328px] shrink-0 border-l border-[var(--line)] h-full min-w-0"
          >
            <WorkspaceInspectorPanel
              page={page}
              card={selectedCard}
              onDeselect={() => onSelectCard(null)}
              onUpdateCard={onUpdateCard}
              onCycleCardSize={onCycleCardSize}
              onTogglePin={onTogglePin}
              onToggleShape={onToggleShape}
              onDuplicateCard={onDuplicateCard}
              onDeleteCard={onDeleteCard}
              onChangeMeta={onChangeMeta}
              onPatchTheme={onPatchTheme}
              onOpenExport={onOpenExport}
              onNotify={onNotify}
            />
          </aside>
        </div>

        {/* Drag Overlay */}
        <DragOverlay adjustScale={false}>
          {draggedTemplate ? (
            <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] bg-[var(--bg)] border border-[var(--accent)] shadow-[var(--shadow-lg)] w-[230px]">
              <span
                className="bc-monogram w-8 h-8 text-[10.5px] rounded-[6px]"
                style={{ backgroundColor: draggedTemplate.accentColor }}
              >
                {draggedTemplate.monogram}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-semibold text-[var(--ink)] truncate">
                  {draggedTemplate.label}
                </div>
                <div
                  className="text-[10.5px] text-[var(--accent)]"
                  style={{ fontFamily: 'var(--mono)' }}
                >
                  {layoutMode === 'free' ? '松手放到当前坐标' : '拖入画布释放即可添加'}
                </div>
              </div>
            </div>
          ) : activeDraggedCard ? (
            <div
              className={`bc-card-surface bc-style-${cardStyle} bc-drag-overlay overflow-hidden w-full h-full min-h-[140px]`}
              style={
                getCardCustomBg(activeDraggedCard) && cardStyle !== 'wireframe'
                  ? { backgroundColor: getCardCustomBg(activeDraggedCard) }
                  : undefined
              }
            >
              {renderCardBody(activeDraggedCard, true, onNotify, onOpenModal)}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Mobile Bottom Dock */}
      <nav
        aria-label="移动端工作台工具栏"
        className="xl:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--bg)]/96 backdrop-blur-md border-t border-[var(--line)] px-3 py-2 flex items-center justify-around gap-1.5"
      >
        <button
          type="button"
          onClick={() => setMobileSheet((s) => (s === 'library' ? 'none' : 'library'))}
          className={`lg:hidden flex-1 inline-flex flex-col items-center justify-center gap-0.5 py-1 rounded-[8px] text-[11px] font-medium cursor-pointer ${
            mobileSheet === 'library'
              ? 'bg-[var(--btn-dark)] text-white'
              : 'text-[var(--ink-2)] hover:bg-[var(--bg-muted)]'
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          <span>卡片库</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileSheet((s) => (s === 'layers' ? 'none' : 'layers'))}
          className={`lg:hidden flex-1 inline-flex flex-col items-center justify-center gap-0.5 py-1 rounded-[8px] text-[11px] font-medium cursor-pointer ${
            mobileSheet === 'layers'
              ? 'bg-[var(--btn-dark)] text-white'
              : 'text-[var(--ink-2)] hover:bg-[var(--bg-muted)]'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>画布 ({page.cards.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileSheet((s) => (s === 'theme' ? 'none' : 'theme'))}
          className={`lg:hidden flex-1 inline-flex flex-col items-center justify-center gap-0.5 py-1 rounded-[8px] text-[11px] font-medium cursor-pointer ${
            mobileSheet === 'theme'
              ? 'bg-[var(--btn-dark)] text-white'
              : 'text-[var(--ink-2)] hover:bg-[var(--bg-muted)]'
          }`}
        >
          <Palette className="w-4 h-4" />
          <span>外观</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileSheet((s) => (s === 'inspector' ? 'none' : 'inspector'))}
          className={`flex-1 inline-flex flex-col items-center justify-center gap-0.5 py-1 rounded-[8px] text-[11px] font-medium cursor-pointer ${
            mobileSheet === 'inspector'
              ? 'bg-[var(--btn-dark)] text-white'
              : selectedCard
                ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                : 'text-[var(--ink-2)] hover:bg-[var(--bg-muted)]'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>{selectedCard ? '编辑选中卡' : '页面设置'}</span>
        </button>
      </nav>

      {/* Mobile Sheet */}
      {mobileSheet !== 'none' && (
        <div
          className="xl:hidden fixed inset-0 z-40 bg-[#131517]/40 backdrop-blur-[3px] flex items-end"
          onClick={() => setMobileSheet('none')}
        >
          <div
            className="w-full max-h-[84dvh] h-[76dvh] bg-[var(--bg)] rounded-t-[16px] border-t border-[var(--line)] shadow-[var(--shadow-lg)] overflow-hidden flex flex-col bc-rise"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-2.5 border-b border-[var(--line)] bg-[var(--bg-subtle)] flex items-center justify-between shrink-0">
              <span className="text-[12.5px] font-semibold text-[var(--ink)]">
                {mobileSheet === 'inspector'
                  ? selectedCard
                    ? '编辑卡片属性'
                    : '页面整体设置'
                  : mobileSheet === 'layers'
                    ? '画布卡片顺序'
                    : mobileSheet === 'theme'
                      ? '全维度外观定制'
                      : '添加卡片模块'}
              </span>
              <button
                type="button"
                onClick={() => setMobileSheet('none')}
                className="w-7 h-7 rounded-[6px] hover:bg-[var(--bg-muted)] grid place-items-center text-[var(--ink-2)] cursor-pointer"
                aria-label="关闭抽屉"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-hidden">
              {mobileSheet === 'inspector' ? (
                <WorkspaceInspectorPanel
                  page={page}
                  card={selectedCard}
                  onDeselect={() => onSelectCard(null)}
                  onUpdateCard={onUpdateCard}
                  onCycleCardSize={onCycleCardSize}
                  onTogglePin={onTogglePin}
                  onToggleShape={onToggleShape}
                  onDuplicateCard={onDuplicateCard}
                  onDeleteCard={(id) => {
                    onDeleteCard(id);
                    setMobileSheet('none');
                  }}
                  onChangeMeta={onChangeMeta}
                  onPatchTheme={onPatchTheme}
                  onOpenExport={() => {
                    setMobileSheet('none');
                    onOpenExport();
                  }}
                  onNotify={onNotify}
                />
              ) : (
                <WorkspaceLeftSidebar
                  activeTab={mobileSheet}
                  onChangeTab={(t) => setMobileSheet(t)}
                  page={page}
                  selectedCardId={selectedCardId}
                  disableDrag={true}
                  onAddTemplate={handleAddTemplateClick}
                  onAddCard={(c) => {
                    onInsertCardAt(c);
                    setMobileSheet('none');
                  }}
                  onSelectCard={(id) => {
                    onSelectCard(id);
                    setMobileSheet('inspector');
                  }}
                  onMoveCard={onMoveCardByDelta}
                  onDeleteCard={onDeleteCard}
                  onPatchTheme={onPatchTheme}
                  onLoadStarter={() => {
                    onLoadStarter();
                    setMobileSheet('none');
                  }}
                  onResetBlank={() => {
                    onResetBlank();
                    setMobileSheet('none');
                  }}
                  onNotify={onNotify}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
