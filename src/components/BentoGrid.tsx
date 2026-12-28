import { useState } from 'react';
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
import type { CardItem, CardSize } from '../types/page';
import { SortableCardShell, renderCardBody } from './SortableCardShell';

interface BentoGridProps {
  cards: CardItem[];
  isPreview: boolean;
  isMobileViewport: boolean;
  selectedCardId: string | null;
  onSelectCard: (id: string | null) => void;
  onReorder: (activeId: string, overId: string) => void;
  onCycleSize: (id: string, nextSize: CardSize) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenAddModal: () => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

export function BentoGrid({
  cards,
  isPreview,
  isMobileViewport,
  selectedCardId,
  onSelectCard,
  onReorder,
  onCycleSize,
  onDuplicate,
  onDelete,
  onOpenAddModal,
  onNotify,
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
                isPreview={isPreview}
                isSelected={selectedCardId === card.id}
                onSelect={(id) => onSelectCard(id)}
                onCycleSize={onCycleSize}
                onDuplicate={onDuplicate}
                onDelete={onDelete}
                onNotify={onNotify}
              />
            ))}

            {/* Clean Architectural Dashed Add Tile */}
            {!isPreview && (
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
                <span className="text-[11.5px] opacity-70">个人名片 · 社交平台 · 任意网址</span>
              </button>
            )}
          </div>
        </SortableContext>

        <DragOverlay adjustScale={false}>
          {activeCard ? (
            <div
              className="bc-card-surface bc-drag-overlay overflow-hidden w-full h-full min-h-[140px]"
              style={
                activeCard.type !== 'section' && activeCard.data.cardBg
                  ? { backgroundColor: activeCard.data.cardBg }
                  : undefined
              }
            >
              {renderCardBody(activeCard, true, onNotify)}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
