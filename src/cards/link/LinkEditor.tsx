import { useState } from 'react';
import { Sparkles, Link2, Copy } from 'lucide-react';
import type { LinkCardData } from '../../types/page';
import { PLATFORM_PRESETS } from '../../data/platforms';
import { ACCENT_COLOR_SWATCHES, CARD_COLOR_SWATCHES } from '../../data/themes';
import { fetchSiteMeta } from '../../utils/metaFetcher';

interface LinkEditorProps {
  data: LinkCardData;
  onChange: (next: LinkCardData) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

const INPUT_CLS =
  'w-full px-3 py-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-[13px] shadow-[var(--shadow-xs)] focus:outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)] transition';

export function LinkEditor({ data, onChange, onNotify }: LinkEditorProps) {
  const [fetching, setFetching] = useState(false);

  const patch = (partial: Partial<LinkCardData>) => {
    onChange({ ...data, ...partial });
  };

  const applyPlatform = (presetId: string) => {
    const preset = PLATFORM_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    patch({
      platform: preset.id,
      title: preset.defaultTitle,
      subtitle: preset.defaultSubtitle,
      buttonLabel: preset.defaultButton,
      actionType: preset.actionType,
      accentColor: preset.accentColor,
      cardBg: preset.cardBg,
      iconEmoji: preset.monogram,
      icon: '',
      url: preset.actionType === 'url' ? data.url || preset.defaultUrl || '' : '',
    });
  };

  const handleAutoFetch = async () => {
    if (!data.url.trim()) {
      onNotify('请先粘贴一个网址链接', 'error');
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
      });
      onNotify(
        meta.source === 'server'
          ? '已自动识别网站标题、简介与图标'
          : '已自动匹配网站名称与图标',
        'success'
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '识别失败，请检查网址格式', 'error');
    } finally {
      setFetching(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Quick Platform Monogram Grid */}
      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-2">
          1. 一键选择平台预设
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {PLATFORM_PRESETS.slice(0, 10).map((preset) => {
            const active = data.platform === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPlatform(preset.id)}
                className={`flex items-center gap-2 px-2 py-1.5 rounded-[7px] text-[12px] font-medium border transition cursor-pointer ${
                  active
                    ? 'border-[var(--btn-dark)] bg-[var(--btn-dark)] text-white'
                    : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-2)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]'
                }`}
              >
                <span
                  className="bc-monogram w-[18px] h-[18px] text-[8.5px] rounded-[4px]"
                  style={{ backgroundColor: preset.accentColor }}
                >
                  {preset.monogram}
                </span>
                <span className="truncate">{preset.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Mode Toggle */}
      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1.5">
          2. 访客点击卡片时的动作
        </label>
        <div className="grid grid-cols-2 gap-1 p-0.5 rounded-[8px] bg-[var(--bg-muted)] border border-[var(--line)]">
          <button
            type="button"
            onClick={() => patch({ actionType: 'url', buttonLabel: data.buttonLabel || '访问' })}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-[6px] text-[12px] font-medium transition cursor-pointer ${
              data.actionType === 'url'
                ? 'bg-[var(--bg)] text-[var(--ink)] font-semibold shadow-[var(--shadow-xs)]'
                : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
            }`}
          >
            <Link2 className="w-3.5 h-3.5" />
            跳转网址
          </button>
          <button
            type="button"
            onClick={() => patch({ actionType: 'copy', buttonLabel: '复制' })}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-[6px] text-[12px] font-medium transition cursor-pointer ${
              data.actionType === 'copy'
                ? 'bg-[var(--bg)] text-[var(--ink)] font-semibold shadow-[var(--shadow-xs)]'
                : 'text-[var(--ink-3)] hover:text-[var(--ink)]'
            }`}
          >
            <Copy className="w-3.5 h-3.5" />
            一键复制号码
          </button>
        </div>
      </div>

      {/* URL or Copy Content */}
      {data.actionType === 'url' ? (
        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
            目标网址
          </label>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={data.url}
              onChange={(e) => patch({ url: e.target.value })}
              placeholder="https://bilibili.com"
              className={`${INPUT_CLS} flex-1 min-w-0`}
            />
            <button
              type="button"
              disabled={fetching}
              onClick={handleAutoFetch}
              className="bc-btn-dark !min-h-[36px] !px-3 !text-[12px] shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {fetching ? '识别中' : '自动识别'}
            </button>
          </div>
          <p className="text-[11px] text-[var(--ink-3)] mt-1">
            粘贴任意链接点击「自动识别」，自动填充标题与网站图标。
          </p>
        </div>
      ) : (
        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
            一键复制的内容（微信号 / 邮箱 / 电话）
          </label>
          <input
            type="text"
            value={data.copyValue}
            maxLength={120}
            onChange={(e) => patch({ copyValue: e.target.value })}
            placeholder="例如：chenxu_studio 或 hello@example.com"
            className={INPUT_CLS}
            style={{ fontFamily: 'var(--mono)' }}
          />
        </div>
      )}

      {/* Content Fields */}
      <div className="space-y-3">
        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
            卡片标题
          </label>
          <input
            type="text"
            value={data.title}
            maxLength={60}
            onChange={(e) => patch({ title: e.target.value })}
            placeholder="例如：小红书主页"
            className={INPUT_CLS}
          />
        </div>

        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
            简短说明（可选）
          </label>
          <textarea
            rows={2}
            value={data.subtitle}
            maxLength={120}
            onChange={(e) => patch({ subtitle: e.target.value })}
            placeholder="简短介绍点击后可以看到什么…"
            className={`${INPUT_CLS} resize-none`}
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
              右上角标签文案
            </label>
            <input
              type="text"
              value={data.buttonLabel}
              maxLength={18}
              onChange={(e) => patch({ buttonLabel: e.target.value })}
              placeholder="去关注 / 复制"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
              缩写徽标（2-3字母）
            </label>
            <input
              type="text"
              value={data.iconEmoji}
              maxLength={3}
              onChange={(e) => patch({ iconEmoji: e.target.value.toUpperCase(), icon: '' })}
              placeholder="XH"
              className={`${INPUT_CLS} uppercase`}
              style={{ fontFamily: 'var(--mono)' }}
            />
          </div>
        </div>

        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
            自定义图标链接（可选）
          </label>
          <input
            type="url"
            value={data.icon}
            onChange={(e) => patch({ icon: e.target.value })}
            placeholder="留空则显示缩写徽标，或使用上方自动识别"
            className={`${INPUT_CLS} !text-[12px]`}
          />
        </div>
      </div>

      {/* Colors */}
      <div className="pt-2 border-t border-[var(--line-subtle)] space-y-3">
        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-2">
            卡片底色
          </label>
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
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-2">
            平台徽标色
          </label>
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
