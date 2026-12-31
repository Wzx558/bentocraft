import { type ChangeEvent } from 'react';
import { Trash2, Upload } from 'lucide-react';
import type { GalleryCardData, MusicCardData, VideoCardData } from '../../types/page';
import { compressAvatarFile, compressGeneralImageFile } from '../../utils/image';
import { parseVideoEmbedUrl } from './MediaWidgetCards';

const INPUT_CLS =
  'w-full px-3 py-2 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] text-[13px] shadow-[var(--shadow-xs)] focus:outline-none focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent-soft)] transition';

export function MusicEditor({
  data,
  onChange,
  onNotify,
}: {
  data: MusicCardData;
  onChange: (next: MusicCardData) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}) {
  const patch = (p: Partial<MusicCardData>) => onChange({ ...data, ...p });

  const handleCoverUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await compressAvatarFile(file, 260);
      patch({ albumCover: url });
      onNotify('专辑封面已上传', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '上传失败', 'error');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">歌曲 / 播客名</label>
        <input
          type="text"
          value={data.title}
          maxLength={60}
          onChange={(e) => patch({ title: e.target.value })}
          placeholder="例如：晴天"
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">歌手 / 专辑</label>
        <input
          type="text"
          value={data.artist}
          maxLength={60}
          onChange={(e) => patch({ artist: e.target.value })}
          placeholder="例如：周杰伦 · 叶惠美"
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">音乐平台</label>
        <select
          value={data.platform}
          onChange={(e) => patch({ platform: e.target.value as MusicCardData['platform'] })}
          className={INPUT_CLS}
        >
          <option value="netease">网易云音乐</option>
          <option value="spotify">Spotify</option>
          <option value="apple">Apple Music</option>
          <option value="podcast">小宇宙 / 播客</option>
          <option value="custom">自定义</option>
        </select>
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">专辑封面图</label>
        <div className="flex items-center gap-2">
          <label className="bc-btn-outline !min-h-[34px] !text-[12px] flex-1 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{data.albumCover ? '更换封面' : '上传本地封面'}</span>
            <input type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} />
          </label>
          {data.albumCover && (
            <button
              type="button"
              onClick={() => patch({ albumCover: '' })}
              className="bc-btn-outline !min-h-[34px] !px-2.5 text-[var(--stretch-fg)] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">点击跳转试听链接</label>
        <input
          type="url"
          value={data.listenUrl}
          onChange={(e) => patch({ listenUrl: e.target.value })}
          placeholder="https://music.163.com/..."
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
          外链播放器 Embed URL（可选，2×2 尺寸自动生效）
        </label>
        <input
          type="url"
          value={data.embedUrl}
          onChange={(e) => patch({ embedUrl: e.target.value })}
          placeholder="如 https://open.spotify.com/embed/track/..."
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label className="block text-[11px] font-semibold text-[var(--ink-2)] mb-1">黑胶主题色</label>
        <input
          type="color"
          value={data.accentColor || '#e11d48'}
          onChange={(e) => patch({ accentColor: e.target.value })}
          className="w-full h-[34px] rounded-[7px] border border-[var(--line)] cursor-pointer"
        />
      </div>
    </div>
  );
}

export function VideoEditor({
  data,
  onChange,
  onNotify,
}: {
  data: VideoCardData;
  onChange: (next: VideoCardData) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}) {
  const patch = (p: Partial<VideoCardData>) => onChange({ ...data, ...p });
  const parsed = parseVideoEmbedUrl(data.videoUrl);

  const handlePosterUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await compressGeneralImageFile(file, 760, 180000);
      patch({ posterImage: url });
      onNotify('视频封面图已上传', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '上传失败', 'error');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">
          B站 / YouTube 视频链接（或 BV 号）
        </label>
        <input
          type="text"
          value={data.videoUrl}
          onChange={(e) => patch({ videoUrl: e.target.value })}
          placeholder="如 https://www.bilibili.com/video/BV1xx..."
          className={INPUT_CLS}
        />
        {data.videoUrl && (
          <div className="mt-1 text-[11px] text-[var(--ink-3)]">
            {parsed.provider === 'bilibili'
              ? '✓ 已自动识别为 Bilibili 嵌入式播放器'
              : parsed.provider === 'youtube'
                ? '✓ 已自动识别为 YouTube 嵌入式播放器'
                : '将显示封面卡片并支持点击跳转播放'}
          </div>
        )}
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">视频标题</label>
        <input
          type="text"
          value={data.title}
          maxLength={60}
          onChange={(e) => patch({ title: e.target.value })}
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">副标题（封面模式显示）</label>
        <input
          type="text"
          value={data.subtitle}
          maxLength={80}
          onChange={(e) => patch({ subtitle: e.target.value })}
          className={INPUT_CLS}
        />
      </div>

      <label className="flex items-center justify-between p-2.5 rounded-[8px] border border-[var(--line)] bg-[var(--bg-subtle)] cursor-pointer text-[12px]">
        <span>直接在卡片内嵌播放器</span>
        <input
          type="checkbox"
          checked={data.autoEmbed}
          onChange={(e) => patch({ autoEmbed: e.target.checked })}
          className="accent-[var(--accent)]"
        />
      </label>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">自定义封面图（封面模式使用）</label>
        <div className="flex gap-2">
          <label className="bc-btn-outline !min-h-[34px] !text-[12px] flex-1 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{data.posterImage ? '更换封面图' : '上传视频封面'}</span>
            <input type="file" accept="image/*" className="hidden" onChange={handlePosterUpload} />
          </label>
          {data.posterImage && (
            <button
              type="button"
              onClick={() => patch({ posterImage: '' })}
              className="bc-btn-outline !min-h-[34px] !px-2.5 text-[var(--stretch-fg)] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function GalleryEditor({
  data,
  onChange,
  onNotify,
}: {
  data: GalleryCardData;
  onChange: (next: GalleryCardData) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}) {
  const patch = (p: Partial<GalleryCardData>) => onChange({ ...data, ...p });

  const handleUploadImages = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const remaining = Math.max(0, 6 - data.images.length);
    if (remaining === 0) {
      onNotify('每张照片墙最多上传 6 张图片', 'error');
      e.target.value = '';
      return;
    }

    try {
      const added = [];
      for (const file of files.slice(0, remaining)) {
        const url = await compressGeneralImageFile(file, 720, 120000);
        added.push({ url, caption: '' });
      }
      patch({ images: [...data.images, ...added] });
      onNotify(`已添加 ${added.length} 张照片`, 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : '上传图片失败', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const removeImg = (idx: number) => {
    patch({ images: data.images.filter((_, i) => i !== idx) });
  };

  const updateCaption = (idx: number, caption: string) => {
    patch({
      images: data.images.map((img, i) => (i === idx ? { ...img, caption } : img)),
    });
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-1.5">
        {(
          [
            { id: 'carousel', label: '左右轮播' },
            { id: 'grid', label: '网格拼图' },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => patch({ layout: m.id })}
            className={`h-[34px] rounded-[8px] text-[12.5px] font-medium border cursor-pointer transition ${
              data.layout === m.id
                ? 'bg-[var(--btn-dark)] text-white border-[var(--btn-dark)]'
                : 'bg-[var(--bg)] text-[var(--ink-2)] border-[var(--line)]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">相册标题</label>
        <input
          type="text"
          value={data.title}
          maxLength={50}
          onChange={(e) => patch({ title: e.target.value })}
          className={INPUT_CLS}
        />
      </div>

      <div>
        <label className="block text-[11.5px] font-semibold text-[var(--ink-2)] mb-1">副标题（可选）</label>
        <input
          type="text"
          value={data.subtitle}
          maxLength={80}
          onChange={(e) => patch({ subtitle: e.target.value })}
          className={INPUT_CLS}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11.5px] font-semibold text-[var(--ink-2)]">
            已上传图片（{data.images.length}/6）
          </span>
          {data.images.length < 6 && (
            <label className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--accent)] hover:underline cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>批量上传</span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleUploadImages}
              />
            </label>
          )}
        </div>

        {data.images.length === 0 ? (
          <label className="flex flex-col items-center justify-center p-4 rounded-[10px] border border-dashed border-[var(--line-strong)] bg-[var(--bg-subtle)] hover:border-[var(--accent)] cursor-pointer text-[12px] text-[var(--ink-3)] gap-1">
            <Upload className="w-4 h-4" />
            <span>点击选择多张照片（自动压缩）</span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleUploadImages}
            />
          </label>
        ) : (
          <div className="space-y-1.5">
            {data.images.map((img, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 p-1.5 rounded-[8px] border border-[var(--line)] bg-[var(--bg-subtle)]"
              >
                <img
                  src={img.url}
                  alt=""
                  className="w-10 h-10 rounded-[6px] object-cover shrink-0"
                />
                <input
                  type="text"
                  value={img.caption || ''}
                  maxLength={40}
                  onChange={(e) => updateCaption(idx, e.target.value)}
                  placeholder={`图片 ${idx + 1} 说明（可选）`}
                  className={`${INPUT_CLS} !py-1 !text-[12px] flex-1`}
                />
                <button
                  type="button"
                  onClick={() => removeImg(idx)}
                  className="w-7 h-7 rounded hover:bg-[var(--stretch-bg)] text-[var(--ink-3)] hover:text-[var(--stretch-fg)] grid place-items-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
