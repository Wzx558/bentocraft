import { useRef, useState } from 'react';
import { Pin, PinOff, Square, Circle, Copy, Trash2, Pencil, Lock } from 'lucide-react';
import type {
  CardItem,
  CardShape,
  CardStyleId,
  HoverEffectId,
  PreviewModalPayload,
} from '../types/page';
import {
  CANVAS_BASE_WIDTH,
  CARD_MIN_H,
  CARD_MIN_W,
  CIRCLE_MAX_SIZE,
  CIRCLE_MIN_SIZE,
  clampCardRect,
  computeSmartSnap,
  type AlignmentGuide,
} from '../utils/layout';
import {
  getCardSurfaceClass,
  getCardSurfaceInlineStyle,
  renderCardBody,
} from './cardSurface';

interface FreeCardShellProps {
  card: CardItem;
  allCards: CardItem[];
  cardStyle: CardStyleId;
  hoverEffect: HoverEffectId;
  scale: number;
  isPreview: boolean;
  isSelected: boolean;
  zIndex: number;
  onGuidesChange: (guides: AlignmentGuide[]) => void;
  onSelect: (id: string) => void;
  onCommitGeometry: (id: string, rect: { x: number; y: number; w: number; h: number }) => void;
  onTogglePin: (id: string) => void;
  onToggleShape: (id: string, shape: CardShape) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
  onOpenModal?: (payload: PreviewModalPayload) => void;
}

export function FreeCardShell({
  card,
  allCards,
  cardStyle,
  hoverEffect,
  scale,
  isPreview,
  isSelected,
  zIndex,
  onGuidesChange,
  onSelect,
  onCommitGeometry,
  onTogglePin,
  onToggleShape,
  onDuplicate,
  onDelete,
  onNotify,
  onOpenModal,
}: FreeCardShellProps) {
  const [draft, setDraft] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [interaction, setInteraction] = useState<'none' | 'drag' | 'resize'>('none');
  const pinnedToastRef = useRef(0);

  const baseX = card.x ?? 32;
  const baseY = card.y ?? 32;
  const baseW = card.w ?? 260;
  const baseH = card.h ?? 160;
  const shape = card.shape || 'rect';
  const pinned = Boolean(card.pinned);

  const liveX = draft ? draft.x : baseX;
  const liveY = draft ? draft.y : baseY;
  const liveW = draft ? draft.w : baseW;
  const liveH = draft ? draft.h : baseH;

  const displayCard: CardItem = draft ? ({ ...card, ...draft } as CardItem) : card;
  const effectiveScale = scale > 0.05 ? scale : 1;

  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isPreview || e.button !== 0) return;
    e.stopPropagation();

    const startClientX = e.clientX;
    const startClientY = e.clientY;
    let moved = false;
    let latestRect = { x: baseX, y: baseY, w: baseW, h: baseH };

    const target = e.currentTarget;
    try {
      target.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    const onMove = (moveEvent: PointerEvent) => {
      const dxScreen = moveEvent.clientX - startClientX;
      const dyScreen = moveEvent.clientY - startClientY;

      if (!moved && Math.hypot(dxScreen, dyScreen) < 4) return;

      if (pinned) {
        const now = Date.now();
        if (now - pinnedToastRef.current > 1800) {
          pinnedToastRef.current = now;
          onNotify('该卡片已固定，点击顶部「已固定」解锁后可移动');
        }
        return;
      }

      moved = true;
      setInteraction('drag');
      const rawX = baseX + dxScreen / effectiveScale;
      const rawY = baseY + dyScreen / effectiveScale;
      const snapped = computeSmartSnap(
        card.id,
        { x: rawX, y: rawY, w: baseW, h: baseH },
        allCards,
        moveEvent.altKey
      );
      latestRect = clampCardRect(snapped.x, snapped.y, baseW, baseH, shape);
      setDraft(latestRect);
      onGuidesChange(snapped.guides);
    };

    const onUp = (upEvent: PointerEvent) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      try {
        target.releasePointerCapture(upEvent.pointerId);
      } catch {
        // ignore
      }

      setInteraction('none');
      setDraft(null);
      onGuidesChange([]);

      if (moved && !pinned) {
        onCommitGeometry(card.id, latestRect);
      }
      onSelect(card.id);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const handleResizePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (isPreview || pinned) return;
    e.stopPropagation();
    e.preventDefault();

    const startClientX = e.clientX;
    const startClientY = e.clientY;
    let latestRect = { x: baseX, y: baseY, w: baseW, h: baseH };

    setInteraction('resize');

    const onMove = (moveEvent: PointerEvent) => {
      const dx = (moveEvent.clientX - startClientX) / effectiveScale;
      const dy = (moveEvent.clientY - startClientY) / effectiveScale;

      if (shape === 'circle') {
        const delta = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
        const maxD = Math.min(CIRCLE_MAX_SIZE, CANVAS_BASE_WIDTH - baseX);
        const d = Math.max(CIRCLE_MIN_SIZE, Math.min(maxD, Math.round(baseW + delta)));
        latestRect = { x: baseX, y: baseY, w: d, h: d };
      } else {
        const maxW = CANVAS_BASE_WIDTH - baseX;
        const nextW = Math.max(CARD_MIN_W, Math.min(maxW, Math.round(baseW + dx)));
        const nextH = Math.max(CARD_MIN_H, Math.min(760, Math.round(baseH + dy)));
        latestRect = { x: baseX, y: baseY, w: nextW, h: nextH };
      }
      setDraft(latestRect);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      setInteraction('none');
      setDraft(null);
      onCommitGeometry(card.id, latestRect);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const isCircle = shape === 'circle';
  const nextShapeOrder: CardShape[] = ['rect', 'pill', 'circle'];
  const nextShape = nextShapeOrder[(nextShapeOrder.indexOf(shape) + 1) % nextShapeOrder.length];
  const surfaceClass = getCardSurfaceClass(card, cardStyle, hoverEffect, isPreview, isSelected);
  const surfaceInline = getCardSurfaceInlineStyle(card, cardStyle);

  return (
    <div
      style={{
        position: 'absolute',
        left: `${liveX}px`,
        top: `${liveY}px`,
        width: `${liveW}px`,
        height: `${liveH}px`,
        zIndex: interaction !== 'none' ? 80 : isSelected ? 60 : zIndex,
        touchAction: !isPreview && !pinned ? 'none' : 'auto',
        ...surfaceInline,
      }}
      onPointerDown={handleCardPointerDown}
      onClick={(e) => {
        if (!isPreview) e.stopPropagation();
      }}
      className={`group ${surfaceClass} ${
        !isPreview
          ? pinned
            ? 'cursor-default'
            : interaction === 'drag'
              ? 'cursor-grabbing'
              : 'cursor-grab'
          : ''
      }`}
    >
      <div className="h-full w-full overflow-hidden rounded-[inherit]">
        {renderCardBody(displayCard, isPreview, onNotify, onOpenModal)}
      </div>

      {/* Pin Lock Indicator in Edit Mode */}
      {!isPreview && pinned && (
        <span
          title="已固定位置"
          className="pointer-events-none absolute flex items-center justify-center w-5 h-5 rounded-full bg-[var(--btn-dark)] text-white shadow-[var(--shadow-xs)]"
          style={{
            top: isCircle ? '10%' : '8px',
            left: isCircle ? '10%' : '8px',
          }}
        >
          <Lock className="w-2.5 h-2.5" />
        </span>
      )}

      {/* Figma-style Live Coordinates / Size Pill */}
      {!isPreview && interaction !== 'none' && (
        <div
          className="pointer-events-none absolute -bottom-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-[5px] bg-[#f43f5e] text-white text-[10.5px] font-medium whitespace-nowrap shadow-[var(--shadow-sm)] z-50"
          style={{ fontFamily: 'var(--mono)' }}
        >
          {interaction === 'drag'
            ? `X:${liveX}  Y:${liveY}`
            : isCircle
              ? `Ø ${liveW}px`
              : `${liveW} × ${liveH}px`}
        </div>
      )}

      {/* Floating Micro Toolbar */}
      {!isPreview && (
        <div
          className={`absolute -top-9 left-1/2 -translate-x-1/2 flex items-center gap-0.5 p-0.5 rounded-[7px] bg-[var(--btn-dark)] text-white shadow-[var(--shadow-md)] border border-white/15 transition-opacity z-40 whitespace-nowrap ${
            isSelected || interaction !== 'none'
              ? 'opacity-100'
              : 'opacity-0 group-hover:opacity-100'
          }`}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTogglePin(card.id);
            }}
            title={pinned ? '已固定（点击解锁）' : '固定在当前位置'}
            className={`inline-flex items-center gap-1 px-1.5 h-6 rounded-[5px] text-[10.5px] font-medium transition cursor-pointer ${
              pinned ? 'bg-white text-black' : 'hover:bg-white/15 text-white'
            }`}
          >
            {pinned ? <Pin className="w-3 h-3" /> : <PinOff className="w-3 h-3" />}
            <span>{pinned ? '已固定' : '固定'}</span>
          </button>

          {card.type !== 'section' && card.type !== 'spacer' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleShape(card.id, nextShape);
              }}
              title="切换形状（矩形 / 胶囊 / 圆形）"
              className="inline-flex items-center gap-1 px-1.5 h-6 rounded-[5px] text-[10.5px] font-medium hover:bg-white/15 transition cursor-pointer"
            >
              {isCircle ? <Circle className="w-3 h-3" /> : <Square className="w-3 h-3" />}
              <span>{shape === 'circle' ? '圆形' : shape === 'pill' ? '胶囊' : '矩形'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(card.id);
            }}
            title="编辑卡片属性"
            className="inline-flex items-center justify-center w-6 h-6 rounded-[5px] hover:bg-white/15 transition cursor-pointer"
          >
            <Pencil className="w-3 h-3" />
          </button>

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

      {/* Figma Corner Resize Handle */}
      {!isPreview && !pinned && (
        <button
          type="button"
          aria-label="拖拽调整大小"
          title={isCircle ? '拖拽调整直径' : '拖拽调整宽高'}
          onPointerDown={handleResizePointerDown}
          onClick={(e) => e.stopPropagation()}
          className={`absolute w-3.5 h-3.5 rounded-[3px] border-[1.5px] border-[#266df0] bg-white shadow-[var(--shadow-xs)] transition-opacity z-30 cursor-nwse-resize ${
            isSelected || interaction === 'resize'
              ? 'opacity-100'
              : 'opacity-0 group-hover:opacity-100'
          }`}
          style={{
            right: isCircle ? '11%' : '-6px',
            bottom: isCircle ? '11%' : '-6px',
          }}
        />
      )}
    </div>
  );
}
