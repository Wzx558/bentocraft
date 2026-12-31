import { useRef, useState } from 'react';
import { Upload, Trash2 } from 'lucide-react';
import type { ImageCardData } from '../../types/page';
import { compressGeneralImageFile } from '../../utils/image';

interface ImageEditorProps {
  data: ImageCardData;
  onChange: (next: ImageCardData) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

const INPUT_CLS =
  'w-full px-3 py-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-[13px] shadow-[var(--shadow-xs)] focus:outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)] transition';

export function ImageEditor({ data, onChange, onNotify }: ImageEditorProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const patch = (partial: Partial<ImageCardData>) => onChange({ ...data, ...partial });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const compressed = await compressGeneralImageFile(file);
      patch({ image: compressed });
      onNotify('作品图片已上传并优化', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '图片处理失败', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-3.5">
      <div className="p-3 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--line)] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11.5px] font-semibold text-[var(--ink-2)]">作品 / 照片图片</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="bc-btn-outline !min-h-[28px] !px-2.5 !text-[11.5px] cursor-pointer"
            >
              <Upload className="w-3 h-3" />
              <span>{uploading ? '压缩中…' : '上传图片'}</span>
            </button>
            {data.image && (
              <button
                type="button"
                onClick={() => patch({ image: '' })}
                className="w-7 h-7 rounded-[7px] border border-[var(--line)] bg-[var(--bg)] hover:bg-[var(--stretch-bg)] text-[var(--ink-3)] hover:text-[var(--stretch-fg)] grid place-items-center cursor-pointer"
                title="移除图片"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="hidden"
          />
        </div>

        <input
          type="url"
          value={data.image.startsWith('data:') ? '' : data.image}
          onChange={(e) => patch({ image: e.target.value })}
          placeholder={
            data.image.startsWith('data:')
              ? '已使用本地上传图片（也可粘贴图片链接替换）'
              : '或直接粘贴外链图片地址 https://...'
          }
          className={`${INPUT_CLS} !text-[12px]`}
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
            图片适配方式
          </label>
          <div className="grid grid-cols-2 gap-1 p-0.5 rounded-[8px] bg-[var(--bg-muted)] border border-[var(--line)]">
            {(['cover', 'contain'] as const).map((fit) => (
              <button
                key={fit}
                type="button"
                onClick={() => patch({ fit })}
                className={`py-1.5 rounded-[6px] text-[11.5px] font-medium transition cursor-pointer ${
                  data.fit === fit
                    ? 'bg-[var(--bg)] text-[var(--ink)] shadow-[var(--shadow-xs)] font-semibold'
                    : 'text-[var(--ink-3)]'
                }`}
              >
                {fit === 'cover' ? '铺满裁切' : '完整留边'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
            点击行为
          </label>
          <select
            value={data.actionType}
            onChange={(e) =>
              patch({ actionType: e.target.value as ImageCardData['actionType'] })
            }
            className={`${INPUT_CLS} !py-1.5 !text-[12px]`}
          >
            <option value="lightbox">弹出大图查看</option>
            <option value="url">打开链接</option>
            <option value="none">纯展示不点击</option>
          </select>
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="text-[11.5px] font-semibold text-[var(--ink-2)]">底部文字说明</label>
          <label className="inline-flex items-center gap-1.5 text-[11.5px] text-[var(--ink-2)] cursor-pointer">
            <input
              type="checkbox"
              checked={data.showCaption}
              onChange={(e) => patch({ showCaption: e.target.checked })}
              className="accent-[var(--accent)]"
            />
            显示标题栏
          </label>
        </div>

        <input
          type="text"
          value={data.title}
          maxLength={48}
          onChange={(e) => patch({ title: e.target.value })}
          placeholder="作品标题，例如：京都清晨 · 胶片摄影"
          className={INPUT_CLS}
        />

        <input
          type="text"
          value={data.caption}
          maxLength={100}
          onChange={(e) => patch({ caption: e.target.value })}
          placeholder="一句话描述拍摄背景或作品简介（可选）"
          className={INPUT_CLS}
        />

        {data.actionType !== 'none' && (
          <div>
            <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
              关联作品链接（可选）
            </label>
            <input
              type="url"
              value={data.linkUrl}
              onChange={(e) => patch({ linkUrl: e.target.value })}
              placeholder="https://..."
              className={`${INPUT_CLS} !text-[12px]`}
            />
          </div>
        )}
      </div>
    </div>
  );
}
