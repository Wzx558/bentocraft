import {
  AlignLeft,
  AlignCenter,
  Square,
  Circle,
  RectangleHorizontal,
  Pin,
  PinOff,
  RotateCcw,
} from 'lucide-react';
import type { CardItem, CardShape, CardSize, LayoutMode } from '../types/page';
import { CARD_REGISTRY } from '../cards/registry';
import { clampCardRect } from '../utils/layout';

interface CardStyleControlsProps {
  card: CardItem;
  layoutMode: LayoutMode;
  onUpdateCard: (next: CardItem) => void;
  onCycleSize: (id: string, size: CardSize) => void;
  onTogglePin: (id: string) => void;
  onToggleShape: (id: string, shape: CardShape) => void;
}

const NUM_INPUT_CLS =
  'w-full px-2 py-1.5 rounded-[7px] border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-[12px] focus:outline-none focus:border-[var(--accent)] disabled:opacity-50 disabled:bg-[var(--bg-muted)] transition';

export function CardStyleControls({
  card,
  layoutMode,
  onUpdateCard,
  onCycleSize,
  onTogglePin,
  onToggleShape,
}: CardStyleControlsProps) {
  const meta = CARD_REGISTRY[card.type];
  const shape = card.shape || 'rect';
  const align = card.align || 'left';
  const isCircle = shape === 'circle';
  const pinned = Boolean(card.pinned);

  const patchGeometry = (patch: Partial<{ x: number; y: number; w: number; h: number }>) => {
    const nextW = patch.w ?? card.w ?? 260;
    const nextH = isCircle ? (patch.w ?? patch.h ?? card.h ?? 180) : (patch.h ?? card.h ?? 160);
    const clamped = clampCardRect(
      patch.x ?? card.x ?? 24,
      patch.y ?? card.y ?? 24,
      nextW,
      nextH,
      shape
    );
    onUpdateCard({ ...card, ...clamped } as CardItem);
  };

  return (
    <div className="space-y-3 pb-3.5 border-b border-[var(--line-subtle)]">
      {/* Grid Size Selector (in Grid Mode) */}
      {layoutMode === 'grid' && meta.allowedSizes.length > 1 && (
        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1.5">
            卡片网格比例
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {meta.allowedSizes.map((opt) => {
              const active = card.size === opt.size;
              return (
                <button
                  key={opt.size}
                  type="button"
                  onClick={() => onCycleSize(card.id, opt.size)}
                  className={`px-2.5 py-1.5 rounded-[8px] border text-left transition cursor-pointer ${
                    active
                      ? 'border-[var(--btn-dark)] bg-[var(--btn-dark)] text-white'
                      : 'border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] text-[var(--ink)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11.5px] font-semibold">{opt.label}</span>
                    <span
                      className={`text-[10px] ${active ? 'text-white/75' : 'text-[var(--ink-3)]'}`}
                      style={{ fontFamily: 'var(--mono)' }}
                    >
                      {opt.code}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Freeform Position, Size & Pin Lock (in Free Mode) */}
      {layoutMode === 'free' && (
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => onTogglePin(card.id)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-[8px] border text-[12px] font-medium transition cursor-pointer ${
              pinned
                ? 'border-[var(--btn-dark)] bg-[var(--btn-dark)] text-white'
                : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              {pinned ? <Pin className="w-3.5 h-3.5" /> : <PinOff className="w-3.5 h-3.5" />}
              <span>{pinned ? '位置已固定（防误拖）' : '自由移动（靠近自动对齐）'}</span>
            </span>
            <span
              className={`text-[10px] ${pinned ? 'text-white/75' : 'text-[var(--ink-3)]'}`}
              style={{ fontFamily: 'var(--mono)' }}
            >
              {pinned ? 'PINNED' : 'FREE'}
            </span>
          </button>

          <div className="grid grid-cols-2 gap-1.5">
            <div>
              <span className="block text-[10px] text-[var(--ink-3)] mb-0.5" style={{ fontFamily: 'var(--mono)' }}>
                X 坐标
              </span>
              <input
                type="number"
                disabled={pinned}
                value={card.x ?? 0}
                onChange={(e) => patchGeometry({ x: Number(e.target.value) || 0 })}
                className={NUM_INPUT_CLS}
                style={{ fontFamily: 'var(--mono)' }}
              />
            </div>
            <div>
              <span className="block text-[10px] text-[var(--ink-3)] mb-0.5" style={{ fontFamily: 'var(--mono)' }}>
                Y 坐标
              </span>
              <input
                type="number"
                disabled={pinned}
                value={card.y ?? 0}
                onChange={(e) => patchGeometry({ y: Number(e.target.value) || 0 })}
                className={NUM_INPUT_CLS}
                style={{ fontFamily: 'var(--mono)' }}
              />
            </div>
            {isCircle ? (
              <div className="col-span-2">
                <span className="block text-[10px] text-[var(--ink-3)] mb-0.5" style={{ fontFamily: 'var(--mono)' }}>
                  圆形直径 (px)
                </span>
                <input
                  type="number"
                  disabled={pinned}
                  value={card.w ?? 180}
                  min={136}
                  max={340}
                  onChange={(e) => {
                    const d = Number(e.target.value) || 180;
                    patchGeometry({ w: d, h: d });
                  }}
                  className={NUM_INPUT_CLS}
                  style={{ fontFamily: 'var(--mono)' }}
                />
              </div>
            ) : (
              <>
                <div>
                  <span className="block text-[10px] text-[var(--ink-3)] mb-0.5" style={{ fontFamily: 'var(--mono)' }}>
                    宽度 (px)
                  </span>
                  <input
                    type="number"
                    disabled={pinned}
                    value={card.w ?? 260}
                    min={120}
                    max={944}
                    onChange={(e) => patchGeometry({ w: Number(e.target.value) || 260 })}
                    className={NUM_INPUT_CLS}
                    style={{ fontFamily: 'var(--mono)' }}
                  />
                </div>
                <div>
                  <span className="block text-[10px] text-[var(--ink-3)] mb-0.5" style={{ fontFamily: 'var(--mono)' }}>
                    高度 (px)
                  </span>
                  <input
                    type="number"
                    disabled={pinned}
                    value={card.h ?? 160}
                    min={72}
                    max={760}
                    onChange={(e) => patchGeometry({ h: Number(e.target.value) || 160 })}
                    className={NUM_INPUT_CLS}
                    style={{ fontFamily: 'var(--mono)' }}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Card Shape + Text Alignment */}
      {card.type !== 'spacer' && (
        <div className="grid grid-cols-5 gap-1.5">
          {card.type !== 'section' && (
            <div className="col-span-3">
              <label className="block text-[11px] font-semibold text-[var(--ink-2)] mb-1">
                单卡形状
              </label>
              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    { id: 'rect', label: '矩形', Icon: Square },
                    { id: 'pill', label: '胶囊', Icon: RectangleHorizontal },
                    { id: 'circle', label: '圆形', Icon: Circle },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onToggleShape(card.id, id)}
                    className={`py-1.5 rounded-[7px] border flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition cursor-pointer ${
                      shape === id
                        ? 'border-[var(--btn-dark)] bg-[var(--btn-dark)] text-white'
                        : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-2)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className={card.type === 'section' ? 'col-span-5' : 'col-span-2'}>
            <label className="block text-[11px] font-semibold text-[var(--ink-2)] mb-1">
              对齐方式
            </label>
            <div className="grid grid-cols-2 gap-1">
              {(
                [
                  { id: 'left', label: '居左', Icon: AlignLeft },
                  { id: 'center', label: '居中', Icon: AlignCenter },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onUpdateCard({ ...card, align: id } as CardItem)}
                  className={`py-1.5 rounded-[7px] border flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition cursor-pointer ${
                    align === id
                      ? 'border-[var(--btn-dark)] bg-[var(--btn-dark)] text-white'
                      : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-2)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* True Color Overrides: Border Color & Text Color */}
      {card.type !== 'spacer' && (
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--ink-2)] cursor-pointer">
              <span>边框色</span>
              <input
                type="color"
                value={card.borderColor || '#131517'}
                onChange={(e) => onUpdateCard({ ...card, borderColor: e.target.value } as CardItem)}
                className="w-5 h-5 rounded cursor-pointer border border-[var(--line)] bg-transparent p-0"
              />
            </label>
            <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--ink-2)] cursor-pointer">
              <span>文字色</span>
              <input
                type="color"
                value={card.textColor || '#131517'}
                onChange={(e) => onUpdateCard({ ...card, textColor: e.target.value } as CardItem)}
                className="w-5 h-5 rounded cursor-pointer border border-[var(--line)] bg-transparent p-0"
              />
            </label>
          </div>
          {(card.borderColor || card.textColor) && (
            <button
              type="button"
              onClick={() =>
                onUpdateCard({ ...card, borderColor: '', textColor: '' } as CardItem)
              }
              className="inline-flex items-center gap-1 text-[10.5px] text-[var(--ink-3)] hover:text-[var(--ink)] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>恢复默认</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
