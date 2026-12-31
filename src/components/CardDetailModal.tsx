import { X, Copy, ExternalLink, QrCode } from 'lucide-react';
import type { PreviewModalPayload } from '../types/page';

interface CardDetailModalProps {
  payload: PreviewModalPayload | null;
  onClose: () => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

export function CardDetailModal({ payload, onClose, onNotify }: CardDetailModalProps) {
  if (!payload) return null;

  const handleCopy = async () => {
    if (!payload.copyText) return;
    try {
      await navigator.clipboard.writeText(payload.copyText);
      onNotify(`已复制：${payload.copyText}`, 'success');
    } catch {
      onNotify(`请手动复制：${payload.copyText}`, 'default');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[6px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] rounded-[16px] bg-[var(--bg)] text-[var(--ink)] border border-[var(--line)] shadow-[var(--shadow-lg)] overflow-hidden bc-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--line)] bg-[var(--bg-subtle)]">
          <div className="min-w-0">
            <h3 className="text-[14.5px] font-semibold text-[var(--ink)] truncate">
              {payload.title}
            </h3>
            {payload.subtitle && (
              <p className="text-[12px] text-[var(--ink-3)] truncate mt-0.5">{payload.subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭弹窗"
            className="w-7 h-7 rounded-[7px] hover:bg-[var(--bg-muted)] grid place-items-center text-[var(--ink-3)] hover:text-[var(--ink)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {payload.kind === 'qrcode' ? (
            <div className="flex flex-col items-center gap-3">
              {payload.image ? (
                <div className="p-3 bg-white rounded-[12px] border border-[var(--line)] shadow-[var(--shadow-xs)]">
                  <img
                    src={payload.image}
                    alt={payload.title}
                    className="w-56 h-56 object-contain"
                  />
                </div>
              ) : (
                <div className="w-48 h-48 rounded-[12px] border border-dashed border-[var(--line-strong)] flex flex-col items-center justify-center gap-2 text-[var(--ink-3)]">
                  <QrCode className="w-10 h-10 opacity-50" />
                  <span className="text-[12px]">尚未上传二维码图片</span>
                </div>
              )}
              <p className="text-[12px] text-[var(--ink-3)]">长按保存或使用微信扫一扫</p>
            </div>
          ) : payload.image ? (
            <div className="rounded-[10px] overflow-hidden border border-[var(--line)] bg-[var(--bg-subtle)]">
              <img
                src={payload.image}
                alt={payload.title}
                className="w-full max-h-[380px] object-contain mx-auto"
              />
            </div>
          ) : null}

          {payload.body && (
            <div className="text-[13.5px] leading-[1.68] text-[var(--ink-2)] whitespace-pre-wrap">
              {payload.body}
            </div>
          )}

          {(payload.copyText || payload.linkUrl) && (
            <div className="flex items-center gap-2 pt-2 border-t border-[var(--line-subtle)] flex-wrap">
              {payload.copyText && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="bc-btn-dark flex-1 !min-h-[36px] !text-[12.5px] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span className="truncate">复制：{payload.copyText}</span>
                </button>
              )}
              {payload.linkUrl && (
                <a
                  href={payload.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bc-btn-outline flex-1 !min-h-[36px] !text-[12.5px] cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>打开相关链接</span>
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
