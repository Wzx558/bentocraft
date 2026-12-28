import { ArrowLeft, Copy, Trash2, Download, FileCode2, SlidersHorizontal } from 'lucide-react';
import type { CardItem, CardSize, PageDocument, RadiusPresetId, ThemePresetId } from '../../types/page';
import { CARD_REGISTRY } from '../../cards/registry';
import { ProfileEditor } from '../../cards/profile/ProfileEditor';
import { LinkEditor } from '../../cards/link/LinkEditor';
import { SectionEditor } from '../../cards/section/SectionEditor';
import { RADIUS_PRESETS, THEME_LIST } from '../../data/themes';
import { downloadStandaloneHtml } from '../../utils/htmlExporter';

interface WorkspaceInspectorPanelProps {
  page: PageDocument;
  card: CardItem | null;
  onDeselect: () => void;
  onUpdateCard: (next: CardItem) => void;
  onDuplicateCard: (id: string) => void;
  onDeleteCard: (id: string) => void;
  onChangeMeta: (meta: PageDocument['meta']) => void;
  onChangeTheme: (preset: ThemePresetId, radius: RadiusPresetId) => void;
  onOpenExport: () => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

const INPUT_CLS =
  'w-full px-3 py-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-[13px] shadow-[var(--shadow-xs)] focus:outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)] transition';

export function WorkspaceInspectorPanel({
  page,
  card,
  onDeselect,
  onUpdateCard,
  onDuplicateCard,
  onDeleteCard,
  onChangeMeta,
  onChangeTheme,
  onOpenExport,
  onNotify,
}: WorkspaceInspectorPanelProps) {
  if (!card) {
    return (
      <div className="h-full flex flex-col bg-[var(--bg)] min-w-0">
        <div className="px-4 py-3 border-b border-[var(--line)] bg-[var(--bg-subtle)] flex items-center gap-2.5 shrink-0">
          <span className="w-7 h-7 rounded-[6px] bg-[var(--bg-muted)] border border-[var(--line)] grid place-items-center text-[var(--ink)]">
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </span>
          <div className="min-w-0">
            <h3 className="text-[13px] font-semibold text-[var(--ink)]">页面整体设置</h3>
            <p className="text-[10.5px] text-[var(--ink-3)]" style={{ fontFamily: 'var(--mono)' }}>
              PAGE SETTINGS · {page.cards.length} CARDS
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          <div className="p-3 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--line)] text-[12px] text-[var(--ink-2)] leading-[1.55]">
            点击画布上的任意卡片，这里就会立刻切换为该卡片的专属编辑面板；未选中卡片时可配置页面整体信息。
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
                网页标题（浏览器标签栏显示）
              </label>
              <input
                type="text"
                value={page.meta.pageTitle}
                maxLength={60}
                onChange={(e) => onChangeMeta({ ...page.meta, pageTitle: e.target.value })}
                placeholder="例如：陈叙 · 个人主页"
                className={INPUT_CLS}
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
                页面底部署名（可留空）
              </label>
              <input
                type="text"
                value={page.meta.footerText}
                maxLength={80}
                onChange={(e) => onChangeMeta({ ...page.meta, footerText: e.target.value })}
                placeholder="Built with BentoCraft"
                className={INPUT_CLS}
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--line)] space-y-3">
            <div className="text-[11.5px] font-semibold text-[var(--ink-2)]">快速切换主题</div>
            <div className="grid grid-cols-1 gap-1.5">
              {THEME_LIST.map((theme) => {
                const active = page.theme.preset === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onChangeTheme(theme.id, page.theme.radius)}
                    className={`flex items-center justify-between px-2.5 py-2 rounded-[8px] border text-left transition cursor-pointer ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <span className="text-[12.5px] font-medium text-[var(--ink)]">
                      {theme.name}
                    </span>
                    <div className="flex -space-x-1">
                      {theme.previewSwatches.map((hex, i) => (
                        <span
                          key={i}
                          className="w-3.5 h-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--line)] space-y-2">
            <div className="text-[11.5px] font-semibold text-[var(--ink-2)]">圆角比例</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(Object.keys(RADIUS_PRESETS) as RadiusPresetId[]).map((rid) => {
                const active = page.theme.radius === rid;
                return (
                  <button
                    key={rid}
                    type="button"
                    onClick={() => onChangeTheme(page.theme.preset, rid)}
                    className={`py-1.5 px-2 rounded-[7px] border text-[11.5px] font-medium transition cursor-pointer ${
                      active
                        ? 'border-[var(--btn-dark)] bg-[var(--btn-dark)] text-white'
                        : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-2)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    {RADIUS_PRESETS[rid].code}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="p-3.5 border-t border-[var(--line)] bg-[var(--bg-subtle)] space-y-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              downloadStandaloneHtml(page);
              onNotify('独立个人网页 (.html) 已下载', 'success');
            }}
            className="bc-btn-dark w-full !min-h-[36px] !text-[12.5px] cursor-pointer"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>导出独立网页 (.html)</span>
          </button>
          <button
            type="button"
            onClick={onOpenExport}
            className="bc-btn-outline w-full !min-h-[34px] !text-[12px] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>云端发布 / JSON 备份</span>
          </button>
        </div>
      </div>
    );
  }

  const meta = CARD_REGISTRY[card.type];
  const handleSizeChange = (size: CardSize) => {
    if (card.type === 'section') return;
    onUpdateCard({ ...card, size });
  };

  return (
    <div className="h-full flex flex-col bg-[var(--bg)] min-w-0">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[var(--line)] bg-[var(--bg-subtle)] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="bc-monogram w-7 h-7 text-[10px]"
            style={{ backgroundColor: meta.color }}
          >
            {meta.monogram}
          </span>
          <div className="min-w-0">
            <h3 className="text-[13px] font-semibold text-[var(--ink)] truncate">{meta.name}</h3>
            <p className="text-[10.5px] text-[var(--ink-3)]" style={{ fontFamily: 'var(--mono)' }}>
              CARD INSPECTOR
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDeselect}
          className="inline-flex items-center gap-1 px-2 h-7 rounded-[6px] text-[11.5px] font-medium text-[var(--ink-3)] hover:text-[var(--ink)] hover:bg-[var(--bg-muted)] cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-3 h-3" />
          <span>页面设置</span>
        </button>
      </div>

      {/* Editor Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {meta.allowedSizes.length > 1 && (
          <div>
            <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-2">
              卡片网格比例
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {meta.allowedSizes.map((opt) => {
                const active = card.size === opt.size;
                return (
                  <button
                    key={opt.size}
                    type="button"
                    onClick={() => handleSizeChange(opt.size)}
                    className={`px-2.5 py-2 rounded-[8px] border text-left transition cursor-pointer ${
                      active
                        ? 'border-[var(--btn-dark)] bg-[var(--btn-dark)] text-white'
                        : 'border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] text-[var(--ink)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[12px] font-semibold">{opt.label}</span>
                      <span
                        className={`text-[10.5px] ${active ? 'text-white/75' : 'text-[var(--ink-3)]'}`}
                        style={{ fontFamily: 'var(--mono)' }}
                      >
                        {opt.code}
                      </span>
                    </div>
                    <div
                      className={`text-[10.5px] mt-0.5 ${active ? 'text-white/70' : 'text-[var(--ink-3)]'}`}
                    >
                      {opt.hint}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {card.type === 'profile' && (
          <ProfileEditor
            data={card.data}
            onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
            onNotify={onNotify}
          />
        )}

        {card.type === 'link' && (
          <LinkEditor
            data={card.data}
            onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
            onNotify={onNotify}
          />
        )}

        {card.type === 'section' && (
          <SectionEditor
            data={card.data}
            onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
          />
        )}
      </div>

      {/* Footer Actions */}
      <div className="px-4 py-2.5 border-t border-[var(--line)] bg-[var(--bg-subtle)] flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => onDuplicateCard(card.id)}
          className="bc-btn-outline !min-h-[30px] !px-2.5 !text-[12px] cursor-pointer"
        >
          <Copy className="w-3.5 h-3.5" />
          复制一份
        </button>

        <button
          type="button"
          onClick={() => onDeleteCard(card.id)}
          className="inline-flex items-center gap-1.5 px-2.5 h-[30px] rounded-[7px] border border-[var(--stretch-border)] bg-[var(--stretch-bg)] text-[12px] font-medium text-[var(--stretch-fg)] hover:brightness-95 transition cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          删除卡片
        </button>
      </div>
    </div>
  );
}
