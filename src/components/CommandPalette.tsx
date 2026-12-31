import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, Plus, Palette, Download, Eye, Undo2, ArrowRight } from 'lucide-react';
import type { CardItem, ThemePresetId } from '../types/page';
import { PLATFORM_PRESETS } from '../data/platforms';
import { THEME_LIST } from '../data/themes';
import {
  createImageCard,
  createLinkCard,
  createNoteCard,
  createProfileCard,
  createQrCodeCard,
  createSectionCard,
  createSpacerCard,
} from '../cards/registry';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onEnterWorkspace: () => void;
  onAddCard: (card: CardItem) => void;
  onSelectTheme: (preset: ThemePresetId) => void;
  onOpenExport: () => void;
  onOpenInstall: () => void;
  onToggleFullscreenPreview: () => void;
  onUndo: () => void;
}

interface CommandEntry {
  id: string;
  group: '常用操作' | '添加卡片模块' | '切换视觉主题';
  title: string;
  subtitle: string;
  badge?: string;
  badgeColor?: string;
  keywords: string;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onEnterWorkspace,
  onAddCard,
  onSelectTheme,
  onOpenExport,
  onOpenInstall,
  onToggleFullscreenPreview,
  onUndo,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const entries = useMemo<CommandEntry[]>(() => {
    const quickActions: CommandEntry[] = [
      {
        id: 'act-open-studio',
        group: '常用操作',
        title: '进入独立全屏工作台 (/studio)',
        subtitle: '左侧分类卡片库 + 中间拖拽画布 + 右侧常驻属性检查器',
        badge: 'ST',
        badgeColor: '#266df0',
        keywords: 'studio workspace 工作台 画布 编辑',
        run: onEnterWorkspace,
      },
      {
        id: 'act-add-profile',
        group: '常用操作',
        title: '新增一张个人名片卡片',
        subtitle: '头像、昵称、简介、状态与标签',
        badge: 'ID',
        badgeColor: '#141517',
        keywords: 'profile 个人 名片 头像 简介',
        run: () => onAddCard(createProfileCard()),
      },
      {
        id: 'act-add-section',
        group: '常用操作',
        title: '新增一个分组标题条',
        subtitle: '用于分隔「联系我」「作品集」「常用入口」',
        badge: 'HD',
        badgeColor: '#525866',
        keywords: 'section 分组 标题 分隔',
        run: () => onAddCard(createSectionCard()),
      },
      {
        id: 'act-add-image',
        group: '常用操作',
        title: '新增一张图片 / 作品集卡片',
        subtitle: '上传摄影作品或海报，访客点击可放大查看',
        badge: 'IMG',
        badgeColor: '#0f766e',
        keywords: 'image photo gallery 图片 相册 作品集 海报',
        run: () => onAddCard(createImageCard()),
      },
      {
        id: 'act-add-note',
        group: '常用操作',
        title: '新增一张文字便签 / 签名卡',
        subtitle: '展示座右铭、近期动态或待办清单',
        badge: 'NT',
        badgeColor: '#8e6f3e',
        keywords: 'note quote text 便签 文字 座右铭 动态',
        run: () => onAddCard(createNoteCard()),
      },
      {
        id: 'act-add-qrcode',
        group: '常用操作',
        title: '新增一张二维码弹窗卡片',
        subtitle: '上传微信/公众号/赞赏码，点击高清弹出扫码',
        badge: 'QR',
        badgeColor: '#0e8345',
        keywords: 'qrcode qr 微信 公众号 二维码 扫码',
        run: () => onAddCard(createQrCodeCard()),
      },
      {
        id: 'act-add-spacer',
        group: '常用操作',
        title: '新增一个空白留白占位卡',
        subtitle: '预览和导出时透明隐藏，在网格中自由制造留白',
        badge: 'SP',
        badgeColor: '#868c98',
        keywords: 'spacer 空白 留白 占位',
        run: () => onAddCard(createSpacerCard()),
      },
      {
        id: 'act-export',
        group: '常用操作',
        title: '导出独立网页 (.html) / 云端发布',
        subtitle: '零依赖单文件下载，或发布到 Cloudflare KV',
        keywords: 'export html 导出 发布 下载 云端 备份',
        run: onOpenExport,
      },
      {
        id: 'act-preview',
        group: '常用操作',
        title: '全屏沉浸预览最终主页效果',
        subtitle: '隐藏工作台工具栏，以访客视角测试点击与复制',
        keywords: 'preview 预览 全屏 访客',
        run: onToggleFullscreenPreview,
      },
      {
        id: 'act-install',
        group: '常用操作',
        title: '安装 BentoCraft PWA App',
        subtitle: '添加到电脑或手机桌面，断网也能继续搭网页',
        keywords: 'install app pwa 安装 桌面 手机',
        run: onOpenInstall,
      },
      {
        id: 'act-undo',
        group: '常用操作',
        title: '撤销上一步修改',
        subtitle: '快捷键 ⌘Z / Ctrl+Z',
        keywords: 'undo 撤销 回退',
        run: onUndo,
      },
    ];

    const platformCards: CommandEntry[] = PLATFORM_PRESETS.map((p) => ({
      id: `add-${p.id}`,
      group: '添加卡片模块',
      title: `添加「${p.label}」卡片`,
      subtitle: `${p.enName} · ${p.actionType === 'copy' ? '一键复制模式' : '打开链接模式'}`,
      badge: p.monogram,
      badgeColor: p.accentColor,
      keywords: `${p.label} ${p.enName} ${p.id} ${p.monogram} ${p.defaultTitle}`,
      run: () => onAddCard(createLinkCard(p.id)),
    }));

    const themes: CommandEntry[] = THEME_LIST.map((t) => ({
      id: `theme-${t.id}`,
      group: '切换视觉主题',
      title: `切换主题：${t.name}`,
      subtitle: t.tagline,
      badge: t.code,
      badgeColor: t.isDark ? '#141517' : '#266df0',
      keywords: `theme 主题 换肤 皮肤 ${t.name} ${t.code} ${t.tagline}`,
      run: () => onSelectTheme(t.id),
    }));

    return [...quickActions, ...platformCards, ...themes];
  }, [onAddCard, onEnterWorkspace, onOpenExport, onOpenInstall, onSelectTheme, onToggleFullscreenPreview, onUndo]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries.slice(0, 14);
    return entries.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [entries, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const execute = (item: CommandEntry) => {
    item.run();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#131517]/40 backdrop-blur-[4px] flex items-start justify-center pt-[10vh] px-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="快捷命令搜索"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[580px] bg-[var(--bg)] border border-[var(--line)] rounded-[14px] shadow-[var(--shadow-lg)] overflow-hidden bc-rise"
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-2.5 px-4 h-[52px] border-b border-[var(--line)]">
          <Search className="w-4 h-4 text-[var(--ink-3)] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((i) =>
                  filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
                );
              } else if (e.key === 'Enter' && filtered[activeIndex]) {
                e.preventDefault();
                execute(filtered[activeIndex]);
              }
            }}
            placeholder="搜索小红书、微信、B站、切换主题、导出网页..."
            className="flex-1 h-full bg-transparent text-[14px] text-[var(--ink)] placeholder:text-[var(--ink-3)] outline-none"
          />
          <kbd className="bc-kbd">ESC</kbd>
        </div>

        {/* Results */}
        <div className="max-h-[380px] overflow-y-auto py-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-[13px] text-[var(--ink-3)]">
              没有找到与「{query}」匹配的卡片或命令
            </div>
          ) : (
            filtered.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => execute(item)}
                  className={`w-full px-4 py-2.5 flex items-center gap-3 text-left transition-colors cursor-pointer ${
                    selected ? 'bg-[var(--bg-subtle)]' : 'bg-transparent'
                  }`}
                >
                  {item.badge ? (
                    <span
                      className="bc-monogram w-7 h-7 text-[10px]"
                      style={{ backgroundColor: item.badgeColor || '#141517' }}
                    >
                      {item.badge.slice(0, 3)}
                    </span>
                  ) : (
                    <span className="w-7 h-7 rounded-[6px] bg-[var(--bg-muted)] border border-[var(--line)] grid place-items-center text-[var(--ink-2)] shrink-0">
                      {item.id === 'act-export' ? (
                        <Download className="w-3.5 h-3.5" />
                      ) : item.id === 'act-preview' ? (
                        <Eye className="w-3.5 h-3.5" />
                      ) : item.id === 'act-undo' ? (
                        <Undo2 className="w-3.5 h-3.5" />
                      ) : item.group === '切换视觉主题' ? (
                        <Palette className="w-3.5 h-3.5" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" />
                      )}
                    </span>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="text-[13.5px] font-medium text-[var(--ink)] truncate">
                      {item.title}
                    </div>
                    <div className="text-[12px] text-[var(--ink-3)] truncate">{item.subtitle}</div>
                  </div>

                  <span
                    className="hidden sm:inline-block text-[10.5px] text-[var(--ink-3)] px-1.5 py-0.5 rounded-[4px] bg-[var(--bg-muted)] border border-[var(--line)] shrink-0"
                    style={{ fontFamily: 'var(--mono)' }}
                  >
                    {item.group}
                  </span>

                  <ArrowRight
                    className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                      selected ? 'opacity-100 text-[var(--accent)]' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-4 py-2.5 bg-[var(--bg-subtle)] border-t border-[var(--line)] flex items-center justify-between text-[11.5px] text-[var(--ink-3)]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="bc-kbd">↑</kbd>
              <kbd className="bc-kbd">↓</kbd>
              切换
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="bc-kbd">↵</kbd>
              执行
            </span>
          </div>
          <span style={{ fontFamily: 'var(--mono)' }}>BENTOCRAFT COMMAND</span>
        </div>
      </div>
    </div>
  );
}
