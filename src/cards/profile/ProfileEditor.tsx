import { useRef, useState } from 'react';
import { Upload, X, Plus, Trash2, Image as ImageIcon } from 'lucide-react';
import type { ProfileCardData } from '../../types/page';
import { ACCENT_COLOR_SWATCHES, CARD_COLOR_SWATCHES } from '../../data/themes';
import { compressAvatarFile, compressGeneralImageFile } from '../../utils/image';

interface ProfileEditorProps {
  data: ProfileCardData;
  onChange: (next: ProfileCardData) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

const INPUT_CLS =
  'w-full px-3 py-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-[13px] shadow-[var(--shadow-xs)] focus:outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)] transition';

export function ProfileEditor({ data, onChange, onNotify }: ProfileEditorProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);
  const [tagInput, setTagInput] = useState('');
  const [uploading, setUploading] = useState(false);

  const patch = (partial: Partial<ProfileCardData>) => {
    onChange({ ...data, ...partial });
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const compressed = await compressAvatarFile(file);
      patch({ avatar: compressed });
      onNotify('头像上传并压缩完成', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '图片处理失败', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const compressed = await compressGeneralImageFile(file, 840, 200000);
      patch({ coverImage: compressed });
      onNotify('名片封面背景已设置', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '封面处理失败', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddTag = () => {
    const val = tagInput.trim();
    if (!val) return;
    if (data.tags.length >= 6) {
      onNotify('最多添加 6 个个人标签', 'default');
      return;
    }
    patch({ tags: [...data.tags, val.slice(0, 16)] });
    setTagInput('');
  };

  const initials = (data.avatarEmoji || data.name.slice(0, 2) || 'ME').slice(0, 2).toUpperCase();

  return (
    <div className="space-y-4">
      {/* Avatar Section */}
      <div className="p-3 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--line)] space-y-3">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-[10px] overflow-hidden flex items-center justify-center text-[14px] font-semibold text-white shrink-0"
            style={{
              backgroundColor: data.avatar ? 'transparent' : data.accentColor || '#141517',
              fontFamily: 'var(--mono)',
            }}
          >
            {data.avatar ? (
              <img src={data.avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              <span>{initials}</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[12px] font-semibold text-[var(--ink)]">头像照片 / 字母徽标</div>
            <div className="text-[11px] text-[var(--ink-3)] mt-0.5">
              本地图片自动居中裁剪并压缩保存
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="bc-btn-outline !min-h-[28px] !px-2.5 !text-[11.5px] cursor-pointer"
              >
                <Upload className="w-3 h-3" />
                <span>{uploading ? '处理中…' : '上传照片'}</span>
              </button>
              {data.avatar && (
                <button
                  type="button"
                  onClick={() => patch({ avatar: '' })}
                  className="w-7 h-7 rounded-[7px] border border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--stretch-bg)] text-[var(--ink-3)] hover:text-[var(--stretch-fg)] grid place-items-center cursor-pointer"
                  title="恢复字母徽标"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2 border-t border-[var(--line-subtle)]">
          <label className="text-[11.5px] font-medium text-[var(--ink-2)] shrink-0">
            字母缩写
          </label>
          <input
            type="text"
            value={data.avatarEmoji}
            maxLength={2}
            onChange={(e) => patch({ avatarEmoji: e.target.value.toUpperCase(), avatar: '' })}
            placeholder="CX"
            className={`${INPUT_CLS} !py-1 !px-2 !w-20 !text-[12px] uppercase text-center`}
            style={{ fontFamily: 'var(--mono)' }}
          />
          <span className="text-[11px] text-[var(--ink-3)] truncate">1~2 个字符</span>
        </div>
      </div>

      {/* Optional Cover Image */}
      <div className="p-3 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--line)] space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--ink-2)]">
            <ImageIcon className="w-3.5 h-3.5" />
            卡片封面底图（可选）
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={uploading}
              onClick={() => coverRef.current?.click()}
              className="bc-btn-outline !min-h-[26px] !px-2 !text-[11px] cursor-pointer"
            >
              上传底图
            </button>
            {data.coverImage && (
              <button
                type="button"
                onClick={() => patch({ coverImage: '' })}
                className="w-6 h-6 rounded-[6px] border border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--stretch-bg)] text-[var(--ink-3)] hover:text-[var(--stretch-fg)] grid place-items-center cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>
          <input
            ref={coverRef}
            type="file"
            accept="image/*"
            onChange={handleCoverUpload}
            className="hidden"
          />
        </div>
      </div>

      {/* Basic Info */}
      <div className="space-y-2.5">
        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
            名字 / 昵称
          </label>
          <input
            type="text"
            value={data.name}
            maxLength={40}
            onChange={(e) => patch({ name: e.target.value })}
            placeholder="例如：陈叙 / Chen Xu"
            className={INPUT_CLS}
          />
        </div>

        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
            身份 / 头衔
          </label>
          <input
            type="text"
            value={data.role}
            maxLength={50}
            onChange={(e) => patch({ role: e.target.value })}
            placeholder="例如：独立产品设计师 · 建筑摄影"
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
            maxLength={220}
            onChange={(e) => patch({ bio: e.target.value })}
            placeholder="用两三句话介绍你在做什么、关注什么…"
            className={`${INPUT_CLS} resize-none leading-relaxed`}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
              所在城市
            </label>
            <input
              type="text"
              value={data.location}
              maxLength={24}
              onChange={(e) => patch({ location: e.target.value })}
              placeholder="上海"
              className={INPUT_CLS}
            />
          </div>
          <div>
            <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
              状态气泡
            </label>
            <input
              type="text"
              value={data.statusText}
              maxLength={28}
              onChange={(e) => patch({ statusText: e.target.value })}
              placeholder="开放合作"
              className={INPUT_CLS}
            />
          </div>
        </div>
      </div>

      {/* Visibility toggles */}
      <div className="grid grid-cols-3 gap-1.5 text-[11px]">
        {[
          { key: 'showStatus' as const, label: '显示状态' },
          { key: 'showBio' as const, label: '显示简介' },
          { key: 'showTags' as const, label: '显示标签' },
        ].map((item) => (
          <label
            key={item.key}
            className="flex items-center justify-center gap-1 py-1.5 px-2 rounded-[7px] border border-[var(--line)] bg-[var(--bg-subtle)] cursor-pointer text-[var(--ink-2)]"
          >
            <input
              type="checkbox"
              checked={data[item.key] !== false}
              onChange={(e) => patch({ [item.key]: e.target.checked })}
              className="accent-[var(--accent)]"
            />
            <span>{item.label}</span>
          </label>
        ))}
      </div>

      {/* Tags */}
      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1.5">
          兴趣 / 技能标签
        </label>
        <div className="flex flex-wrap gap-1.5 mb-2">
          {data.tags.map((tag, idx) => (
            <span
              key={`${tag}-${idx}`}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[5px] bg-[var(--bg-muted)] border border-[var(--line)] text-[11.5px] font-medium text-[var(--ink)]"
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

      {/* Surface & Badge Accent with True Color Picker */}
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
            <label className="text-[11.5px] font-semibold text-[var(--ink-2)]">徽标色阶</label>
            <label className="inline-flex items-center gap-1.5 text-[11px] text-[var(--ink-3)] cursor-pointer">
              <span>取色</span>
              <input
                type="color"
                value={data.accentColor || '#141517'}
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
