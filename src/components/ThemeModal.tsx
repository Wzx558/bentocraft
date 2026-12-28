import { X, RotateCcw, FilePlus2, Check } from 'lucide-react';
import type { PageDocument, RadiusPresetId, ThemePresetId } from '../types/page';
import { RADIUS_PRESETS, THEME_LIST } from '../data/themes';

interface ThemeModalProps {
  open: boolean;
  page: PageDocument;
  onClose: () => void;
  onChangeTheme: (preset: ThemePresetId, radius: RadiusPresetId) => void;
  onChangeMeta: (meta: PageDocument['meta']) => void;
  onLoadStarter: () => void;
  onResetBlank: () => void;
}

const INPUT_CLS =
  'w-full px-3 py-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-[13px] shadow-[var(--shadow-xs)] focus:outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)] transition';

export function ThemeModal({
  open,
  page,
  onClose,
  onChangeTheme,
  onChangeMeta,
  onLoadStarter,
  onResetBlank,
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
        aria-label="主题与页面设置"
        className="w-full sm:max-w-[520px] max-h-[86vh] bg-[var(--bg)] text-[var(--ink)] border border-[var(--line)] rounded-t-[16px] sm:rounded-[14px] shadow-[var(--shadow-lg)] overflow-hidden flex flex-col bc-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 bg-[var(--bg-subtle)] border-b border-[var(--line)] flex items-center justify-between">
          <div>
            <h2 className="text-[15px] font-semibold">主题风格与页面信息</h2>
            <p className="text-[12px] text-[var(--ink-3)] mt-0.5">
              切换建筑级配色方案与圆角比例，工作台与导出网页实时同步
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
            <div className="text-[11.5px] font-semibold text-[var(--ink-2)] mb-2">
              选择主页视觉主题
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {THEME_LIST.map((theme) => {
                const active = page.theme.preset === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onChangeTheme(theme.id, page.theme.radius)}
                    className={`flex items-center justify-between gap-2.5 p-3 rounded-[10px] border text-left transition cursor-pointer ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--line)] hover:border-[var(--line-strong)] bg-[var(--bg)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[13px] font-semibold text-[var(--ink)]">
                          {theme.name}
                        </span>
                        {active && <Check className="w-3.5 h-3.5 text-[var(--accent)]" />}
                      </div>
                      <div className="text-[11px] text-[var(--ink-3)] truncate mt-0.5">
                        {theme.tagline}
                      </div>
                    </div>
                    <div className="flex -space-x-1 shrink-0">
                      {theme.previewSwatches.map((hex, idx) => (
                        <span
                          key={idx}
                          className="w-4 h-4 rounded-full border border-black/15"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-[11.5px] font-semibold text-[var(--ink-2)] mb-2">卡片圆角体系</div>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(RADIUS_PRESETS) as RadiusPresetId[]).map((id) => {
                const active = page.theme.radius === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onChangeTheme(page.theme.preset, id)}
                    className={`py-2 px-3 rounded-[8px] border text-[12px] font-medium transition cursor-pointer ${
                      active
                        ? 'border-[var(--btn-dark)] bg-[var(--btn-dark)] text-white'
                        : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-2)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    {RADIUS_PRESETS[id].label} ({RADIUS_PRESETS[id].code})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-[var(--line)]">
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
