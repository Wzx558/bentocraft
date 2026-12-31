import { ArrowLeft, Copy, Trash2, Download, FileCode2, SlidersHorizontal } from 'lucide-react';
import type {
  CardItem,
  CardShape,
  CardSize,
  PageDocument,
  PageTheme,
} from '../../types/page';
import { CARD_REGISTRY } from '../../cards/registry';
import { ProfileEditor } from '../../cards/profile/ProfileEditor';
import { LinkEditor } from '../../cards/link/LinkEditor';
import { SectionEditor } from '../../cards/section/SectionEditor';
import { ImageEditor } from '../../cards/image/ImageEditor';
import { NoteEditor } from '../../cards/note/NoteEditor';
import { QrCodeEditor } from '../../cards/qrcode/QrCodeEditor';
import { SpacerEditor } from '../../cards/spacer/SpacerEditor';
import { CardStyleControls } from '../CardStyleControls';
import { AppearanceControls } from '../AppearanceControls';
import { downloadStandaloneHtml } from '../../utils/htmlExporter';

interface WorkspaceInspectorPanelProps {
  page: PageDocument;
  card: CardItem | null;
  onDeselect: () => void;
  onUpdateCard: (next: CardItem) => void;
  onCycleCardSize: (id: string, nextSize: CardSize) => void;
  onTogglePin: (id: string) => void;
  onToggleShape: (id: string, shape: CardShape) => void;
  onDuplicateCard: (id: string) => void;
  onDeleteCard: (id: string) => void;
  onChangeMeta: (meta: PageDocument['meta']) => void;
  onPatchTheme: (partial: Partial<PageTheme>) => void;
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
  onCycleCardSize,
  onTogglePin,
  onToggleShape,
  onDuplicateCard,
  onDeleteCard,
  onChangeMeta,
  onPatchTheme,
  onOpenExport,
  onNotify,
}: WorkspaceInspectorPanelProps) {
  const layoutMode = page.theme.layoutMode || 'grid';

  if (!card) {
    return (
      <div className="h-full flex flex-col bg-[var(--bg)] min-w-0">
        <div className="px-4 py-3 border-b border-[var(--line)] bg-[var(--bg-subtle)] flex items-center gap-2.5 shrink-0">
          <span className="w-7 h-7 rounded-[6px] bg-[var(--bg-muted)] border border-[var(--line)] grid place-items-center text-[var(--ink)]">
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </span>
          <div className="min-w-0">
            <h3 className="text-[13px] font-semibold text-[var(--ink)]">页面外观与整体设置</h3>
            <p className="text-[10.5px] text-[var(--ink-3)]" style={{ fontFamily: 'var(--mono)' }}>
              {layoutMode === 'free' ? 'FIGMA FREEFORM' : 'BENTO GRID'} · {page.cards.length} CARDS
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-5">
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

          <div className="pt-3 border-t border-[var(--line)]">
            <AppearanceControls
              theme={page.theme}
              onPatchTheme={onPatchTheme}
              onNotify={onNotify}
            />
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
        <CardStyleControls
          card={card}
          layoutMode={layoutMode}
          onUpdateCard={onUpdateCard}
          onCycleSize={onCycleCardSize}
          onTogglePin={onTogglePin}
          onToggleShape={onToggleShape}
        />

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

        {card.type === 'image' && (
          <ImageEditor
            data={card.data}
            onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
            onNotify={onNotify}
          />
        )}

        {card.type === 'note' && (
          <NoteEditor
            data={card.data}
            onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
          />
        )}

        {card.type === 'qrcode' && (
          <QrCodeEditor
            data={card.data}
            onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
            onNotify={onNotify}
          />
        )}

        {card.type === 'spacer' && (
          <SpacerEditor
            data={card.data}
            onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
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
