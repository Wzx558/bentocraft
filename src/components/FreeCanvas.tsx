import { useEffect, useRef, useState, type RefObject } from 'react';
import { Plus } from 'lucide-react';
import type {
  CardItem,
  CardShape,
  CardStyleId,
  HoverEffectId,
  PreviewModalPayload,
} from '../types/page';
import {
  CANVAS_BASE_WIDTH,
  computeCanvasHeight,
  type AlignmentGuide,
} from '../utils/layout';
import { FreeCardShell } from './FreeCardShell';

interface FreeCanvasProps {
  cards: CardItem[];
  cardStyle: CardStyleId;
  hoverEffect: HoverEffectId;
  isPreview: boolean;
  isMobileViewport: boolean;
  selectedCardId: string | null;
  artboardRef?: RefObject<HTMLDivElement | null>;
  onScaleChange?: (scale: number) => void;
  onSelectCard: (id: string | null) => void;
  onCommitGeometry: (id: string, rect: { x: number; y: number; w: number; h: number }) => void;
  onTogglePin: (id: string) => void;
  onToggleShape: (id: string, shape: CardShape) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenAddModal?: () => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
  onOpenModal?: (payload: PreviewModalPayload) => void;
}

export function FreeCanvas({
  cards,
  cardStyle,
  hoverEffect,
  isPreview,
  isMobileViewport,
  selectedCardId,
  artboardRef,
  onScaleChange,
  onSelectCard,
  onCommitGeometry,
  onTogglePin,
  onToggleShape,
  onDuplicate,
  onDelete,
  onOpenAddModal,
  onNotify,
  onOpenModal,
}: FreeCanvasProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  const [guides, setGuides] = useState<AlignmentGuide[]>([]);

  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;

    const update = () => {
      const width = el.clientWidth;
      if (width <= 0) return;
      const nextScale = Math.min(1, width / CANVAS_BASE_WIDTH);
      setScale(nextScale);
      onScaleChange?.(nextScale);
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isMobileViewport, onScaleChange]);

  const canvasHeight = computeCanvasHeight(cards);
  const scaledWidth = Math.round(CANVAS_BASE_WIDTH * scale);
  const scaledHeight = Math.round(canvasHeight * scale);

  return (
    <div
      ref={outerRef}
      className={`mx-auto w-full transition-all duration-200 ${
        isMobileViewport ? 'max-w-[380px]' : 'max-w-[960px]'
      }`}
      onClick={() => {
        if (!isPreview) onSelectCard(null);
      }}
    >
      <div
        className="mx-auto relative"
        style={{
          width: `${scaledWidth}px`,
          height: `${scaledHeight}px`,
        }}
      >
        <div
          ref={artboardRef}
          className="relative select-none"
          style={{
            width: `${CANVAS_BASE_WIDTH}px`,
            height: `${canvasHeight}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          {/* Figma Smart Alignment Guides */}
          {!isPreview &&
            guides.map((g, i) =>
              g.axis === 'x' ? (
                <div
                  key={`gx-${i}`}
                  className="pointer-events-none absolute z-[90]"
                  style={{
                    left: `${g.pos}px`,
                    top: `${Math.max(0, g.start)}px`,
                    height: `${Math.max(24, g.end - Math.max(0, g.start))}px`,
                    width: '1px',
                    backgroundColor: '#f43f5e',
                    boxShadow: '0 0 0 0.5px rgba(244,63,94,0.35)',
                  }}
                />
              ) : (
                <div
                  key={`gy-${i}`}
                  className="pointer-events-none absolute z-[90]"
                  style={{
                    top: `${g.pos}px`,
                    left: `${Math.max(0, g.start)}px`,
                    width: `${Math.max(24, g.end - Math.max(0, g.start))}px`,
                    height: '1px',
                    backgroundColor: '#f43f5e',
                    boxShadow: '0 0 0 0.5px rgba(244,63,94,0.35)',
                  }}
                />
              )
            )}

          {cards.map((card, index) => (
            <FreeCardShell
              key={card.id}
              card={card}
              allCards={cards}
              cardStyle={cardStyle}
              hoverEffect={hoverEffect}
              scale={scale}
              isPreview={isPreview}
              isSelected={selectedCardId === card.id}
              zIndex={index + 1}
              onGuidesChange={setGuides}
              onSelect={(id) => onSelectCard(id)}
              onCommitGeometry={onCommitGeometry}
              onTogglePin={onTogglePin}
              onToggleShape={onToggleShape}
              onDuplicate={onDuplicate}
              onDelete={onDelete}
              onNotify={onNotify}
              onOpenModal={onOpenModal}
            />
          ))}

          {!isPreview && cards.length === 0 && onOpenAddModal && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenAddModal();
              }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[160px] rounded-[var(--bc-radius,12px)] border border-dashed border-[var(--line-strong)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] flex flex-col items-center justify-center gap-2 cursor-pointer transition"
              style={{ color: 'var(--bc-text-secondary)' }}
            >
              <Plus className="w-5 h-5" />
              <span className="text-[13.5px] font-medium">添加第一张卡片</span>
              <span className="text-[11.5px] opacity-70">支持 Figma 对齐吸附 · 自由缩放 · 固定锁定</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
