import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Copy, Trash2, Maximize2, Pencil } from 'lucide-react';
import type { CardItem, CardSize } from '../types/page';
import { CARD_REGISTRY, SIZE_LABELS } from '../cards/registry';
import { ProfileCard } from '../cards/profile/ProfileCard';
import { LinkCard } from '../cards/link/LinkCard';
import { SectionCard } from '../cards/section/SectionCard';

interface SortableCardShellProps {
  card: CardItem;
  isPreview: boolean;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onCycleSize: (id: string, nextSize: CardSize) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

export function getSpanClass(card: CardItem): string {
  if (card.type === 'section') return 'bc-span-section';
  return `bc-span-${card.size}`;
}

export function renderCardBody(
  card: CardItem,
  isPreview: boolean,
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void
) {
  if (card.type === 'profile') {
    return <ProfileCard card={card} />;
  }
  if (card.type === 'section') {
    return <SectionCard card={card} />;
  }
  return <LinkCard card={card} isPreview={isPreview} onNotify={onNotify} />;
}

export function SortableCardShell({
  card,
  isPreview,
  isSelected,
  onSelect,
  onCycleSize,
  onDuplicate,
  onDelete,
  onNotify,
}: SortableCardShellProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    disabled: isPreview,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
    zIndex: isDragging ? 40 : isSelected ? 20 : 1,
  };

  const meta = CARD_REGISTRY[card.type];
  const canResize = meta.allowedSizes.length > 1;
  const customBg = card.type === 'profile' || card.type === 'link' ? card.data.cardBg : '';

  const handleNextSize = (e: React.MouseEvent) => {
    e.stopPropagation();
    const list = meta.allowedSizes.map((s) => s.size);
    const idx = list.indexOf(card.size);
    const next = list[(idx + 1) % list.length];
    onCycleSize(card.id, next);
  };

  const isSection = card.type === 'section';

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        ...(customBg ? { backgroundColor: customBg } : {}),
      }}
      {...(!isPreview ? attributes : {})}
      {...(!isPreview ? listeners : {})}
      onClick={(e) => {
        if (!isPreview) {
          e.stopPropagation();
          onSelect(card.id);
        }
      }}
      className={`group relative ${getSpanClass(card)} ${
        isSection
          ? !isPreview
            ? `rounded-[10px] border border-dashed transition ${
                isSelected
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-transparent hover:border-[var(--line-strong)]'
              }`
            : ''
          : `bc-card-surface ${
              isPreview ? 'bc-card-interactive' : 'cursor-grab active:cursor-grabbing'
            } ${
              !isPreview && isSelected
                ? '!border-[var(--accent)] ring-3 ring-[var(--accent-soft)]'
                : !isPreview
                  ? 'hover:!border-[var(--line-strong)]'
                  : ''
            }`
      }`}
    >
      <div className="h-full w-full overflow-hidden rounded-[inherit]">
        {renderCardBody(card, isPreview, onNotify)}
      </div>

      {/* Architectural Micro Toolbar perched cleanly on top edge (zero content overlap) */}
      {!isPreview && (
        <div
          className={`absolute -top-3.5 right-2.5 flex items-center gap-0.5 p-0.5 rounded-[7px] bg-[var(--btn-dark)] text-white shadow-[var(--shadow-md)] border border-white/15 transition-opacity z-30 ${
            isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <span
            className="inline-flex items-center justify-center w-6 h-6 rounded-[5px] text-white/60"
            title="按住卡片拖动排序"
          >
            <GripVertical className="w-3.5 h-3.5" />
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(card.id);
            }}
            title="编辑卡片"
            className="inline-flex items-center gap-1 px-1.5 h-6 rounded-[5px] text-[11px] font-medium hover:bg-white/15 transition cursor-pointer"
          >
            <Pencil className="w-3 h-3" />
          </button>

          {canResize && (
            <button
              type="button"
              onClick={handleNextSize}
              title={`切换尺寸（当前 ${SIZE_LABELS[card.size]}）`}
              className="inline-flex items-center gap-1 px-1.5 h-6 rounded-[5px] text-[10.5px] font-medium hover:bg-white/15 transition cursor-pointer"
              style={{ fontFamily: 'var(--mono)' }}
            >
              <Maximize2 className="w-2.5 h-2.5" />
              <span>{SIZE_LABELS[card.size]}</span>
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDuplicate(card.id);
            }}
            title="复制一份"
            className="inline-flex items-center justify-center w-6 h-6 rounded-[5px] hover:bg-white/15 transition cursor-pointer"
          >
            <Copy className="w-3 h-3" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(card.id);
            }}
            title="删除卡片"
            className="inline-flex items-center justify-center w-6 h-6 rounded-[5px] hover:bg-red-500/90 text-red-200 hover:text-white transition cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
}
