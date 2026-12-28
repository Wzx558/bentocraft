import { useMemo, useState, type FormEvent } from 'react';
import {
  Search,
  ChevronDown,
  ChevronRight,
  Sparkles,
  ArrowUp,
  ArrowDown,
  Trash2,
  Check,
  RotateCcw,
  FilePlus2,
  Layers,
  LayoutGrid,
  Palette,
} from 'lucide-react';
import type { CardItem, PageDocument, RadiusPresetId, ThemePresetId } from '../../types/page';
import { LIBRARY_CATEGORY_GROUPS, type LibraryTemplateItem } from '../../data/cardLibrary';
import { CARD_REGISTRY, createLinkCard, SIZE_LABELS } from '../../cards/registry';
import { RADIUS_PRESETS, THEME_LIST } from '../../data/themes';
import { fetchSiteMeta } from '../../utils/metaFetcher';
import { DraggableLibraryItem } from './DraggableLibraryItem';

export type LeftSidebarTab = 'library' | 'layers' | 'theme';

interface WorkspaceLeftSidebarProps {
  activeTab: LeftSidebarTab;
  onChangeTab: (tab: LeftSidebarTab) => void;
  page: PageDocument;
  selectedCardId: string | null;
  disableDrag?: boolean;
  onAddTemplate: (item: LibraryTemplateItem) => void;
  onAddCard: (card: CardItem) => void;
  onSelectCard: (id: string) => void;
  onMoveCard: (id: string, dir: -1 | 1) => void;
  onDeleteCard: (id: string) => void;
  onChangeTheme: (preset: ThemePresetId, radius: RadiusPresetId) => void;
  onLoadStarter: () => void;
  onResetBlank: () => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

export function WorkspaceLeftSidebar({
  activeTab,
  onChangeTab,
  page,
  selectedCardId,
  disableDrag = false,
  onAddTemplate,
  onAddCard,
  onSelectCard,
  onMoveCard,
  onDeleteCard,
  onChangeTheme,
  onLoadStarter,
  onResetBlank,
  onNotify,
}: WorkspaceLeftSidebarProps) {
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [quickUrl, setQuickUrl] = useState('');
  const [fetchingUrl, setFetchingUrl] = useState(false);

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return LIBRARY_CATEGORY_GROUPS;
    return LIBRARY_CATEGORY_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q)
      ),
    })).filter((g) => g.items.length > 0);
  }, [search]);

  const toggleGroup = (id: string) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleQuickUrlSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!quickUrl.trim()) return;
    setFetchingUrl(true);
    try {
      const meta = await fetchSiteMeta(quickUrl);
      const card = createLinkCard('website');
      card.data.url = meta.url;
      card.data.title = meta.title;
      card.data.subtitle = meta.description || `点击访问 ${new URL(meta.url).hostname}`;
      card.data.icon = meta.icon;
      onAddCard(card);
      setQuickUrl('');
      onNotify(`已自动识别并添加「${meta.title}」卡片`, 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '识别失败，请检查网址格式', 'error');
    } finally {
      setFetchingUrl(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-[var(--bg)] min-w-0">
      {/* Top 3-Tab Switcher */}
      <div className="p-2.5 border-b border-[var(--line)] bg-[var(--bg-subtle)] shrink-0">
        <div className="grid grid-cols-3 gap-0.5 p-0.5 rounded-[8px] bg-[var(--bg-muted)] border border-[var(--line)]">
          <button
            type="button"
            onClick={() => onChangeTab('library')}
            className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-[6px] text-[12px] font-medium transition cursor-pointer ${
              activeTab === 'library'
                ? 'bg-[var(--bg)] text-[var(--ink)] font-semibold shadow-[var(--shadow-xs)]'
                : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>卡片库</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeTab('layers')}
            className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-[6px] text-[12px] font-medium transition cursor-pointer ${
              activeTab === 'layers'
                ? 'bg-[var(--bg)] text-[var(--ink)] font-semibold shadow-[var(--shadow-xs)]'
                : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>画布</span>
            <span
              className="text-[10px] px-1 rounded-[4px] bg-[var(--bg-muted)] text-[var(--ink-2)]"
              style={{ fontFamily: 'var(--mono)' }}
            >
              {page.cards.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChangeTab('theme')}
            className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-[6px] text-[12px] font-medium transition cursor-pointer ${
              activeTab === 'theme'
                ? 'bg-[var(--bg)] text-[var(--ink)] font-semibold shadow-[var(--shadow-xs)]'
                : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>外观</span>
          </button>
        </div>
      </div>

      {/* TAB 1: Categorized Card Library */}
      {activeTab === 'library' && (
        <>
          {/* Search Input */}
          <div className="px-3 pt-3 pb-2 shrink-0">
            <div className="flex items-center gap-2 h-[34px] px-2.5 rounded-[8px] border border-[var(--line)] bg-[var(--bg-subtle)] focus-within:bg-[var(--bg)] focus-within:border-[var(--accent)] focus-within:ring-3 focus-within:ring-[var(--accent-soft)] transition">
              <Search className="w-3.5 h-3.5 text-[var(--ink-3)] shrink-0" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜小红书、微信、名片、网址…"
                aria-label="搜索左侧卡片库"
                className="flex-1 h-full bg-transparent text-[12.5px] text-[var(--ink)] placeholder:text-[var(--ink-3)] outline-none min-w-0"
              />
            </div>
            <p className="text-[11px] text-[var(--ink-3)] mt-1.5 px-0.5">
              {disableDrag
                ? '点击任意卡片直接添加到画布'
                : '点一下直接加入，或直接拖进右侧画布'}
            </p>
          </div>

          {/* Scrollable Categorized Groups */}
          <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-4">
            {filteredGroups.length === 0 ? (
              <div className="py-10 text-center text-[12.5px] text-[var(--ink-3)]">
                没有找到匹配的卡片模块
              </div>
            ) : (
              filteredGroups.map((group) => {
                const isCollapsed = Boolean(collapsed[group.id]) && !search.trim();
                return (
                  <div key={group.id} className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.id)}
                      className="w-full flex items-center justify-between gap-2 px-1 py-1 text-left group cursor-pointer"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        {isCollapsed ? (
                          <ChevronRight className="w-3.5 h-3.5 text-[var(--ink-3)] shrink-0" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-[var(--ink-3)] shrink-0" />
                        )}
                        <span
                          className="text-[10.5px] font-semibold text-[var(--accent)]"
                          style={{ fontFamily: 'var(--mono)' }}
                        >
                          {group.code}
                        </span>
                        <span className="text-[12px] font-semibold text-[var(--ink)] truncate">
                          {group.title}
                        </span>
                      </div>
                      <span
                        className="text-[10.5px] text-[var(--ink-3)] shrink-0"
                        style={{ fontFamily: 'var(--mono)' }}
                      >
                        {group.items.length}
                      </span>
                    </button>

                    {!isCollapsed && (
                      <div className="space-y-1.5">
                        {group.items.map((item) => (
                          <DraggableLibraryItem
                            key={item.id}
                            item={item}
                            disableDrag={disableDrag}
                            onClickAdd={onAddTemplate}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Pinned Bottom Quick URL-to-Card Recognizer */}
          <form
            onSubmit={handleQuickUrlSubmit}
            className="p-3 border-t border-[var(--line)] bg-[var(--bg-subtle)] shrink-0 space-y-1.5"
          >
            <div
              className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[var(--ink-3)]"
              style={{ fontFamily: 'var(--mono)' }}
            >
              <Sparkles className="w-3 h-3 text-[var(--accent)]" />
              <span>粘贴网址秒变卡片</span>
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={quickUrl}
                onChange={(e) => setQuickUrl(e.target.value)}
                placeholder="https://..."
                aria-label="粘贴网址自动生成卡片"
                className="flex-1 min-w-0 h-[32px] px-2.5 rounded-[7px] border border-[var(--line)] bg-[var(--bg)] text-[12px] text-[var(--ink)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-soft)]"
              />
              <button
                type="submit"
                disabled={fetchingUrl}
                className="bc-btn-dark !min-h-[32px] !px-2.5 !text-[11.5px] shrink-0 cursor-pointer"
              >
                {fetchingUrl ? '识别中' : '添加'}
              </button>
            </div>
          </form>
        </>
      )}

      {/* TAB 2: Active Canvas Layers / Outline */}
      {activeTab === 'layers' && (
        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11.5px] font-semibold text-[var(--ink-2)]">
              画布卡片顺序（共 {page.cards.length} 张）
            </span>
          </div>

          {page.cards.length === 0 ? (
            <div className="py-10 text-center text-[12.5px] text-[var(--ink-3)] border border-dashed border-[var(--line-strong)] rounded-[10px] p-4">
              画布还是空的，切回「卡片库」挑几张卡片放进来吧。
            </div>
          ) : (
            <div className="space-y-1">
              {page.cards.map((card, idx) => {
                const selected = selectedCardId === card.id;
                const meta = CARD_REGISTRY[card.type];
                const title =
                  card.type === 'profile'
                    ? card.data.name || '个人名片'
                    : card.data.title || meta.name;
                const badgeColor =
                  card.type === 'profile' || card.type === 'link'
                    ? card.data.accentColor || meta.color
                    : meta.color;
                const monogram =
                  card.type === 'link'
                    ? (card.data.iconEmoji || 'LN').slice(0, 3).toUpperCase()
                    : meta.monogram;

                return (
                  <div
                    key={card.id}
                    onClick={() => onSelectCard(card.id)}
                    className={`group flex items-center gap-2 px-2 py-2 rounded-[8px] border transition cursor-pointer ${
                      selected
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-transparent hover:border-[var(--line)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <span
                      className="bc-monogram w-6 h-6 text-[9px] rounded-[5px] shrink-0"
                      style={{ backgroundColor: badgeColor }}
                    >
                      {monogram}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="text-[12.5px] font-medium text-[var(--ink)] truncate">
                        {title}
                      </div>
                      <div
                        className="text-[10.5px] text-[var(--ink-3)]"
                        style={{ fontFamily: 'var(--mono)' }}
                      >
                        {SIZE_LABELS[card.size]} · #{idx + 1}
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => onMoveCard(card.id, -1)}
                        title="上移"
                        className="w-6 h-6 rounded-[5px] hover:bg-[var(--bg-muted)] disabled:opacity-30 grid place-items-center text-[var(--ink-2)] cursor-pointer"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === page.cards.length - 1}
                        onClick={() => onMoveCard(card.id, 1)}
                        title="下移"
                        className="w-6 h-6 rounded-[5px] hover:bg-[var(--bg-muted)] disabled:opacity-30 grid place-items-center text-[var(--ink-2)] cursor-pointer"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCard(card.id)}
                        title="删除"
                        className="w-6 h-6 rounded-[5px] hover:bg-[var(--stretch-bg)] text-[var(--ink-3)] hover:text-[var(--stretch-fg)] grid place-items-center cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-auto pt-3 border-t border-[var(--line)] grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={onLoadStarter}
              className="bc-btn-outline !min-h-[32px] !text-[11.5px] !px-2 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              示范模板
            </button>
            <button
              type="button"
              onClick={onResetBlank}
              className="bc-btn-outline !min-h-[32px] !text-[11.5px] !px-2 hover:!text-[var(--stretch-fg)] hover:!border-[var(--stretch-border)] cursor-pointer"
            >
              <FilePlus2 className="w-3 h-3" />
              清空画布
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: Appearance & Themes */}
      {activeTab === 'theme' && (
        <div className="flex-1 overflow-y-auto p-3.5 space-y-5">
          <div>
            <div className="text-[11.5px] font-semibold text-[var(--ink-2)] mb-2">
              整站视觉主题
            </div>
            <div className="space-y-1.5">
              {THEME_LIST.map((theme) => {
                const active = page.theme.preset === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onChangeTheme(theme.id, page.theme.radius)}
                    className={`w-full flex items-center justify-between gap-2 p-2.5 rounded-[8px] border text-left transition cursor-pointer ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--line)] bg-[var(--bg)] hover:border-[var(--line-strong)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[12.5px] font-semibold text-[var(--ink)]">
                          {theme.name}
                        </span>
                        {active && <Check className="w-3.5 h-3.5 text-[var(--accent)]" />}
                      </div>
                      <span className="block text-[11px] text-[var(--ink-3)] truncate">
                        {theme.tagline}
                      </span>
                    </div>
                    <div className="flex -space-x-1 shrink-0">
                      {theme.previewSwatches.map((hex, i) => (
                        <span
                          key={i}
                          className="w-4 h-4 rounded-full border border-black/15"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-[11.5px] font-semibold text-[var(--ink-2)] mb-2">
              卡片圆角大小
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(Object.keys(RADIUS_PRESETS) as RadiusPresetId[]).map((rid) => {
                const active = page.theme.radius === rid;
                return (
                  <button
                    key={rid}
                    type="button"
                    onClick={() => onChangeTheme(page.theme.preset, rid)}
                    className={`py-2 px-2 rounded-[7px] border text-[11.5px] font-medium transition cursor-pointer ${
                      active
                        ? 'border-[var(--btn-dark)] bg-[var(--btn-dark)] text-white'
                        : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-2)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <div>{RADIUS_PRESETS[rid].label}</div>
                    <div
                      className={`text-[10px] mt-0.5 ${active ? 'text-white/75' : 'text-[var(--ink-3)]'}`}
                      style={{ fontFamily: 'var(--mono)' }}
                    >
                      {RADIUS_PRESETS[rid].code}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--line)] space-y-2">
            <div className="text-[11.5px] font-semibold text-[var(--ink-2)]">快捷模板</div>
            <button
              type="button"
              onClick={onLoadStarter}
              className="bc-btn-outline w-full !min-h-[34px] !text-[12px] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              恢复示范个人主页
            </button>
            <button
              type="button"
              onClick={onResetBlank}
              className="bc-btn-outline w-full !min-h-[34px] !text-[12px] hover:!text-[var(--stretch-fg)] hover:!border-[var(--stretch-border)] cursor-pointer"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              清空画布从零开始
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
