import { ArrowUpRight, Expand, Image as ImageIcon } from 'lucide-react';
import type { ImageCardItem, PreviewModalPayload } from '../../types/page';

interface ImageCardProps {
  card: ImageCardItem;
  isPreview: boolean;
  onOpenModal?: (payload: PreviewModalPayload) => void;
}

export function ImageCard({ card, isPreview, onOpenModal }: ImageCardProps) {
  const { data, shape, align } = card;
  const isCircle = shape === 'circle';
  const centered = isCircle || align === 'center';
  const hasImage = Boolean(data.image);
  const clickable = isPreview && hasImage && data.actionType !== 'none';

  const handleClick = () => {
    if (!clickable) return;
    if (data.actionType === 'url' && data.linkUrl) {
      window.open(data.linkUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (data.actionType === 'lightbox' && onOpenModal) {
      onOpenModal({
        kind: 'image',
        title: data.title || '作品预览',
        subtitle: data.caption,
        image: data.image,
        linkUrl: data.linkUrl || undefined,
      });
    }
  };

  if (!hasImage) {
    return (
      <div
        className="h-full w-full p-5 flex flex-col items-center justify-center text-center gap-2 select-none"
        style={{ color: card.textColor || 'var(--bc-text-secondary)' }}
      >
        <div
          className="w-10 h-10 rounded-[10px] border border-dashed grid place-items-center"
          style={{ borderColor: 'var(--bc-card-border)' }}
        >
          <ImageIcon className="w-5 h-5 opacity-70" />
        </div>
        <div className="text-[13px] font-semibold" style={{ color: card.textColor || 'var(--bc-text-primary)' }}>
          {data.title || '图片 / 作品集卡片'}
        </div>
        <div className="text-[11.5px] opacity-70 max-w-[200px]">
          选中卡片后在右侧上传摄影作品、海报或截图
        </div>
      </div>
    );
  }

  return (
    <div
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      onClick={clickable ? handleClick : undefined}
      onKeyDown={
        clickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleClick();
              }
            }
          : undefined
      }
      className={`relative h-full w-full overflow-hidden select-none group/img ${
        clickable ? 'cursor-pointer' : ''
      }`}
    >
      <img
        src={data.image}
        alt={data.title || '作品图片'}
        draggable={false}
        className={`w-full h-full transition-transform duration-300 ${
          data.fit === 'contain' ? 'object-contain p-2' : 'object-cover'
        } ${clickable ? 'group-hover/img:scale-[1.03]' : ''}`}
      />

      {/* Action badge on top right */}
      {isPreview && data.actionType !== 'none' && !isCircle && (
        <span className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/55 backdrop-blur-md text-white border border-white/20 grid place-items-center opacity-0 group-hover/img:opacity-100 transition-opacity">
          {data.actionType === 'url' ? (
            <ArrowUpRight className="w-3.5 h-3.5" />
          ) : (
            <Expand className="w-3.5 h-3.5" />
          )}
        </span>
      )}

      {/* Optional Caption Overlay */}
      {data.showCaption && (data.title || data.caption) && (
        <div
          className={`absolute inset-x-0 bottom-0 px-4 pt-9 pb-3.5 bg-gradient-to-t from-black/75 via-black/38 to-transparent text-white ${
            centered ? 'text-center' : 'text-left'
          }`}
        >
          {data.title && (
            <div className="text-[13.5px] font-semibold tracking-[-0.02em] leading-[1.25] truncate">
              {data.title}
            </div>
          )}
          {data.caption && !isCircle && (
            <div className="text-[11.5px] text-white/80 leading-[1.4] line-clamp-1 mt-0.5">
              {data.caption}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
