import { useState } from 'react';
import { ArrowUpRight, Copy, Check, Eye } from 'lucide-react';
import type { LinkCardItem, PreviewModalPayload } from '../../types/page';
import { findPlatformPreset } from '../../data/platforms';
import { findCuratedIcon } from '../../data/icons';
import { isDarkColor } from '../profile/ProfileCard';

interface LinkCardProps {
  card: LinkCardItem;
  isPreview: boolean;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
  onOpenModal?: (payload: PreviewModalPayload) => void;
}

export function LinkCard({ card, isPreview, onNotify, onOpenModal }: LinkCardProps) {
  const { data, size, shape, align } = card;
  const [imgFailed, setImgFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  const preset = findPlatformPreset(data.platform);
  const hasCover = Boolean(data.coverImage);
  const hasCustomBg = !hasCover && Boolean(data.cardBg);
  const darkCustom = hasCover || (hasCustomBg && isDarkColor(data.cardBg));
  const lightCustom = !hasCover && hasCustomBg && !darkCustom;

  const textPrimary =
    card.textColor ||
    (darkCustom ? '#f7f8f9' : lightCustom ? '#131517' : 'var(--bc-text-primary)');
  const textSecondary =
    card.textColor ||
    (darkCustom ? 'rgba(247,248,249,0.82)' : lightCustom ? '#525866' : 'var(--bc-text-secondary)');
  const textMuted = darkCustom
    ? 'rgba(247,248,249,0.68)'
    : lightCustom
      ? '#868c98'
      : 'var(--bc-text-muted)';

  const accent = data.accentColor || preset?.accentColor || '#141517';
  const monogram = (data.iconEmoji || preset?.monogram || 'WEB').slice(0, 3).toUpperCase();
  const iconMode = data.iconMode || (data.icon ? 'image' : 'monogram');
  const curatedIcon = findCuratedIcon(data.lucideIcon);
  const showImage = iconMode === 'image' && Boolean(data.icon) && !imgFailed;

  const isCircle = shape === 'circle';
  const centered = isCircle || align === 'center';
  const isCompact = !isCircle && size === '1x1';
  const isLarge = !isCircle && (size === '2x2' || size === '1x2' || size === '2x3');
  const showSubtitle = data.showSubtitle !== false;
  const showButton = data.showButton !== false;

  const handleAction = async () => {
    if (!isPreview) return;
    if (data.actionType === 'copy') {
      const target = data.copyValue || data.title;
      try {
        await navigator.clipboard.writeText(target);
        setCopied(true);
        onNotify(`已复制：${target}`, 'success');
        setTimeout(() => setCopied(false), 1800);
      } catch {
        onNotify(`请手动复制：${target}`, 'default');
      }
      return;
    }
    if (data.actionType === 'modal') {
      onOpenModal?.({
        kind: 'detail',
        title: data.modalTitle || data.title || '详情',
        subtitle: data.subtitle,
        body: data.modalBody || '暂无补充说明',
        image: data.modalImage || data.coverImage || undefined,
        copyText: data.copyValue || undefined,
        linkUrl: data.url || undefined,
      });
      return;
    }
    if (data.url) {
      window.open(data.url, '_blank', 'noopener,noreferrer');
    } else {
      onNotify('这张卡片还没有填网址链接', 'default');
    }
  };

  const buttonLabel = copied
    ? '已复制'
    : data.buttonLabel ||
      (data.actionType === 'copy' ? '复制' : data.actionType === 'modal' ? '详情' : '访问');

  const renderBadge = () => {
    const badgeSize = isLarge ? 'w-10 h-10 text-[12px]' : 'w-8 h-8 text-[10.5px]';
    const badgeRadius = isCircle ? 'rounded-full' : isLarge ? 'rounded-[8px]' : 'rounded-[7px]';
    const LucideGlyph = curatedIcon?.Icon;

    return (
      <div
        className={`${badgeSize} ${badgeRadius} shrink-0 overflow-hidden flex items-center justify-center font-bold tracking-[-0.02em] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]`}
        style={{
          backgroundColor:
            showImage
              ? '#ffffff'
              : iconMode === 'emoji'
                ? 'var(--bc-chip-bg)'
                : accent,
          border: showImage || iconMode === 'emoji' ? '1px solid var(--bc-card-border)' : 'none',
          fontFamily: 'var(--mono)',
        }}
      >
        {showImage ? (
          <img
            src={data.icon}
            alt=""
            className="w-full h-full object-cover"
            draggable={false}
            onError={() => setImgFailed(true)}
          />
        ) : iconMode === 'lucide' && LucideGlyph ? (
          <LucideGlyph className={isLarge ? 'w-5 h-5' : 'w-4 h-4'} />
        ) : iconMode === 'emoji' ? (
          <span className={isLarge ? 'text-[18px]' : 'text-[15px]'}>{data.iconEmoji || '✨'}</span>
        ) : (
          <span>{monogram}</span>
        )}
      </div>
    );
  };

  const renderActionPill = () => {
    if (!showButton) return null;
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-[3px] ${
          isCircle ? 'rounded-full' : 'rounded-[6px]'
        } text-[11px] font-medium border shrink-0 transition-colors`}
        style={{
          backgroundColor: copied
            ? 'var(--fit-bg)'
            : darkCustom
              ? 'rgba(255,255,255,0.14)'
              : lightCustom
                ? '#f4f5f7'
                : 'var(--bc-chip-bg)',
          borderColor: copied
            ? 'var(--fit-border)'
            : darkCustom
              ? 'rgba(255,255,255,0.24)'
              : 'var(--bc-card-border)',
          color: copied ? 'var(--fit-fg)' : textPrimary,
        }}
      >
        {(!isCompact || isCircle) && <span>{buttonLabel}</span>}
        {data.actionType === 'copy' ? (
          copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />
        ) : data.actionType === 'modal' ? (
          <Eye className="w-3 h-3" />
        ) : (
          <ArrowUpRight className="w-3 h-3" />
        )}
      </span>
    );
  };

  return (
    <div
      role={isPreview ? 'button' : undefined}
      tabIndex={isPreview ? 0 : undefined}
      onClick={isPreview ? handleAction : undefined}
      onKeyDown={
        isPreview
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleAction();
              }
            }
          : undefined
      }
      className={`relative h-full w-full flex flex-col overflow-hidden select-none ${
        isCircle
          ? 'items-center justify-center text-center px-5 py-4 gap-1.5'
          : `justify-between gap-2 p-4 ${centered ? 'items-center text-center' : ''}`
      } ${isPreview ? 'cursor-pointer' : ''}`}
      style={{ color: textPrimary }}
    >
      {/* Optional Cover Image Background */}
      {hasCover && (
        <>
          <img
            src={data.coverImage}
            alt=""
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(10,12,16,0.25) 0%, rgba(10,12,16,0.74) 100%)',
            }}
          />
        </>
      )}

      {isCircle ? (
        <div className="relative z-10 flex flex-col items-center justify-center gap-1.5 max-w-full">
          {renderBadge()}
          <h3
            className="text-[13.5px] font-semibold tracking-[-0.02em] leading-[1.25] max-w-full truncate"
            style={{ color: textPrimary }}
          >
            {data.title || '未命名链接'}
          </h3>
          {showSubtitle && data.subtitle && (
            <p
              className="text-[11px] leading-[1.35] line-clamp-1 max-w-[90%]"
              style={{ color: textSecondary }}
            >
              {data.subtitle}
            </p>
          )}
          {renderActionPill()}
        </div>
      ) : (
        <>
          <div
            className={`relative z-10 flex items-start gap-2 w-full ${
              centered ? 'justify-center' : 'justify-between'
            }`}
          >
            {renderBadge()}
            {!centered && renderActionPill()}
          </div>

          <div
            className={`relative z-10 min-w-0 w-full flex flex-col gap-0.5 ${
              centered ? 'items-center text-center' : ''
            }`}
          >
            <h3
              className={`${
                isLarge ? 'text-[16px]' : 'text-[14px]'
              } font-semibold tracking-[-0.02em] leading-[1.3] truncate max-w-full`}
              style={{ color: textPrimary }}
            >
              {data.title || '未命名链接'}
            </h3>

            {showSubtitle && data.subtitle && (
              <p
                className={`text-[12px] leading-[1.48] ${
                  isCompact ? 'line-clamp-1' : isLarge ? 'line-clamp-3' : 'line-clamp-2'
                }`}
                style={{ color: textSecondary }}
              >
                {data.subtitle}
              </p>
            )}

            {data.actionType === 'copy' && data.copyValue && !isCompact && (
              <div
                className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-[2px] rounded-[5px] border w-fit max-w-full truncate"
                style={{
                  backgroundColor: darkCustom
                    ? 'rgba(255,255,255,0.12)'
                    : 'var(--bc-chip-bg)',
                  borderColor: darkCustom ? 'rgba(255,255,255,0.22)' : 'var(--bc-card-border)',
                  color: textMuted,
                  fontFamily: 'var(--mono)',
                }}
              >
                <span className="truncate">{data.copyValue}</span>
              </div>
            )}

            {centered && <div className="mt-1">{renderActionPill()}</div>}
          </div>
        </>
      )}
    </div>
  );
}
