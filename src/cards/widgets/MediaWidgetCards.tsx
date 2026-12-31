import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Disc3,
  ExternalLink,
  Image as ImageIcon,
  Music2,
  Play,
} from 'lucide-react';
import type {
  GalleryCardItem,
  MusicCardItem,
  PreviewModalPayload,
  VideoCardItem,
} from '../../types/page';

export function parseVideoEmbedUrl(raw: string): {
  provider: 'bilibili' | 'youtube' | 'direct' | null;
  embedUrl: string;
} {
  const input = String(raw || '').trim();
  if (!input) return { provider: null, embedUrl: '' };

  // Bilibili BV id
  const bvMatch = input.match(/\b(BV[0-9A-Za-z]{10})\b/);
  if (bvMatch) {
    return {
      provider: 'bilibili',
      embedUrl: `https://player.bilibili.com/player.html?bvid=${bvMatch[1]}&high_quality=1&autoplay=0`,
    };
  }

  // YouTube
  try {
    const u = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
    const host = u.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = u.pathname.replace(/^\//, '').split('/')[0];
      if (id) return { provider: 'youtube', embedUrl: `https://www.youtube.com/embed/${id}` };
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const v = u.searchParams.get('v');
      if (v) return { provider: 'youtube', embedUrl: `https://www.youtube.com/embed/${v}` };
      const shorts = u.pathname.match(/^\/(?:shorts|embed)\/([A-Za-z0-9_-]+)/);
      if (shorts) return { provider: 'youtube', embedUrl: `https://www.youtube.com/embed/${shorts[1]}` };
    }
    if (u.protocol === 'https:') {
      return { provider: 'direct', embedUrl: u.toString() };
    }
  } catch {
    // ignore
  }
  return { provider: null, embedUrl: '' };
}

const MUSIC_PLATFORM_LABEL: Record<MusicCardItem['data']['platform'], string> = {
  netease: '网易云音乐',
  spotify: 'Spotify',
  apple: 'Apple Music',
  podcast: '播客',
  custom: '音乐',
};

export function MusicCard({ card, isPreview }: { card: MusicCardItem; isPreview: boolean }) {
  const { data } = card;
  const accent = data.accentColor || '#e11d48';
  const isCompact = card.size === '1x1' || card.shape === 'circle';
  const hasRealEmbed = Boolean(data.embedUrl && /^https:\/\//i.test(data.embedUrl) && card.size === '2x2');

  if (hasRealEmbed) {
    return (
      <div className="h-full w-full flex flex-col">
        <div
          className="px-3 py-2 border-b flex items-center justify-between text-[11px] font-semibold"
          style={{ borderColor: 'var(--bc-card-border)', color: 'var(--bc-text-muted)' }}
        >
          <span className="inline-flex items-center gap-1.5 truncate">
            <Music2 className="w-3.5 h-3.5" style={{ color: accent }} />
            <span className="truncate">{data.title || '正在听'}</span>
          </span>
          <span>{MUSIC_PLATFORM_LABEL[data.platform]}</span>
        </div>
        <iframe
          src={data.embedUrl}
          title={data.title || '音乐播放器'}
          className="flex-1 w-full border-0"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
        />
      </div>
    );
  }

  const vinyl = (
    <div
      className={`relative rounded-full shrink-0 grid place-items-center shadow-md overflow-hidden border-2 ${
        isCompact ? 'w-16 h-16' : 'w-14 h-14'
      }`}
      style={{
        borderColor: 'rgba(255,255,255,0.2)',
        background: `radial-gradient(circle at center, #111 26%, ${accent} 28%, #18181b 60%, #09090b 100%)`,
        animation: 'spin 12s linear infinite',
      }}
    >
      {data.albumCover ? (
        <img
          src={data.albumCover}
          alt={data.title}
          className="w-full h-full object-cover"
        />
      ) : (
        <Disc3 className="w-7 h-7 text-white/80" />
      )}
      <span className="w-3 h-3 rounded-full bg-white/95 border border-black/30 absolute" />
    </div>
  );

  const body = (
    <div
      className={`h-full w-full p-4 flex ${
        isCompact ? 'flex-col items-center justify-center text-center gap-2' : 'items-center gap-3.5'
      }`}
    >
      {vinyl}
      <div className="min-w-0 flex-1">
        {!isCompact && (
          <div className="flex items-center justify-between gap-2 mb-1">
            <span
              className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.06em]"
              style={{ color: accent, fontFamily: 'var(--mono)' }}
            >
              <span className="inline-flex items-end gap-[2px] h-2.5">
                <span className="w-[2px] h-1.5 rounded-full animate-pulse" style={{ backgroundColor: accent }} />
                <span className="w-[2px] h-2.5 rounded-full animate-pulse" style={{ backgroundColor: accent }} />
                <span className="w-[2px] h-1 rounded-full animate-pulse" style={{ backgroundColor: accent }} />
              </span>
              {data.playingLabel || 'NOW PLAYING'}
            </span>
            <span
              className="px-1.5 py-0.5 rounded text-[10px] font-medium"
              style={{ backgroundColor: 'var(--bc-chip-bg)', color: 'var(--bc-text-muted)' }}
            >
              {MUSIC_PLATFORM_LABEL[data.platform]}
            </span>
          </div>
        )}
        <h3
          className="text-[14px] font-semibold truncate"
          style={{ color: 'var(--bc-text)' }}
        >
          {data.title || '未命名歌曲'}
        </h3>
        {data.artist && (
          <p
            className="text-[12px] truncate mt-0.5"
            style={{ color: 'var(--bc-text-muted)' }}
          >
            {data.artist}
          </p>
        )}
      </div>
      {!isCompact && data.listenUrl && (
        <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-45" style={{ color: 'var(--bc-text)' }} />
      )}
    </div>
  );

  if (isPreview && data.listenUrl) {
    return (
      <a href={data.listenUrl} target="_blank" rel="noopener noreferrer" className="block h-full w-full">
        {body}
      </a>
    );
  }
  return body;
}

export function VideoCard({ card, isPreview }: { card: VideoCardItem; isPreview: boolean }) {
  const { data } = card;
  const parsed = parseVideoEmbedUrl(data.videoUrl);

  if (data.autoEmbed && (parsed.provider === 'bilibili' || parsed.provider === 'youtube')) {
    return (
      <div className="h-full w-full flex flex-col bg-black">
        <div className="flex-1 min-h-0 relative">
          <iframe
            src={parsed.embedUrl}
            title={data.title || '视频播放'}
            className={`w-full h-full border-0 ${!isPreview ? 'pointer-events-none' : ''}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            loading="lazy"
          />
        </div>
        {data.title && (
          <div
            className="px-3 py-2 flex items-center justify-between gap-2 text-[12px]"
            style={{ backgroundColor: 'var(--bc-card-bg)', color: 'var(--bc-text)' }}
          >
            <span className="font-semibold truncate">{data.title}</span>
            <span
              className="text-[10px] px-1.5 py-0.5 rounded uppercase shrink-0"
              style={{ backgroundColor: 'var(--bc-chip-bg)', color: 'var(--bc-text-muted)', fontFamily: 'var(--mono)' }}
            >
              {parsed.provider}
            </span>
          </div>
        )}
      </div>
    );
  }

  const content = (
    <div className="relative h-full w-full flex flex-col justify-between p-4 overflow-hidden bg-[#131517] text-white">
      {data.posterImage && (
        <>
          <img
            src={data.posterImage}
            alt={data.title}
            className="absolute inset-0 w-full h-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/20" />
        </>
      )}
      <div className="relative z-10 flex items-center justify-between">
        <span
          className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/15 backdrop-blur-md border border-white/20"
          style={{ fontFamily: 'var(--mono)' }}
        >
          VIDEO
        </span>
      </div>
      <div className="relative z-10 m-auto">
        <span className="w-12 h-12 rounded-full bg-white text-[#131517] grid place-items-center shadow-lg">
          <Play className="w-5 h-5 fill-current ml-0.5" />
        </span>
      </div>
      <div className="relative z-10">
        <h3 className="text-[14px] font-semibold truncate">{data.title || '视频作品'}</h3>
        <p className="text-[11.5px] text-white/75 truncate mt-0.5">
          {data.subtitle || (data.videoUrl ? '点击播放视频' : '右侧粘贴 B站 BV 号或 YouTube 链接')}
        </p>
      </div>
    </div>
  );

  if (isPreview && data.videoUrl) {
    return (
      <a href={data.videoUrl} target="_blank" rel="noopener noreferrer" className="block h-full w-full">
        {content}
      </a>
    );
  }
  return content;
}

export function GalleryCard({
  card,
  isPreview,
  onOpenModal,
}: {
  card: GalleryCardItem;
  isPreview: boolean;
  onOpenModal?: (payload: PreviewModalPayload) => void;
}) {
  const { data } = card;
  const images = (data.images || []).filter((img) => Boolean(img.url));
  const [index, setIndex] = useState(0);
  const safeIndex = images.length > 0 ? index % images.length : 0;

  if (images.length === 0) {
    return (
      <div className="h-full w-full p-4 flex flex-col items-center justify-center text-center gap-2">
        <span
          className="w-10 h-10 rounded-[10px] grid place-items-center"
          style={{ backgroundColor: 'var(--bc-chip-bg)', color: 'var(--bc-text-muted)' }}
        >
          <ImageIcon className="w-5 h-5" />
        </span>
        <div className="text-[13px] font-semibold" style={{ color: 'var(--bc-text)' }}>
          {data.title || '多图照片墙'}
        </div>
        <div className="text-[11.5px]" style={{ color: 'var(--bc-text-muted)' }}>
          点击右侧上传 2~6 张照片，支持轮播或网格拼图
        </div>
      </div>
    );
  }

  if (data.layout === 'grid') {
    const visible = images.slice(0, 4);
    return (
      <div className="h-full w-full p-2.5 flex flex-col gap-2">
        {data.title && (
          <div className="px-1 flex items-center justify-between text-[12px]">
            <span className="font-semibold truncate" style={{ color: 'var(--bc-text)' }}>
              {data.title}
            </span>
            <span
              className="text-[10.5px]"
              style={{ color: 'var(--bc-text-muted)', fontFamily: 'var(--mono)' }}
            >
              {images.length} PHOTOS
            </span>
          </div>
        )}
        <div className={`grid gap-1.5 flex-1 min-h-0 ${visible.length >= 3 ? 'grid-cols-2 grid-rows-2' : 'grid-cols-2'}`}>
          {visible.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={(e) => {
                if (!isPreview || !onOpenModal) return;
                e.stopPropagation();
                onOpenModal({
                  kind: 'image',
                  title: img.caption || data.title || `图片 ${idx + 1}`,
                  subtitle: data.subtitle,
                  image: img.url,
                });
              }}
              className="relative rounded-[8px] overflow-hidden bg-black/5 cursor-pointer group"
            >
              <img
                src={img.url}
                alt={img.caption || `图 ${idx + 1}`}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Carousel mode
  const current = images[safeIndex];
  return (
    <div className="relative h-full w-full overflow-hidden bg-black group">
      <img
        src={current.url}
        alt={current.caption || data.title}
        onClick={(e) => {
          if (!isPreview || !onOpenModal) return;
          e.stopPropagation();
          onOpenModal({
            kind: 'image',
            title: current.caption || data.title || '相册大图',
            subtitle: data.subtitle,
            image: current.url,
          });
        }}
        className={`w-full h-full object-cover ${isPreview ? 'cursor-zoom-in' : ''}`}
      />
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 to-transparent pointer-events-none" />

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIndex((prev) => (prev - 1 + images.length) % images.length);
            }}
            aria-label="上一张"
            className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/50 hover:bg-black/75 text-white grid place-items-center backdrop-blur-sm transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIndex((prev) => (prev + 1) % images.length);
            }}
            aria-label="下一张"
            className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/50 hover:bg-black/75 text-white grid place-items-center backdrop-blur-sm transition cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}

      <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2 text-white">
        <div className="min-w-0">
          <div className="text-[12.5px] font-semibold truncate">
            {current.caption || data.title}
          </div>
          {data.subtitle && (
            <div className="text-[10.5px] text-white/75 truncate">{data.subtitle}</div>
          )}
        </div>
        {images.length > 1 && (
          <div className="flex items-center gap-1 shrink-0 pb-1">
            {images.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i === safeIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/45'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
