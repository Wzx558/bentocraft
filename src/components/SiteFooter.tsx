import type { CardItem } from '../types/page';
import { createLinkCard, createProfileCard } from '../cards/registry';

interface SiteFooterProps {
  onEnterWorkspace: () => void;
  onAddCard: (card: CardItem) => void;
  onOpenExport: () => void;
  onOpenInstall: () => void;
  onOpenCommand: () => void;
}

export function SiteFooter({
  onEnterWorkspace,
  onAddCard,
  onOpenExport,
  onOpenInstall,
  onOpenCommand,
}: SiteFooterProps) {
  return (
    <footer className="bg-[var(--bg)] border-t border-[var(--line)] overflow-x-clip">
      <div className="bc-wrap bc-rail pt-14 pb-7">
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,0.78fr))] gap-9 pb-10 border-b border-[var(--line)]">
          {/* Brand Column */}
          <div>
            <a href="#studio" className="inline-flex items-center gap-2.5 text-[var(--ink)] font-semibold mb-3.5">
              <span className="w-[26px] h-[26px] rounded-[6px] bg-[var(--btn-dark)] text-white grid place-items-center shadow-[var(--shadow-btn)]">
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" aria-hidden="true">
                  <rect x="3" y="3" width="9" height="9" rx="2" fill="currentColor" />
                  <rect x="14" y="3" width="7" height="9" rx="2" fill="#4f8bff" />
                  <rect x="3" y="14" width="7" height="7" rx="2" fill="currentColor" fillOpacity="0.72" />
                  <rect x="12" y="14" width="9" height="7" rx="2" fill="currentColor" fillOpacity="0.92" />
                </svg>
              </span>
              <span className="text-[15px] font-semibold">BentoCraft</span>
            </a>
            <p className="text-[13px] leading-[1.65] text-[var(--ink-3)] max-w-[310px]">
              面向零基础用户的开源模块化个人主页搭建器。像搭积木一样拖拽卡片排版，支持离线 PWA App、单文件 HTML 导出与 Cloudflare 云端发布。
            </p>
            <div className="inline-flex items-center gap-2 mt-4 px-2.5 py-1.5 rounded-[5px] border border-[var(--line)] bg-[var(--bg-subtle)] text-[12px] text-[var(--ink-2)]">
              <span className="bc-live-pulse" aria-hidden="true" />
              <span>Local-First · 本地实时自动保存</span>
            </div>
          </div>

          {/* Column 1 */}
          <div className="flex flex-col gap-2 text-[13px]">
            <h4
              className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-3)] mb-1"
              style={{ fontFamily: 'var(--mono)' }}
            >
              工作台
            </h4>
            <a
              href="/studio"
              onClick={(e) => {
                e.preventDefault();
                onEnterWorkspace();
              }}
              className="text-[var(--ink-2)] hover:text-[var(--ink)]"
            >
              进入独立工作台
            </a>
            <a href="#capabilities" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
              3 秒换肤实验室
            </a>
            <a href="#catalog" className="text-[var(--ink-2)] hover:text-[var(--ink)]">
              预设卡片目录
            </a>
            <button
              type="button"
              onClick={onOpenCommand}
              className="text-left text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer"
            >
              快捷命令面板 (⌘K)
            </button>
          </div>

          {/* Column 2 */}
          <div className="flex flex-col gap-2 text-[13px]">
            <h4
              className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-3)] mb-1"
              style={{ fontFamily: 'var(--mono)' }}
            >
              常用卡片
            </h4>
            <button
              type="button"
              onClick={() => onAddCard(createProfileCard())}
              className="text-left text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer"
            >
              个人名片卡片
            </button>
            <button
              type="button"
              onClick={() => onAddCard(createLinkCard('xiaohongshu'))}
              className="text-left text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer"
            >
              小红书主页卡
            </button>
            <button
              type="button"
              onClick={() => onAddCard(createLinkCard('wechat'))}
              className="text-left text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer"
            >
              微信一键复制卡
            </button>
            <button
              type="button"
              onClick={() => onAddCard(createLinkCard('github'))}
              className="text-left text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer"
            >
              GitHub 开源项目卡
            </button>
            <button
              type="button"
              onClick={() => onAddCard(createLinkCard('website'))}
              className="text-left text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer"
            >
              任意网址自动识别卡
            </button>
          </div>

          {/* Column 3 */}
          <div className="flex flex-col gap-2 text-[13px]">
            <h4
              className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-3)] mb-1"
              style={{ fontFamily: 'var(--mono)' }}
            >
              发布与开源
            </h4>
            <button
              type="button"
              onClick={onOpenExport}
              className="text-left text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer"
            >
              导出独立单文件 HTML
            </button>
            <button
              type="button"
              onClick={onOpenExport}
              className="text-left text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer"
            >
              Cloudflare 云端公开同步
            </button>
            <button
              type="button"
              onClick={onOpenInstall}
              className="text-left text-[var(--ink-2)] hover:text-[var(--ink)] cursor-pointer"
            >
              安装桌面 / 手机 PWA App
            </button>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--ink-2)] hover:text-[var(--ink)]"
            >
              MIT 开源协议与贡献指南
            </a>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-5 text-[12px] text-[var(--ink-3)]">
          <span>
            BentoCraft 100% 开源免费（MIT License）。你的个人主页数据始终掌握在你自己的设备或私有云中。
          </span>
          <a
            href="#studio"
            className="font-medium text-[var(--ink-2)] hover:text-[var(--ink)] whitespace-nowrap"
          >
            返回顶部 ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
