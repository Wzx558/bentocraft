import { X, RotateCcw, FilePlus2 } from 'lucide-react';
import type { PageDocument, PageTheme } from '../types/page';
import { AppearanceControls } from './AppearanceControls';

interface ThemeModalProps {
  open: boolean;
  page: PageDocument;
  onClose: () => void;
  onPatchTheme: (partial: Partial<PageTheme>) => void;
  onChangeMeta: (meta: PageDocument['meta']) => void;
  onLoadStarter: () => void;
  onResetBlank: () => void;
  onNotify?: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

const INPUT_CLS =
  'w-full px-3 py-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-[13px] shadow-[var(--shadow-xs)] focus:outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)] transition';

export function ThemeModal({
  open,
  page,
  onClose,
  onPatchTheme,
  onChangeMeta,
  onLoadStarter,
  onResetBlank,
  onNotify,
}: ThemeModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#131517]/40 backdrop-blur-[4px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="外观与主题自定义"
        className="w-full sm:max-w-[540px] max-h-[88vh] bg-[var(--bg)] text-[var(--ink)] border border-[var(--line)] rounded-t-[16px] sm:rounded-[14px] shadow-[var(--shadow-lg)] overflow-hidden flex flex-col bc-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 bg-[var(--bg-subtle)] border-b border-[var(--line)] flex items-center justify-between">
          <div>
            <h2 className="text-[15px] font-semibold">全维度外观与排版定制</h2>
            <p className="text-[12px] text-[var(--ink-3)] mt-0.5">
              4 种卡片材质 · 自定义壁纸/渐变 · 3 套字体 · 网格/自由双画布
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
          <AppearanceControls
            theme={page.theme}
            onPatchTheme={onPatchTheme}
            onNotify={onNotify}
          />

          <div className="space-y-3 pt-4 border-t border-[var(--line)]">
            <div className="text-[11.5px] font-semibold text-[var(--ink-2)]">网页标题与页脚</div>
            <div>
              <label className="block text-[11px] font-medium text-[var(--ink-3)] mb-1">
                浏览器标签页标题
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
              <label className="block text-[11px] font-medium text-[var(--ink-3)] mb-1">
                独立主页底部署名（可留空）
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

          <div className="pt-3 border-t border-[var(--line)] flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                onLoadStarter();
                onClose();
              }}
              className="bc-btn-outline !min-h-[32px] !text-[12px] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              载入示范主页模板
            </button>
            <button
              type="button"
              onClick={() => {
                onResetBlank();
                onClose();
              }}
              className="bc-btn-outline !min-h-[32px] !text-[12px] hover:!border-[var(--stretch-border)] hover:!text-[var(--stretch-fg)] cursor-pointer"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              清空从零开始
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
