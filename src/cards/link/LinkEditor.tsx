import { useRef, useState } from 'react';
import { Sparkles, Loader2, Upload, Trash2, Image as ImageIcon } from 'lucide-react';
import type { LinkCardData, LinkIconMode } from '../../types/page';
import { PLATFORM_PRESETS } from '../../data/platforms';
import { CURATED_EMOJIS, CURATED_ICONS } from '../../data/icons';
import { ACCENT_COLOR_SWATCHES, CARD_COLOR_SWATCHES } from '../../data/themes';
import { fetchSiteMeta } from '../../utils/metaFetcher';
import { compressGeneralImageFile } from '../../utils/image';

interface LinkEditorProps {
  data: LinkCardData;
  onChange: (next: LinkCardData) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

const INPUT_CLS =
  'w-full px-3 py-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-[13px] shadow-[var(--shadow-xs)] focus:outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)] transition';

export function LinkEditor({ data, onChange, onNotify }: LinkEditorProps) {
  const [fetching, setFetching] = useState(false);
  const [uploading, setUploading] = useState(false);
  const coverRef = useRef<HTMLInputElement>(null);
  const modalImgRef = useRef<HTMLInputElement>(null);

  const patch = (partial: Partial<LinkCardData>) => {
    onChange({ ...data, ...partial });
  };

  const iconMode: LinkIconMode = data.iconMode || (data.icon ? 'image' : 'monogram');

  const handleApplyPlatform = (platformId: string) => {
    const preset = PLATFORM_PRESETS.find((p) => p.id === platformId);
    if (!preset) return;
    patch({
      platform: preset.id,
      title: preset.defaultTitle,
      subtitle: preset.defaultSubtitle,
      actionType: preset.actionType,
      buttonLabel: preset.defaultButton,
      iconMode: 'monogram',
      iconEmoji: preset.monogram,
      icon: '',
      accentColor: preset.accentColor,
      url: preset.defaultUrl || data.url,
    });
  };

  const handleAutoFetch = async () => {
    if (!data.url.trim()) {
      onNotify('请先在上方粘贴一个网址', 'default');
      return;
    }
    setFetching(true);
    try {
      const meta = await fetchSiteMeta(data.url);
      patch({
        url: meta.url,
        title: meta.title || data.title,
        subtitle: meta.description || data.subtitle,
        icon: meta.icon || data.icon,
        iconMode: meta.icon ? 'image' : iconMode,
      });
      onNotify(
        meta.source === 'server'
          ? '已自动抓取网站标题、简介与图标'
          : '已智能补全网站名称与图标',
        'success'
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '网址识别失败', 'error');
    } finally {
      setFetching(false);
    }
  };

  const handleUploadImage = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'coverImage' | 'modalImage'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const compressed = await compressGeneralImageFile(file, 880, 220000);
      patch({ [field]: compressed });
      onNotify(field === 'coverImage' ? '卡片封面图已应用' : '弹窗配图已上传', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '图片处理失败', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-4">
      {/* Platform Quick Presets */}
      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1.5">
          快捷平台预设
        </label>
        <div className="grid grid-cols-3 gap-1.5 max-h-[120px] overflow-y-auto pr-0.5">
          {PLATFORM_PRESETS.map((p) => {
            const active = data.platform === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleApplyPlatform(p.id)}
                className={`flex items-center gap-1.5 px-2 py-1.5 rounded-[7px] border text-[11.5px] font-medium transition cursor-pointer ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]'
                    : 'border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--bg-subtle)] text-[var(--ink-2)]'
                }`}
              >
                <span
                  className="bc-monogram w-[18px] h-[18px] text-[8.5px] rounded-[4px]"
                  style={{ backgroundColor: p.accentColor }}
                >
                  {p.monogram}
                </span>
                <span className="truncate">{p.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Mode Toggle: URL / Copy / Modal */}
      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1.5">
          访客点击动作
        </label>
        <div className="grid grid-cols-3 gap-1 p-0.5 rounded-[8px] bg-[var(--bg-muted)] border border-[var(--line)]">
          {[
            { id: 'url' as const, label: '跳转链接' },
            { id: 'copy' as const, label: '一键复制' },
            { id: 'modal' as const, label: '弹窗详情' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                patch({
                  actionType: tab.id,
                  buttonLabel:
                    tab.id === 'copy'
                      ? '复制'
                      : tab.id === 'modal'
                        ? '查看详情'
                        : '访问',
                })
              }
              className={`py-1.5 rounded-[6px] text-[11.5px] font-medium transition cursor-pointer ${
                data.actionType === tab.id
                  ? 'bg-[var(--bg)] text-[var(--ink)] shadow-[var(--shadow-xs)] font-semibold'
                  : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Action Target Inputs */}
      {data.actionType === 'url' && (
        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
            目标网址（支持自动识别标题与图标）
          </label>
          <div className="flex gap-1.5">
            <input
              type="url"
              value={data.url}
              onChange={(e) => patch({ url: e.target.value })}
              placeholder="https://github.com/yourname"
              className={`${INPUT_CLS} !text-[12.5px]`}
            />
            <button
              type="button"
              disabled={fetching}
              onClick={handleAutoFetch}
              className="bc-btn-dark !min-h-[36px] !px-2.5 !text-[11.5px] shrink-0 cursor-pointer"
            >
              {fetching ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>识别</span>
            </button>
          </div>
        </div>
      )}

      {data.actionType === 'copy' && (
        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
            点击复制的内容（微信号 / 邮箱 / 邀请码）
          </label>
          <input
            type="text"
            value={data.copyValue}
            maxLength={100}
            onChange={(e) => patch({ copyValue: e.target.value })}
            placeholder="例如：my_wechat_id"
            className={INPUT_CLS}
            style={{ fontFamily: 'var(--mono)' }}
          />
        </div>
      )}

      {data.actionType === 'modal' && (
        <div className="p-3 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--line)] space-y-2.5">
          <div className="text-[11.5px] font-semibold text-[var(--ink-2)]">弹窗详情内容</div>
          <input
            type="text"
            value={data.modalTitle || ''}
            maxLength={60}
            onChange={(e) => patch({ modalTitle: e.target.value })}
            placeholder="弹窗标题（留空默认用卡片标题）"
            className={`${INPUT_CLS} !text-[12px]`}
          />
          <textarea
            rows={3}
            value={data.modalBody || ''}
            maxLength={500}
            onChange={(e) => patch({ modalBody: e.target.value })}
            placeholder="输入点击后展示的详细介绍、合作说明或联系方式…"
            className={`${INPUT_CLS} !text-[12px] resize-none leading-relaxed`}
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-[var(--ink-3)]">弹窗配图（可选，如二维码/海报）</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={uploading}
                onClick={() => modalImgRef.current?.click()}
                className="bc-btn-outline !min-h-[26px] !px-2 !text-[11px] cursor-pointer"
              >
                <Upload className="w-3 h-3" />
                <span>上传配图</span>
              </button>
              {data.modalImage && (
                <button
                  type="button"
                  onClick={() => patch({ modalImage: '' })}
                  className="w-6 h-6 rounded-[6px] border border-[var(--line)] bg-[var(--bg)] grid place-items-center text-[var(--ink-3)] hover:text-[var(--stretch-fg)] cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
            <input
              ref={modalImgRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleUploadImage(e, 'modalImage')}
              className="hidden"
            />
          </div>
        </div>
      )}

      {/* Title, Subtitle, Button & Visibility */}
      <div className="space-y-2.5">
        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
            卡片主标题
          </label>
          <input
            type="text"
            value={data.title}
            maxLength={50}
            onChange={(e) => patch({ title: e.target.value })}
            placeholder="例如：小红书 · 生活记录"
            className={INPUT_CLS}
          />
        </div>

        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
            一句话描述
          </label>
          <textarea
            rows={2}
            value={data.subtitle}
            maxLength={100}
            onChange={(e) => patch({ subtitle: e.target.value })}
            placeholder="简短介绍这个入口的内容"
            className={`${INPUT_CLS} resize-none`}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
              右上角按钮文案
            </label>
            <input
              type="text"
              value={data.buttonLabel}
              maxLength={16}
              onChange={(e) => patch({ buttonLabel: e.target.value })}
              placeholder="去关注 / 复制"
              className={INPUT_CLS}
            />
          </div>
          <div className="flex flex-col justify-end gap-1">
            <label className="flex items-center gap-1.5 text-[11.5px] text-[var(--ink-2)] cursor-pointer">
              <input
                type="checkbox"
                checked={data.showSubtitle !== false}
                onChange={(e) => patch({ showSubtitle: e.target.checked })}
                className="accent-[var(--accent)]"
              />
              显示描述文字
            </label>
            <label className="flex items-center gap-1.5 text-[11.5px] text-[var(--ink-2)] cursor-pointer">
              <input
                type="checkbox"
                checked={data.showButton !== false}
                onChange={(e) => patch({ showButton: e.target.checked })}
                className="accent-[var(--accent)]"
              />
              显示右上角按钮
            </label>
          </div>
        </div>
      </div>

      {/* Rich Icon Picker: Monogram / Lucide / Emoji / Image */}
      <div className="p-3 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--line)] space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="text-[11.5px] font-semibold text-[var(--ink-2)]">图标样式</label>
          <div className="inline-flex p-0.5 rounded-[7px] bg-[var(--bg-muted)] border border-[var(--line)] text-[10.5px]">
            {(
              [
                { id: 'monogram', label: '字母' },
                { id: 'lucide', label: '图标库' },
                { id: 'emoji', label: 'Emoji' },
                { id: 'image', label: '图片' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => patch({ iconMode: m.id })}
                className={`px-2 py-0.5 rounded-[5px] font-medium transition cursor-pointer ${
                  iconMode === m.id
                    ? 'bg-[var(--bg)] text-[var(--ink)] shadow-[var(--shadow-xs)]'
                    : 'text-[var(--ink-3)]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {iconMode === 'monogram' && (
          <input
            type="text"
            value={data.iconEmoji}
            maxLength={3}
            onChange={(e) => patch({ iconEmoji: e.target.value.toUpperCase() })}
            placeholder="XH / GH / WEB"
            className={`${INPUT_CLS} !py-1.5 !text-[12px] uppercase`}
            style={{ fontFamily: 'var(--mono)' }}
          />
        )}

        {iconMode === 'lucide' && (
          <div className="grid grid-cols-6 gap-1.5">
            {CURATED_ICONS.map(({ id, label, Icon }) => {
              const active = data.lucideIcon === id;
              return (
                <button
                  key={id}
                  type="button"
                  title={label}
                  onClick={() => patch({ iconMode: 'lucide', lucideIcon: id })}
                  className={`h-8 rounded-[7px] border grid place-items-center transition cursor-pointer ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-2)] hover:border-[var(--line-strong)]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </button>
              );
            })}
          </div>
        )}

        {iconMode === 'emoji' && (
          <div className="space-y-2">
            <div className="grid grid-cols-8 gap-1">
              {CURATED_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => patch({ iconMode: 'emoji', iconEmoji: em })}
                  className={`h-7 rounded-[6px] border text-[14px] grid place-items-center cursor-pointer ${
                    data.iconEmoji === em
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--bg-muted)]'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={data.iconEmoji}
              maxLength={4}
              onChange={(e) => patch({ iconMode: 'emoji', iconEmoji: e.target.value })}
              placeholder="也可直接输入任意 Emoji"
              className={`${INPUT_CLS} !py-1.5 !text-[12px]`}
            />
          </div>
        )}

        {iconMode === 'image' && (
          <input
            type="url"
            value={data.icon}
            onChange={(e) => patch({ iconMode: 'image', icon: e.target.value })}
            placeholder="粘贴图标 URL，或点上方「识别」自动抓取 Favicon"
            className={`${INPUT_CLS} !py-1.5 !text-[12px]`}
          />
        )}
      </div>

      {/* Optional Card Cover Image */}
      <div className="p-3 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--line)] space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--ink-2)]">
            <ImageIcon className="w-3.5 h-3.5" />
            封面图背景（自动加暗色渐变）
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={uploading}
              onClick={() => coverRef.current?.click()}
              className="bc-btn-outline !min-h-[26px] !px-2 !text-[11px] cursor-pointer"
            >
              上传封面
            </button>
            {data.coverImage && (
              <button
                type="button"
                onClick={() => patch({ coverImage: '' })}
                className="w-6 h-6 rounded-[6px] border border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--stretch-bg)] text-[var(--ink-3)] hover:text-[var(--stretch-fg)] grid place-items-center cursor-pointer"
                title="移除封面图"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>
          <input
            ref={coverRef}
            type="file"
            accept="image/*"
            onChange={(e) => handleUploadImage(e, 'coverImage')}
            className="hidden"
          />
        </div>
      </div>

      {/* Colors with True Color Pickers */}
      <div className="pt-2 border-t border-[var(--line-subtle)] space-y-3">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[11.5px] font-semibold text-[var(--ink-2)]">卡片底色</label>
            <label className="inline-flex items-center gap-1.5 text-[11px] text-[var(--ink-3)] cursor-pointer">
              <span>自定义色盘</span>
              <input
                type="color"
                value={data.cardBg || '#ffffff'}
                onChange={(e) => patch({ cardBg: e.target.value })}
                className="w-5 h-5 rounded cursor-pointer border border-[var(--line)] bg-transparent p-0"
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            {CARD_COLOR_SWATCHES.map((swatch) => (
              <button
                key={swatch.label}
                type="button"
                title={swatch.label}
                onClick={() => patch({ cardBg: swatch.value })}
                className={`w-6 h-6 rounded-[6px] border transition cursor-pointer flex items-center justify-center text-[10px] font-medium ${
                  data.cardBg === swatch.value
                    ? 'ring-2 ring-[var(--accent)] ring-offset-2 border-[var(--line-strong)]'
                    : 'border-[var(--line-strong)] hover:scale-105'
                }`}
                style={{ backgroundColor: swatch.value || '#f4f5f7', color: '#525866' }}
              >
                {!swatch.value && '默'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[11.5px] font-semibold text-[var(--ink-2)]">图标底色</label>
            <label className="inline-flex items-center gap-1.5 text-[11px] text-[var(--ink-3)] cursor-pointer">
              <span>取色</span>
              <input
                type="color"
                value={data.accentColor || '#266df0'}
                onChange={(e) => patch({ accentColor: e.target.value })}
                className="w-5 h-5 rounded cursor-pointer border border-[var(--line)] bg-transparent p-0"
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            {ACCENT_COLOR_SWATCHES.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => patch({ accentColor: color })}
                className={`w-6 h-6 rounded-[6px] transition cursor-pointer ${
                  data.accentColor === color
                    ? 'ring-2 ring-offset-2 ring-[var(--accent)] scale-105'
                    : 'hover:scale-105'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
