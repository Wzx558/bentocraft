import { useState, type CSSProperties, type FormEvent } from 'react';
import {
  ArrowRight,
  Eye,
  Pencil,
  Smartphone,
  Monitor,
  Undo2,
  Palette,
  Download,
  ShieldCheck,
  Maximize2,
  Sparkles,
  Plus,
} from 'lucide-react';
import type {
  CardItem,
  CardShape,
  CardSize,
  PageDocument,
  PageTheme,
  PreviewModalPayload,
} from '../types/page';
import { PLATFORM_PRESETS } from '../data/platforms';
import {
  CARD_REGISTRY,
  createImageCard,
  createLinkCard,
  createNoteCard,
  createProfileCard,
  createQrCodeCard,
  createSectionCard,
  createSpacerCard,
  SIZE_LABELS,
} from '../cards/registry';
import { fetchSiteMeta } from '../utils/metaFetcher';
import { BentoGrid } from './BentoGrid';

interface StudioStageProps {
  page: PageDocument;
  themeCssVars: CSSProperties;
  isPreview: boolean;
  isMobileViewport: boolean;
  selectedCardId: string | null;
  canUndo: boolean;
  onTogglePreview: (next: boolean) => void;
  onToggleMobileViewport: () => void;
  onEnterWorkspace: () => void;
  onEnterFullscreenPreview: () => void;
  onSelectCard: (id: string | null) => void;
  onReorder: (activeId: string, overId: string) => void;
  onCycleSize: (id: string, nextSize: CardSize) => void;
  onCommitGeometry: (id: string, rect: { x: number; y: number; w: number; h: number }) => void;
  onTogglePin: (id: string) => void;
  onToggleShape: (id: string, shape: CardShape) => void;
  onPatchTheme: (partial: Partial<PageTheme>) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onAddCard: (card: CardItem) => void;
  onUndo: () => void;
  onOpenAddModal: () => void;
  onOpenThemeModal: () => void;
  onOpenExportModal: () => void;
  onOpenCommand: () => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
  onOpenModal: (payload: PreviewModalPayload) => void;
}

const SIDEBAR_QUICK_PLATFORMS = ['xiaohongshu', 'wechat', 'bilibili', 'github', 'email', 'website'];

export function StudioStage({
  page,
  themeCssVars,
  isPreview,
  isMobileViewport,
  selectedCardId,
  canUndo,
  onTogglePreview,
  onToggleMobileViewport,
  onEnterWorkspace,
  onEnterFullscreenPreview,
  onSelectCard,
  onReorder,
  onCycleSize,
  onCommitGeometry,
  onTogglePin,
  onToggleShape,
  onPatchTheme,
  onDuplicate,
  onDelete,
  onAddCard,
  onUndo,
  onOpenAddModal,
  onOpenThemeModal,
  onOpenExportModal,
  onOpenCommand,
  onNotify,
  onOpenModal,
}: StudioStageProps) {
  const [quickInput, setQuickInput] = useState('');
  const [recognizing, setRecognizing] = useState(false);

  const handleHeroQuickAdd = async (e: FormEvent) => {
    e.preventDefault();
    const raw = quickInput.trim();
    if (!raw) {
      onOpenCommand();
      return;
    }

    // Match platform keyword first
    const matched = PLATFORM_PRESETS.find(
      (p) =>
        p.label.toLowerCase().includes(raw.toLowerCase()) ||
        p.id.toLowerCase() === raw.toLowerCase() ||
        p.enName.toLowerCase().includes(raw.toLowerCase())
    );
    if (matched && !raw.includes('.')) {
      onAddCard(createLinkCard(matched.id));
      setQuickInput('');
      return;
    }

    // Otherwise treat as URL and auto-fetch metadata!
    setRecognizing(true);
    try {
      const meta = await fetchSiteMeta(raw);
      const card = createLinkCard('website');
      card.data.url = meta.url;
      card.data.title = meta.title;
      card.data.subtitle = meta.description || `点击访问 ${new URL(meta.url).hostname}`;
      card.data.icon = meta.icon;
      onAddCard(card);
      setQuickInput('');
      onNotify(`已自动识别并添加「${meta.title}」卡片`, 'success');
    } catch {
      onOpenCommand();
    } finally {
      setRecognizing(false);
    }
  };

  return (
    <section id="studio" className="bc-band pt-[var(--nav)]">
      <div className="bc-wrap bc-rail relative py-11 sm:py-14 overflow-hidden">
        <div className="bc-hero-grid-bg" aria-hidden="true" />

        {/* 1. Centered Declaration Hero */}
        <div className="relative z-10 max-w-[780px] mx-auto text-center">
          <a
            href="#catalog"
            className="bc-rise inline-flex items-center gap-2 text-[12.5px] font-medium bg-[var(--bg)] border border-[var(--line)] hover:border-[var(--line-strong)] py-1 pr-3 pl-1.5 rounded-full text-[var(--ink-2)] hover:text-[var(--ink)] shadow-[var(--shadow-xs)] transition"
          >
            <span
              className="px-2 py-[3px] rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[10.5px] font-semibold leading-none"
              style={{ fontFamily: 'var(--mono)' }}
            >
              OPEN V1
            </span>
            <span>零代码模块化个人主页搭建器 · 拖拽即所见</span>
            <ArrowRight className="w-3.5 h-3.5 text-[var(--ink-3)]" />
          </a>

          <h1 className="bc-rise-delay-1 text-[clamp(30px,4.4vw,52px)] font-semibold leading-[1.1] tracking-[-0.04em] text-[var(--ink)] mt-5 mb-3.5 [text-wrap:balance]">
            个人主页，拼出你的样子。
          </h1>

          <p className="bc-rise-delay-2 text-[15.5px] sm:text-[16px] leading-[1.62] text-[var(--ink-2)] max-w-[600px] mx-auto">
            面向不懂代码、不熟 AI 的普通人。拖拽卡片自由排版，粘贴网址自动抓图标，支持{' '}
            <strong className="font-semibold text-[var(--ink)]">单文件 HTML 导出</strong>、
            <strong className="font-semibold text-[var(--ink)]">PWA 离线安装</strong> 与 Cloudflare 云端发布。
          </p>

          {/* Hero Primary CTA + Quick Metrics */}
          <div className="bc-rise-delay-2 max-w-[590px] mx-auto mt-6">
            <div className="flex items-center justify-center gap-2.5 flex-wrap mb-4">
              <a
                href="/studio"
                onClick={(e) => {
                  e.preventDefault();
                  onEnterWorkspace();
                }}
                className="bc-btn-dark !min-h-[42px] !px-5 !text-[14px] cursor-pointer"
              >
                <span>进入独立工作台开始搭建</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={onOpenExportModal}
                className="bc-btn-outline !min-h-[42px] !px-4 !text-[13.5px] cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>导出当前示例网页</span>
              </button>
            </div>

            <form
              onSubmit={handleHeroQuickAdd}
              className="flex items-center h-[44px] pl-3.5 pr-1.5 gap-2.5 bg-[var(--bg)] border border-[var(--line-strong)] rounded-[10px] shadow-[var(--shadow-sm)] focus-within:border-[var(--accent)] focus-within:ring-3 focus-within:ring-[var(--accent-soft)] transition"
            >
              <Sparkles className="w-4 h-4 text-[var(--ink-3)] shrink-0" />
              <input
                type="text"
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder="或直接粘贴任意网址，自动生成卡片进入画布…"
                aria-label="快速输入网址或平台名称生成卡片"
                className="flex-1 h-full bg-transparent text-[13px] text-[var(--ink)] placeholder:text-[var(--ink-3)] outline-none min-w-0"
              />
              <button
                type="submit"
                disabled={recognizing}
                className="bc-btn-outline !min-h-[32px] !px-3 !rounded-[7px] !text-[12.5px] shrink-0 cursor-pointer"
              >
                <span>{recognizing ? '识别中…' : '试一试'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="flex items-center justify-center flex-wrap gap-2 mt-3.5 text-[12px] text-[var(--ink-2)]">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[5px] bg-[var(--bg-subtle)] border border-[var(--line)]">
                <i className="bc-live-pulse" aria-hidden="true" />
                <b className="text-[var(--ink)] font-semibold" style={{ fontFamily: 'var(--mono)' }}>
                  LOCAL-FIRST
                </b>{' '}
                自动保存
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[5px] bg-[var(--bg-subtle)] border border-[var(--line)]">
                <b className="text-[var(--ink)] font-semibold" style={{ fontFamily: 'var(--mono)' }}>
                  14+
                </b>{' '}
                常用社交与链接预设
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[5px] bg-[var(--bg-subtle)] border border-[var(--line)]">
                <b className="text-[var(--ink)] font-semibold" style={{ fontFamily: 'var(--mono)' }}>
                  PWA
                </b>{' '}
                手机电脑一键安装
              </span>
            </div>
          </div>
        </div>

        {/* 2. Full-Width Interactive Attio Workspace Stage */}
        <section
          aria-label="实时交互式拖拽个人主页工作台"
          className="bc-rise-delay-3 relative z-10 mt-9 bg-[var(--bg)] border border-[var(--line)] rounded-[16px] shadow-[var(--shadow-lg)] overflow-hidden"
        >
          {/* Window Chrome */}
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[var(--bg-subtle)] border-b border-[var(--line)]">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                <i className="block w-2 h-2 rounded-full bg-[var(--line-strong)]" />
                <i className="block w-2 h-2 rounded-full bg-[var(--line-strong)]" />
                <i className="block w-2 h-2 rounded-full bg-[var(--line-strong)]" />
              </span>
              <span
                className="text-[11px] font-medium text-[var(--ink-3)] truncate"
                style={{ fontFamily: 'var(--mono)' }}
              >
                bentocraft / {page.meta.pageTitle || 'my-homepage'}
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span
                className="hidden sm:inline-flex items-center px-2 py-[3px] rounded-full text-[10.5px] font-medium bg-[var(--fit-bg)] text-[var(--fit-fg)] border border-[var(--fit-border)]"
                style={{ fontFamily: 'var(--mono)' }}
              >
                LIVE PREVIEW
              </span>
              <a
                href="/studio"
                onClick={(e) => {
                  e.preventDefault();
                  onEnterWorkspace();
                }}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)] whitespace-nowrap cursor-pointer"
              >
                <span>打开独立工作台 ↗</span>
              </a>
              <button
                type="button"
                onClick={onEnterFullscreenPreview}
                className="hidden sm:inline-flex items-center gap-1 text-[12px] font-medium text-[var(--ink-2)] hover:text-[var(--ink)] whitespace-nowrap cursor-pointer"
              >
                <Maximize2 className="w-3 h-3" />
                <span>全屏预览</span>
              </button>
            </div>
          </div>

          {/* Stage Split Body: Left Sidebar + Right Live Canvas */}
          <div className="grid grid-cols-1 lg:grid-cols-[216px_minmax(0,1fr)] min-h-[540px]">
            {/* Left Workspace Sidebar */}
            <aside
              aria-label="工作台工具与卡片快捷栏"
              className="bg-[var(--bg-subtle)] border-b lg:border-b-0 lg:border-r border-[var(--line)] p-3 flex flex-col gap-4 min-w-0 max-w-full"
            >
              {/* Mode Selector */}
              <div className="flex lg:flex-col gap-1 overflow-x-auto max-w-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <span
                  className="hidden lg:block text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-3)] px-2 pb-1"
                  style={{ fontFamily: 'var(--mono)' }}
                >
                  画布模式
                </span>
                <button
                  type="button"
                  onClick={() => onTogglePreview(false)}
                  aria-pressed={!isPreview}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-[7px] text-[12.5px] whitespace-nowrap shrink-0 lg:w-full transition cursor-pointer ${
                    !isPreview
                      ? 'bg-[var(--bg)] text-[var(--ink)] font-semibold border border-[var(--line)] shadow-[var(--shadow-xs)]'
                      : 'text-[var(--ink-2)] hover:bg-[var(--bg-muted)] font-medium'
                  }`}
                >
                  <Pencil className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>拖拽编辑模式</span>
                </button>
                <button
                  type="button"
                  onClick={() => onTogglePreview(true)}
                  aria-pressed={isPreview}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-[7px] text-[12.5px] whitespace-nowrap shrink-0 lg:w-full transition cursor-pointer ${
                    isPreview
                      ? 'bg-[var(--bg)] text-[var(--ink)] font-semibold border border-[var(--line)] shadow-[var(--shadow-xs)]'
                      : 'text-[var(--ink-2)] hover:bg-[var(--bg-muted)] font-medium'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5 text-[var(--fit-dot)]" />
                  <span>访客交互预览</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleMobileViewport}
                  aria-pressed={isMobileViewport}
                  className={`hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-[7px] text-[12.5px] whitespace-nowrap shrink-0 lg:w-full transition cursor-pointer ${
                    isMobileViewport
                      ? 'bg-[var(--bg)] text-[var(--ink)] font-semibold border border-[var(--line)] shadow-[var(--shadow-xs)]'
                      : 'text-[var(--ink-2)] hover:bg-[var(--bg-muted)] font-medium'
                  }`}
                >
                  {isMobileViewport ? (
                    <Smartphone className="w-3.5 h-3.5 text-[var(--accent)]" />
                  ) : (
                    <Monitor className="w-3.5 h-3.5 text-[var(--ink-3)]" />
                  )}
                  <span>{isMobileViewport ? '手机宽度预览中' : '切换手机宽度'}</span>
                </button>
              </div>

              {/* Quick Insert Modules */}
              <div className="flex lg:flex-col gap-1 overflow-x-auto max-w-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <span
                  className="hidden lg:block text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-3)] px-2 pb-1"
                  style={{ fontFamily: 'var(--mono)' }}
                >
                  一键插入卡片
                </span>
                <button
                  type="button"
                  onClick={() => onAddCard(createProfileCard())}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-[7px] text-[12.5px] font-medium text-[var(--ink-2)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink)] whitespace-nowrap shrink-0 lg:w-full transition cursor-pointer"
                >
                  <span className="bc-monogram w-[18px] h-[18px] text-[8.5px] rounded-[4px] bg-[#141517]">
                    ID
                  </span>
                  <span className="truncate">个人名片卡</span>
                  <Plus className="w-3 h-3 ml-auto text-[var(--ink-3)] hidden lg:block" />
                </button>

                <button
                  type="button"
                  onClick={() => onAddCard(createSectionCard())}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-[7px] text-[12.5px] font-medium text-[var(--ink-2)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink)] whitespace-nowrap shrink-0 lg:w-full transition cursor-pointer"
                >
                  <span className="bc-monogram w-[18px] h-[18px] text-[8.5px] rounded-[4px] bg-[#525866]">
                    HD
                  </span>
                  <span className="truncate">分组标题条</span>
                  <Plus className="w-3 h-3 ml-auto text-[var(--ink-3)] hidden lg:block" />
                </button>

                <button
                  type="button"
                  onClick={() => onAddCard(createImageCard())}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-[7px] text-[12.5px] font-medium text-[var(--ink-2)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink)] whitespace-nowrap shrink-0 lg:w-full transition cursor-pointer"
                >
                  <span className="bc-monogram w-[18px] h-[18px] text-[7.5px] rounded-[4px] bg-[#0f766e]">
                    IMG
                  </span>
                  <span className="truncate">图片作品卡</span>
                  <Plus className="w-3 h-3 ml-auto text-[var(--ink-3)] hidden lg:block" />
                </button>

                <button
                  type="button"
                  onClick={() => onAddCard(createNoteCard())}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-[7px] text-[12.5px] font-medium text-[var(--ink-2)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink)] whitespace-nowrap shrink-0 lg:w-full transition cursor-pointer"
                >
                  <span className="bc-monogram w-[18px] h-[18px] text-[8.5px] rounded-[4px] bg-[#8e6f3e]">
                    NT
                  </span>
                  <span className="truncate">文字便签卡</span>
                  <Plus className="w-3 h-3 ml-auto text-[var(--ink-3)] hidden lg:block" />
                </button>

                <button
                  type="button"
                  onClick={() => onAddCard(createQrCodeCard())}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-[7px] text-[12.5px] font-medium text-[var(--ink-2)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink)] whitespace-nowrap shrink-0 lg:w-full transition cursor-pointer"
                >
                  <span className="bc-monogram w-[18px] h-[18px] text-[8.5px] rounded-[4px] bg-[#0e8345]">
                    QR
                  </span>
                  <span className="truncate">二维码弹窗</span>
                  <Plus className="w-3 h-3 ml-auto text-[var(--ink-3)] hidden lg:block" />
                </button>

                <button
                  type="button"
                  onClick={() => onAddCard(createSpacerCard())}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-[7px] text-[12.5px] font-medium text-[var(--ink-2)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink)] whitespace-nowrap shrink-0 lg:w-full transition cursor-pointer"
                >
                  <span className="bc-monogram w-[18px] h-[18px] text-[8.5px] rounded-[4px] bg-[#868c98]">
                    SP
                  </span>
                  <span className="truncate">空白留白卡</span>
                  <Plus className="w-3 h-3 ml-auto text-[var(--ink-3)] hidden lg:block" />
                </button>

                {SIDEBAR_QUICK_PLATFORMS.map((pid) => {
                  const preset = PLATFORM_PRESETS.find((p) => p.id === pid);
                  if (!preset) return null;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onAddCard(createLinkCard(preset.id))}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-[7px] text-[12.5px] font-medium text-[var(--ink-2)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink)] whitespace-nowrap shrink-0 lg:w-full transition cursor-pointer"
                    >
                      <span
                        className="bc-monogram w-[18px] h-[18px] text-[8.5px] rounded-[4px]"
                        style={{ backgroundColor: preset.accentColor }}
                      >
                        {preset.monogram}
                      </span>
                      <span className="truncate">{preset.label}</span>
                      <Plus className="w-3 h-3 ml-auto text-[var(--ink-3)] hidden lg:block" />
                    </button>
                  );
                })}
              </div>

              {/* Active Cards Outline (Desktop) */}
              <div className="hidden lg:flex flex-col gap-1 pt-2 border-t border-[var(--line)]">
                <span
                  className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-3)] px-2 pb-1 flex items-center justify-between"
                  style={{ fontFamily: 'var(--mono)' }}
                >
                  <span>当前画布卡片</span>
                  <span>{page.cards.length}</span>
                </span>
                <div className="flex flex-col gap-0.5 max-h-[210px] overflow-y-auto pr-0.5">
                  {page.cards.map((card) => {
                    const active = selectedCardId === card.id;
                    const label =
                      card.type === 'profile'
                        ? card.data.name || '个人名片'
                        : card.type === 'spacer'
                          ? card.data.label || '空白留白'
                          : card.data.title || CARD_REGISTRY[card.type].name;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => {
                          if (isPreview) onTogglePreview(false);
                          onSelectCard(card.id);
                        }}
                        className={`flex items-center justify-between gap-2 px-2 py-1 rounded-[6px] text-[12px] text-left transition cursor-pointer ${
                          active
                            ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                            : 'text-[var(--ink-2)] hover:bg-[var(--bg-muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        <span className="truncate">{label}</span>
                        <small
                          className="text-[10px] text-[var(--ink-3)] shrink-0"
                          style={{ fontFamily: 'var(--mono)' }}
                        >
                          {SIZE_LABELS[card.size]}
                        </small>
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>

            {/* Right Main Canvas Area */}
            <div className="flex flex-col min-w-0 bg-[var(--bg)]">
              {/* Stage Toolbar */}
              <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-[var(--line)] flex-wrap">
                <div className="min-w-0">
                  <strong className="block text-[14px] font-semibold text-[var(--ink)] truncate">
                    {page.meta.pageTitle || '我的个人主页'}
                  </strong>
                  <span className="block text-[12px] text-[var(--ink-3)] mt-0.5">
                    {isPreview
                      ? '当前为访客预览态：可直接测试点击链接或复制微信号'
                      : '点击任意卡片编辑内容 · 按住卡片拖动即可自由换位'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {!isPreview && canUndo && (
                    <button
                      type="button"
                      onClick={onUndo}
                      title="撤销上一步 (⌘Z)"
                      className="bc-btn-outline !min-h-[30px] !px-2.5 !text-[12px] cursor-pointer"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      <span>撤销</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      onPatchTheme({
                        layoutMode: (page.theme.layoutMode || 'grid') === 'free' ? 'grid' : 'free',
                      })
                    }
                    className="bc-btn-outline !min-h-[30px] !px-2.5 !text-[12px] cursor-pointer"
                  >
                    <span>
                      {(page.theme.layoutMode || 'grid') === 'free' ? '切回网格' : '自由画布'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenThemeModal}
                    className="bc-btn-outline !min-h-[30px] !px-2.5 !text-[12px] cursor-pointer"
                  >
                    <Palette className="w-3.5 h-3.5 text-[var(--accent)]" />
                    <span>外观材质</span>
                  </button>

                  {!isPreview && (
                    <button
                      type="button"
                      onClick={onOpenAddModal}
                      className="bc-btn-outline !min-h-[30px] !px-2.5 !text-[12px] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>更多卡片</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onOpenExportModal}
                    className="bc-btn-dark !min-h-[30px] !px-3 !text-[12px] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>导出 / 发布</span>
                  </button>
                </div>
              </div>

              {/* Live Themed Canvas */}
              <div className="bc-canvas-theme flex-1 p-4 sm:p-6" style={themeCssVars}>
                <BentoGrid
                  cards={page.cards}
                  layoutMode={page.theme.layoutMode || 'grid'}
                  cardStyle={page.theme.cardStyle || 'solid'}
                  hoverEffect={page.theme.hoverEffect || 'lift'}
                  isPreview={isPreview}
                  isMobileViewport={isMobileViewport}
                  selectedCardId={selectedCardId}
                  onSelectCard={onSelectCard}
                  onReorder={onReorder}
                  onCycleSize={onCycleSize}
                  onCommitGeometry={onCommitGeometry}
                  onTogglePin={onTogglePin}
                  onToggleShape={onToggleShape}
                  onDuplicate={onDuplicate}
                  onDelete={onDelete}
                  onOpenAddModal={onOpenAddModal}
                  onNotify={onNotify}
                  onOpenModal={onOpenModal}
                />
              </div>

              {/* Stage Footer */}
              <div className="mt-auto flex items-center justify-between gap-3 px-4 sm:px-5 py-2.5 bg-[var(--bg-subtle)] border-t border-[var(--line)] text-[12px] text-[var(--ink-3)] flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-[var(--ink-2)] font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                  所有修改实时保存在本机，随时一键导出独立 HTML 网页
                </span>
                <button
                  type="button"
                  onClick={onOpenCommand}
                  className="text-[12.5px] font-medium text-[var(--accent)] hover:text-[var(--accent-hover)] cursor-pointer"
                >
                  按 ⌘K 检索全部卡片与主题 →
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}
