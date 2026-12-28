import { useState, type ChangeEvent, type FormEvent } from 'react';
import { X, FileCode2, Download, Upload, Cloud, Lock, LogOut, CheckCircle2 } from 'lucide-react';
import type { PageDocument } from '../types/page';
import type { CloudStatus } from '../utils/cloudApi';
import { downloadStandaloneHtml } from '../utils/htmlExporter';
import { downloadJsonBackup, parseJsonBackupFile } from '../utils/storage';

interface PublishExportModalProps {
  open: boolean;
  page: PageDocument;
  cloudStatus: CloudStatus;
  onClose: () => void;
  onImportPage: (next: PageDocument) => void;
  onCloudLogin: (password: string) => Promise<void>;
  onCloudLogout: () => Promise<void>;
  onCloudPublish: () => Promise<void>;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

export function PublishExportModal({
  open,
  page,
  cloudStatus,
  onClose,
  onImportPage,
  onCloudLogin,
  onCloudLogout,
  onCloudPublish,
  onNotify,
}: PublishExportModalProps) {
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const handleExportHtml = () => {
    downloadStandaloneHtml(page);
    onNotify('独立网页文件已下载，双击即可在浏览器打开', 'success');
  };

  const handleExportJson = () => {
    downloadJsonBackup(page);
    onNotify('配置备份文件 (.json) 已下载');
  };

  const handleImportJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const next = await parseJsonBackupFile(file);
      onImportPage(next);
      onNotify('已成功导入并恢复主页配置', 'success');
      onClose();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '导入失败', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;
    setBusy(true);
    try {
      await onCloudLogin(password);
      setPassword('');
    } finally {
      setBusy(false);
    }
  };

  const handlePublish = async () => {
    setBusy(true);
    try {
      await onCloudPublish();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#131517]/40 backdrop-blur-[4px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="发布与导出个人网站"
        className="w-full sm:max-w-[540px] max-h-[88vh] bg-[var(--bg)] text-[var(--ink)] border border-[var(--line)] rounded-t-[16px] sm:rounded-[14px] shadow-[var(--shadow-lg)] overflow-hidden flex flex-col bc-rise"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 bg-[var(--bg-subtle)] border-b border-[var(--line)] flex items-center justify-between">
          <div>
            <h2 className="text-[15px] font-semibold">发布与导出个人网站</h2>
            <p className="text-[12px] text-[var(--ink-3)] mt-0.5">
              零依赖单文件导出，或一键同步至 Cloudflare 全球边缘网络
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

        <div className="p-5 overflow-y-auto space-y-4">
          {/* Option 1: Standalone Single-File HTML */}
          <section className="p-4 rounded-[12px] border border-[var(--line)] bg-[var(--bg-subtle)] space-y-3">
            <div className="flex items-start gap-3">
              <span className="w-9 h-9 rounded-[8px] bg-[var(--btn-dark)] text-white grid place-items-center shrink-0">
                <FileCode2 className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-[14px] font-semibold text-[var(--ink)]">
                    方式一：导出独立单文件网页 (.html)
                  </h3>
                  <span className="bc-pill-status bc-pill-fit">推荐 · 零门槛</span>
                </div>
                <p className="text-[12.5px] text-[var(--ink-2)] mt-1 leading-[1.58]">
                  将头像、建筑级样式、响应式网格与「点击复制微信号」打包成 1 个独立文件。双击离线打开，或直接拖进 Cloudflare Pages / GitHub Pages 免费上线。
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleExportHtml}
              className="bc-btn-dark w-full !min-h-[38px] cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>立即下载独立个人网页 (.html)</span>
            </button>
          </section>

          {/* Option 2: Cloudflare Cloud Publish */}
          <section className="p-4 rounded-[12px] border border-[var(--line)] bg-[var(--bg)] space-y-3">
            <div className="flex items-start gap-3">
              <span className="w-9 h-9 rounded-[8px] bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] grid place-items-center shrink-0">
                <Cloud className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <h3 className="text-[14px] font-semibold text-[var(--ink)]">
                  方式二：Cloudflare 云端在线发布
                </h3>
                <p className="text-[12.5px] text-[var(--ink-2)] mt-1 leading-[1.58]">
                  部署至 Cloudflare Workers + KV 后，访客直达公开主页；站长验证管理密码即可在线拖拽修改并全球同步。
                </p>
              </div>
            </div>

            {!cloudStatus.available ? (
              <div className="text-[12px] text-[var(--ink-2)] bg-[var(--bg-subtle)] border border-[var(--line)] rounded-[8px] p-3 leading-[1.55]">
                当前正运行在 <strong className="text-[var(--ink)]">本地 / App 离线模式</strong>，所有编辑已自动保存在本机。按项目 README 部署至 Cloudflare Workers 即可自动启用云端同步。
              </div>
            ) : !cloudStatus.configured ? (
              <div className="text-[12px] text-[var(--reach-fg)] bg-[var(--reach-bg)] border border-[var(--reach-border)] rounded-[8px] p-3">
                已连接 Cloudflare 后端，但尚未配置 <code>ADMIN_PASSWORD</code> 环境变量。请在 Cloudflare 后台设置密码并绑定 <code>LINKS_KV</code>。
              </div>
            ) : cloudStatus.authenticated ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-[12px] text-[var(--fit-fg)] bg-[var(--fit-bg)] border border-[var(--fit-border)] rounded-[8px] px-3 py-2">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <CheckCircle2 className="w-4 h-4" />
                    已解锁站长发布权限
                  </span>
                  <button
                    type="button"
                    onClick={onCloudLogout}
                    className="inline-flex items-center gap-1 text-[var(--ink-2)] hover:text-[var(--stretch-fg)] font-medium cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    退出锁定
                  </button>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handlePublish}
                  className="bc-btn-dark w-full !min-h-[38px] cursor-pointer"
                >
                  <Cloud className="w-4 h-4" />
                  <span>{busy ? '正在发布至云端…' : '一键发布当前画布至公开主页'}</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleLoginSubmit} className="flex gap-2">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="输入管理密码（ADMIN_PASSWORD）"
                  className="flex-1 h-[36px] px-3 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[13px] text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)]"
                  required
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="bc-btn-dark !min-h-[36px] !px-3.5 shrink-0 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>{busy ? '验证中' : '解锁发布'}</span>
                </button>
              </form>
            )}
          </section>

          {/* Option 3: JSON Backup */}
          <section className="pt-3 border-t border-[var(--line)]">
            <div
              className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-3)] mb-2"
              style={{ fontFamily: 'var(--mono)' }}
            >
              BACKUP &amp; MIGRATION · 数据备份与跨设备迁移
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleExportJson}
                className="bc-btn-outline !min-h-[36px] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>导出备份 (.json)</span>
              </button>
              <label className="bc-btn-outline !min-h-[36px] cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>导入备份恢复</span>
                <input
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={handleImportJson}
                />
              </label>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
