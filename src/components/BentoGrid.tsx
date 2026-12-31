import { useState, type RefObject } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  KeyboardSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import type {
  CardItem,
  CardShape,
  CardSize,
  CardStyleId,
  HoverEffectId,
  LayoutMode,
  PreviewModalPayload,
} from '../types/page';
import { SortableCardShell, renderCardBody } from './SortableCardShell';
import { FreeCanvas } from './FreeCanvas';
import { getCardCustomBg } from './cardSurface';

interface BentoGridProps {
  cards: CardItem[];
  layoutMode: LayoutMode;
  cardStyle: CardStyleId;
  hoverEffect: HoverEffectId;
  isPreview: boolean;
  isMobileViewport: boolean;
  selectedCardId: string | null;
  artboardRef?: RefObject<HTMLDivElement | null>;
  onScaleChange?: (scale: number) => void;
  onSelectCard: (id: string | null) => void;
  onReorder: (activeId: string, overId: string) => void;
  onCycleSize: (id: string, nextSize: CardSize) => void;
  onCommitGeometry: (id: string, rect: { x: number; y: number; w: number; h: number }) => void;
  onTogglePin: (id: string) => void;
  onToggleShape: (id: string, shape: CardShape) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenAddModal?: () => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
  onOpenModal?: (payload: PreviewModalPayload) => void;
}

export function BentoGrid({
  cards,
  layoutMode,
  cardStyle,
  hoverEffect,
  isPreview,
  isMobileViewport,
  selectedCardId,
  artboardRef,
  onScaleChange,
  onSelectCard,
  onReorder,
  onCycleSize,
  onCommitGeometry,
  onTogglePin,
  onToggleShape,
  onDuplicate,
  onDelete,
  onOpenAddModal,
  onNotify,
  onOpenModal,
}: BentoGridProps) {
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 180, tolerance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  if (layoutMode === 'free') {
    return (
      <FreeCanvas
        cards={cards}
        cardStyle={cardStyle}
        hoverEffect={hoverEffect}
        isPreview={isPreview}
        isMobileViewport={isMobileViewport}
        selectedCardId={selectedCardId}
        artboardRef={artboardRef}
        onScaleChange={onScaleChange}
        onSelectCard={onSelectCard}
        onCommitGeometry={onCommitGeometry}
        onTogglePin={onTogglePin}
        onToggleShape={onToggleShape}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
        onOpenAddModal={onOpenAddModal}
        onNotify={onNotify}
        onOpenModal={onOpenModal}
      />
    );
  }

  const activeCard = activeId ? cards.find((c) => c.id === activeId) || null : null;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    if (over && active.id !== over.id) {
      onReorder(String(active.id), String(over.id));
    }
  };

  return (
    <div
      className={`mx-auto transition-all duration-200 ${
        isMobileViewport ? 'max-w-[380px]' : 'w-full'
      }`}
      onClick={() => {
        if (!isPreview) onSelectCard(null);
      }}
    >
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={cards.map((c) => c.id)} strategy={rectSortingStrategy}>
          <div className={`bc-bento-grid ${isMobileViewport ? 'is-mobile-preview' : ''}`}>
            {cards.map((card) => (
              <SortableCardShell
                key={card.id}
                card={card}
                cardStyle={cardStyle}
                hoverEffect={hoverEffect}
                isPreview={isPreview}
                isSelected={selectedCardId === card.id}
                onSelect={(id) => onSelectCard(id)}
                onCycleSize={onCycleSize}
                onToggleShape={onToggleShape}
                onDuplicate={onDuplicate}
                onDelete={onDelete}
                onNotify={onNotify}
                onOpenModal={onOpenModal}
              />
            ))}

            {!isPreview && onOpenAddModal && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenAddModal();
                }}
                className="bc-span-2x1 rounded-[var(--bc-radius,12px)] border border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] transition flex flex-col items-center justify-center gap-1.5 p-4 cursor-pointer group"
                style={{ color: 'var(--bc-text-secondary)' }}
              >
                <span className="w-8 h-8 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] group-hover:border-[var(--accent-border)] group-hover:text-[var(--accent)] transition grid place-items-center shadow-[var(--shadow-xs)]">
                  <Plus className="w-4 h-4" />
                </span>
                <span className="text-[13px] font-medium">添加新卡片模块</span>
                <span className="text-[11.5px] opacity-70">图片 · 便签 · 二维码 · 留白 · 链接</span>
              </button>
            )}
          </div>
        </SortableContext>

        <DragOverlay adjustScale={false}>
          {activeCard ? (
            <div
              className={`bc-card-surface bc-style-${cardStyle} bc-drag-overlay overflow-hidden w-full h-full min-h-[140px]`}
              style={
                getCardCustomBg(activeCard) && cardStyle !== 'wireframe'
                  ? { backgroundColor: getCardCustomBg(activeCard) }
                  : undefined
              }
            >
              {renderCardBody(activeCard, true, onNotify, onOpenModal)}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
