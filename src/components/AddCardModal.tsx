import { X } from 'lucide-react';
import type { CardItem } from '../types/page';
import { createLinkCard, createProfileCard, createSectionCard } from '../cards/registry';
import { PLATFORM_PRESETS } from '../data/platforms';

interface AddCardModalProps {
  open: boolean;
  onClose: () => void;
  onAddCard: (card: CardItem) => void;
}

export function AddCardModal({ open, onClose, onAddCard }: AddCardModalProps) {
  if (!open) return null;

  const pick = (card: CardItem) => {
    onAddCard(card);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#131517]/40 backdrop-blur-[4px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="添加卡片模块"
        className="w-full sm:max-w-[560px] max-h-[85vh] bg-[var(--bg)] text-[var(--ink)] border border-[var(--line)] rounded-t-[16px] sm:rounded-[14px] shadow-[var(--shadow-lg)] overflow-hidden flex flex-col bc-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 bg-[var(--bg-subtle)] border-b border-[var(--line)] flex items-center justify-between">
          <div>
            <h2 className="text-[15px] font-semibold">添加卡片模块</h2>
            <p className="text-[12px] text-[var(--ink-3)] mt-0.5">
              选择任意积木放入画布，随时可拖动换位或调整比例
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-[6px] hover:bg-[var(--bg-muted)] grid place-items-center text-[var(--ink-3)] hover:text-[var(--ink)] cursor-pointer"
            aria-label="关闭"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          <div>
            <div
              className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-3)] mb-2"
              style={{ fontFamily: 'var(--mono)' }}
            >
              CORE BLOCKS · 基础模块
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => pick(createProfileCard())}
                className="flex items-start gap-3 p-3 rounded-[10px] border border-[var(--line)] hover:border-[var(--line-strong)] hover:bg-[var(--bg-subtle)] text-left transition cursor-pointer"
              >
                <span className="bc-monogram w-9 h-9 text-[11px] rounded-[8px] bg-[#141517]">
                  ID
                </span>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold text-[var(--ink)]">个人名片卡片</div>
                  <div className="text-[12px] text-[var(--ink-3)] mt-0.5">
                    头像/徽标、简介、状态与标签
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => pick(createSectionCard())}
                className="flex items-start gap-3 p-3 rounded-[10px] border border-[var(--line)] hover:border-[var(--line-strong)] hover:bg-[var(--bg-subtle)] text-left transition cursor-pointer"
              >
                <span className="bc-monogram w-9 h-9 text-[11px] rounded-[8px] bg-[#525866]">
                  HD
                </span>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold text-[var(--ink)]">分组标题条</div>
                  <div className="text-[12px] text-[var(--ink-3)] mt-0.5">
                    将联系方式与作品区域清晰分隔
                  </div>
                </div>
              </button>
            </div>
          </div>

          <div>
            <div
              className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-3)] mb-2"
              style={{ fontFamily: 'var(--mono)' }}
            >
              SOCIAL &amp; LINKS · 常用平台一键预设
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {PLATFORM_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => pick(createLinkCard(preset.id))}
                  className="flex items-center gap-2.5 p-2.5 rounded-[8px] border border-[var(--line)] hover:border-[var(--line-strong)] hover:bg-[var(--bg-subtle)] text-left transition cursor-pointer"
                >
                  <span
                    className="bc-monogram w-7 h-7 text-[10px] rounded-[6px]"
                    style={{ backgroundColor: preset.accentColor }}
                  >
                    {preset.monogram}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-semibold text-[var(--ink)] truncate">
                      {preset.label}
                    </div>
                    <div
                      className="text-[10.5px] text-[var(--ink-3)] truncate"
                      style={{ fontFamily: 'var(--mono)' }}
                    >
                      {preset.actionType === 'copy' ? '一键复制' : '打开网址'}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
