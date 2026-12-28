import { X, Trash2, Copy } from 'lucide-react';
import type { CardItem, CardSize } from '../types/page';
import { CARD_REGISTRY } from '../cards/registry';
import { ProfileEditor } from '../cards/profile/ProfileEditor';
import { LinkEditor } from '../cards/link/LinkEditor';
import { SectionEditor } from '../cards/section/SectionEditor';

interface CardInspectorProps {
  card: CardItem | null;
  onClose: () => void;
  onUpdateCard: (next: CardItem) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

export function CardInspector({
  card,
  onClose,
  onUpdateCard,
  onDuplicate,
  onDelete,
  onNotify,
}: CardInspectorProps) {
  if (!card) return null;

  const meta = CARD_REGISTRY[card.type];

  const handleSizeChange = (size: CardSize) => {
    if (card.type === 'section') return;
    onUpdateCard({ ...card, size });
  };

  return (
    <aside
      aria-label="卡片属性检查器"
      className="fixed z-40 bottom-0 left-0 right-0 max-h-[80vh] sm:top-[70px] sm:right-4 sm:bottom-4 sm:left-auto sm:w-[364px] sm:max-h-none bg-[var(--bg)] text-[var(--ink)] border border-[var(--line)] rounded-t-[16px] sm:rounded-[12px] shadow-[var(--shadow-lg)] flex flex-col overflow-hidden bc-rise"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-[var(--bg-subtle)] border-b border-[var(--line)] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="bc-monogram w-7 h-7 text-[10px]"
            style={{ backgroundColor: meta.color }}
          >
            {meta.monogram}
          </span>
          <div className="min-w-0">
            <h3 className="text-[13.5px] font-semibold text-[var(--ink)] truncate">{meta.name}</h3>
            <p className="text-[11px] text-[var(--ink-3)]" style={{ fontFamily: 'var(--mono)' }}>
              INSPECTOR · AUTO-SAVED
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="w-7 h-7 rounded-[6px] hover:bg-[var(--bg-muted)] grid place-items-center text-[var(--ink-3)] hover:text-[var(--ink)] cursor-pointer"
          aria-label="关闭属性面板"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Editor Body */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* Card Size Picker */}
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
                    <div className={`text-[10.5px] mt-0.5 ${active ? 'text-white/70' : 'text-[var(--ink-3)]'}`}>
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
          onClick={() => onDuplicate(card.id)}
          className="bc-btn-outline !min-h-[30px] !px-2.5 !text-[12px] cursor-pointer"
        >
          <Copy className="w-3.5 h-3.5" />
          复制一份
        </button>

        <button
          type="button"
          onClick={() => onDelete(card.id)}
          className="inline-flex items-center gap-1.5 px-2.5 h-[30px] rounded-[7px] border border-[var(--stretch-border)] bg-[var(--stretch-bg)] text-[12px] font-medium text-[var(--stretch-fg)] hover:brightness-95 transition cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          删除卡片
        </button>
      </div>
    </aside>
  );
}
