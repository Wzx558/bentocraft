import { useState, type ChangeEvent } from 'react';
import { Upload, X, Plus } from 'lucide-react';
import type { ProfileCardData } from '../../types/page';
import { ACCENT_COLOR_SWATCHES, CARD_COLOR_SWATCHES } from '../../data/themes';
import { compressAvatarFile } from '../../utils/image';

interface ProfileEditorProps {
  data: ProfileCardData;
  onChange: (next: ProfileCardData) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

const INPUT_CLS =
  'w-full px-3 py-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-[13px] shadow-[var(--shadow-xs)] focus:outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)] transition';

export function ProfileEditor({ data, onChange, onNotify }: ProfileEditorProps) {
  const [tagInput, setTagInput] = useState('');
  const [uploading, setUploading] = useState(false);

  const patch = (partial: Partial<ProfileCardData>) => {
    onChange({ ...data, ...partial });
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const compressed = await compressAvatarFile(file);
      patch({ avatar: compressed });
      onNotify('头像照片已更新', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '图片处理失败', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddTag = () => {
    const val = tagInput.trim();
    if (!val) return;
    if (data.tags.length >= 8) {
      onNotify('最多添加 8 个个人标签', 'default');
      return;
    }
    if (!data.tags.includes(val)) {
      patch({ tags: [...data.tags, val] });
    }
    setTagInput('');
  };

  const initials = (data.avatarEmoji || data.name.slice(0, 2) || 'ME').slice(0, 2).toUpperCase();

  return (
    <div className="space-y-4">
      {/* Avatar / Monogram */}
      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-2">
          头像照片或字母徽标
        </label>
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-[10px] overflow-hidden flex items-center justify-center text-sm font-semibold text-white shrink-0 shadow-[var(--shadow-xs)]"
            style={{
              backgroundColor: data.avatar ? 'transparent' : data.accentColor || '#141517',
              fontFamily: 'var(--mono)',
            }}
          >
            {data.avatar ? (
              <img src={data.avatar} alt="头像预览" className="w-full h-full object-cover" />
            ) : (
              <span>{initials}</span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
            <label className="bc-btn-dark !min-h-[32px] !px-3 !text-[12px] cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? '处理中…' : '上传照片'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileUpload}
                disabled={uploading}
              />
            </label>
            {data.avatar ? (
              <button
                type="button"
                onClick={() => patch({ avatar: '' })}
                className="bc-btn-outline !min-h-[32px] !px-2.5 !text-[12px] cursor-pointer"
              >
                改用字母标
              </button>
            ) : (
              <input
                type="text"
                value={data.avatarEmoji}
                maxLength={2}
                onChange={(e) => patch({ avatarEmoji: e.target.value.toUpperCase() })}
                placeholder="如 CX"
                aria-label="字母徽标"
                className="w-20 px-2.5 py-1.5 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[12px] text-[var(--ink)] text-center uppercase focus:outline-none focus:border-[var(--accent)]"
                style={{ fontFamily: 'var(--mono)' }}
              />
            )}
          </div>
        </div>
      </div>

      {/* Identity Fields */}
      <div className="space-y-3">
        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
            姓名 / 昵称
          </label>
          <input
            type="text"
            value={data.name}
            maxLength={50}
            onChange={(e) => patch({ name: e.target.value })}
            placeholder="例如：陈叙 / Chen Xu"
            className={INPUT_CLS}
          />
        </div>

        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
            职业 / 一句话头衔
          </label>
          <input
            type="text"
            value={data.role}
            maxLength={50}
            onChange={(e) => patch({ role: e.target.value })}
            placeholder="例如：独立产品设计师 · 摄影师"
            className={INPUT_CLS}
          />
        </div>

        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
            个人简介
          </label>
          <textarea
            rows={3}
            value={data.bio}
            maxLength={260}
            onChange={(e) => patch({ bio: e.target.value })}
            placeholder="用两三句话介绍你自己、正在做的事情或欢迎联系的方向…"
            className={`${INPUT_CLS} resize-none`}
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
              状态气泡
            </label>
            <input
              type="text"
              value={data.statusText}
              maxLength={36}
              onChange={(e) => patch({ statusText: e.target.value })}
              placeholder="开放合作中"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
              所在城市
            </label>
            <input
              type="text"
              value={data.location}
              maxLength={40}
              onChange={(e) => patch({ location: e.target.value })}
              placeholder="上海 · Shanghai"
              className={INPUT_CLS}
            />
          </div>
        </div>
      </div>

      {/* Tags */}
      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1.5">
          个人关键词标签
        </label>
        <div className="flex flex-wrap gap-1.5 mb-2">
          {data.tags.map((tag, idx) => (
            <span
              key={`${tag}-${idx}`}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[5px] bg-[var(--bg-muted)] border border-[var(--line)] text-[var(--ink-2)] text-[11.5px] font-medium"
            >
              {tag}
              <button
                type="button"
                onClick={() => patch({ tags: data.tags.filter((_, i) => i !== idx) })}
                className="text-[var(--ink-3)] hover:text-[var(--stretch-fg)] cursor-pointer"
                aria-label="删除标签"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-1.5">
          <input
            type="text"
            value={tagInput}
            maxLength={20}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddTag();
              }
            }}
            placeholder="输入后回车添加，如：界面设计"
            className={`${INPUT_CLS} !py-1.5 !text-[12px]`}
          />
          <button
            type="button"
            onClick={handleAddTag}
            className="bc-btn-outline !min-h-[32px] !px-2.5 !text-[12px] shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            添加
          </button>
        </div>
      </div>

      {/* Surface & Badge Accent */}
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
            徽标色阶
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
