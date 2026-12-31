import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Copy, Trash2, Maximize2, Pencil, Circle, Square } from 'lucide-react';
import type {
  CardItem,
  CardShape,
  CardSize,
  CardStyleId,
  HoverEffectId,
  PreviewModalPayload,
} from '../types/page';
import { CARD_REGISTRY, SIZE_LABELS } from '../cards/registry';
import {
  getCardSurfaceClass,
  getCardSurfaceInlineStyle,
  renderCardBody,
} from './cardSurface';

export { renderCardBody };

interface SortableCardShellProps {
  card: CardItem;
  cardStyle: CardStyleId;
  hoverEffect: HoverEffectId;
  isPreview: boolean;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onCycleSize: (id: string, nextSize: CardSize) => void;
  onToggleShape?: (id: string, nextShape: CardShape) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
  onOpenModal?: (payload: PreviewModalPayload) => void;
}

export function getSpanClass(card: CardItem): string {
  if (card.type === 'section') {
    return card.size === '2x1' ? 'bc-span-section-2x1' : 'bc-span-section';
  }
  return `bc-span-${card.size}`;
}

export function SortableCardShell({
  card,
  cardStyle,
  hoverEffect,
  isPreview,
  isSelected,
  onSelect,
  onCycleSize,
  onToggleShape,
  onDuplicate,
  onDelete,
  onNotify,
  onOpenModal,
}: SortableCardShellProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    disabled: isPreview,
  });

  const surfaceStyle = getCardSurfaceInlineStyle(card, cardStyle);

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
    zIndex: isDragging ? 40 : isSelected ? 20 : 1,
    ...surfaceStyle,
  };

  const meta = CARD_REGISTRY[card.type];
  const canResize = meta.allowedSizes.length > 1;
  const isCircle = card.shape === 'circle';
  const surfaceClass = getCardSurfaceClass(card, cardStyle, hoverEffect, isPreview, isSelected);

  const handleNextSize = (e: React.MouseEvent) => {
    e.stopPropagation();
    const list = meta.allowedSizes.map((s) => s.size);
    const idx = list.indexOf(card.size);
    const next = list[(idx + 1) % list.length];
    onCycleSize(card.id, next);
  };

  const handleNextShape = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onToggleShape) return;
    const order: CardShape[] = ['rect', 'pill', 'circle'];
    const current = card.shape || 'rect';
    const next = order[(order.indexOf(current) + 1) % order.length];
    onToggleShape(card.id, next);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(!isPreview ? attributes : {})}
      {...(!isPreview ? listeners : {})}
      onClick={(e) => {
        if (!isPreview) {
          e.stopPropagation();
          onSelect(card.id);
        }
      }}
      className={`group relative ${getSpanClass(card)} ${surfaceClass} ${
        !isPreview ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
    >
      <div className="h-full w-full overflow-hidden rounded-[inherit]">
        {renderCardBody(card, isPreview, onNotify, onOpenModal)}
      </div>

      {/* Micro Toolbar */}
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
            className="inline-flex items-center justify-center w-6 h-6 rounded-[5px] hover:bg-white/15 transition cursor-pointer"
          >
            <Pencil className="w-3 h-3" />
          </button>

          {canResize && (
            <button
              type="button"
              onClick={handleNextSize}
              title={`切换网格比例（当前 ${SIZE_LABELS[card.size]}）`}
              className="inline-flex items-center gap-1 px-1.5 h-6 rounded-[5px] text-[10.5px] font-medium hover:bg-white/15 transition cursor-pointer"
              style={{ fontFamily: 'var(--mono)' }}
            >
              <Maximize2 className="w-2.5 h-2.5" />
              <span>{SIZE_LABELS[card.size]}</span>
            </button>
          )}

          {onToggleShape && card.type !== 'section' && card.type !== 'spacer' && (
            <button
              type="button"
              onClick={handleNextShape}
              title="切换卡片形状（矩形 / 胶囊 / 圆形）"
              className="inline-flex items-center justify-center w-6 h-6 rounded-[5px] hover:bg-white/15 transition cursor-pointer"
            >
              {isCircle ? <Circle className="w-3 h-3" /> : <Square className="w-3 h-3" />}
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
