import { X, Download, Smartphone, Laptop, CheckCircle2 } from 'lucide-react';

interface InstallAppModalProps {
  open: boolean;
  canPromptInstall: boolean;
  isStandalonePwa: boolean;
  onClose: () => void;
  onTriggerInstall: () => Promise<void>;
}

export function InstallAppModal({
  open,
  canPromptInstall,
  isStandalonePwa,
  onClose,
  onTriggerInstall,
}: InstallAppModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#131517]/40 backdrop-blur-[4px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="安装 BentoCraft App"
        className="w-full sm:max-w-[472px] bg-[var(--bg)] text-[var(--ink)] border border-[var(--line)] rounded-t-[16px] sm:rounded-[14px] shadow-[var(--shadow-lg)] overflow-hidden bc-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 bg-[var(--bg-subtle)] border-b border-[var(--line)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src="/icon.svg" alt="BentoCraft" className="w-7 h-7 rounded-[7px]" />
            <div>
              <h2 className="text-[14.5px] font-semibold">安装 BentoCraft 独立 App</h2>
              <p className="text-[11.5px] text-[var(--ink-3)]">
                添加到桌面或主屏幕，支持离线打开与本地自动保存
              </p>
            </div>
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

        <div className="p-5 space-y-3.5">
          {isStandalonePwa ? (
            <div className="p-3.5 rounded-[10px] bg-[var(--fit-bg)] border border-[var(--fit-border)] text-[var(--fit-fg)] flex items-center gap-2.5 text-[13px] font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              你当前已在独立安装的 BentoCraft App 窗口中运行。
            </div>
          ) : canPromptInstall ? (
            <div className="space-y-3">
              <p className="text-[13px] text-[var(--ink-2)] leading-[1.6]">
                当前浏览器支持原生一键安装。点击下方按钮即可把 BentoCraft 安装至电脑或手机桌面，无需通过应用商店。
              </p>
              <button
                type="button"
                onClick={onTriggerInstall}
                className="bc-btn-dark w-full !min-h-[40px] cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>立即安装 BentoCraft App</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="p-3.5 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--line)] space-y-1.5">
                <div className="flex items-center gap-2 text-[12.5px] font-semibold text-[var(--ink)]">
                  <Smartphone className="w-4 h-4 text-[var(--accent)]" />
                  iPhone / iPad（Safari 浏览器）
                </div>
                <p className="text-[12.5px] text-[var(--ink-2)] leading-[1.6]">
                  1. 点击屏幕底部中间的「分享」按钮<br />
                  2. 下滑点击「添加到主屏幕」即可像原生 App 一样启动
                </p>
              </div>

              <div className="p-3.5 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--line)] space-y-1.5">
                <div className="flex items-center gap-2 text-[12.5px] font-semibold text-[var(--ink)]">
                  <Laptop className="w-4 h-4 text-[var(--accent)]" />
                  桌面端（Chrome / Edge / macOS Safari）
                </div>
                <p className="text-[12.5px] text-[var(--ink-2)] leading-[1.6]">
                  · Chrome / Edge：点击地址栏最右侧的「安装」图标<br />
                  · macOS Safari：顶部菜单栏选择「文件」→「添加到程序坞」
                </p>
              </div>
            </div>
          )}

          <p
            className="text-[11px] text-[var(--ink-3)] text-center pt-1"
            style={{ fontFamily: 'var(--mono)' }}
          >
            LOCAL-FIRST · OFFLINE READY · MIT OPEN SOURCE
          </p>
        </div>
      </div>
    </div>
  );
}
