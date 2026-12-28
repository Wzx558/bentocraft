import { useState } from 'react';
import { ArrowUpRight, Copy, Check } from 'lucide-react';
import type { LinkCardItem } from '../../types/page';
import { findPlatformPreset } from '../../data/platforms';
import { isDarkColor } from '../profile/ProfileCard';

interface LinkCardProps {
  card: LinkCardItem;
  isPreview: boolean;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

export function LinkCard({ card, isPreview, onNotify }: LinkCardProps) {
  const { data, size } = card;
  const [imgFailed, setImgFailed] = useState(false);
  const [copied, setCopied] = useState(false);

  const preset = findPlatformPreset(data.platform);
  const hasCustomBg = Boolean(data.cardBg);
  const darkCustom = hasCustomBg && isDarkColor(data.cardBg);
  const lightCustom = hasCustomBg && !darkCustom;

  const textPrimary = darkCustom
    ? '#f7f8f9'
    : lightCustom
      ? '#131517'
      : 'var(--bc-text-primary)';
  const textSecondary = darkCustom
    ? '#a6adb9'
    : lightCustom
      ? '#525866'
      : 'var(--bc-text-secondary)';
  const textMuted = darkCustom
    ? '#737b89'
    : lightCustom
      ? '#868c98'
      : 'var(--bc-text-muted)';

  const accent = data.accentColor || preset?.accentColor || '#141517';
  const monogram = (data.iconEmoji || preset?.monogram || 'WEB').slice(0, 3).toUpperCase();
  const showImage = Boolean(data.icon) && !imgFailed;
  const isCompact = size === '1x1';
  const isLarge = size === '2x2' || size === '1x2';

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
    if (data.url) {
      window.open(data.url, '_blank', 'noopener,noreferrer');
    } else {
      onNotify('这张卡片还没有填网址链接', 'default');
    }
  };

  const buttonLabel = copied
    ? '已复制'
    : data.buttonLabel || (data.actionType === 'copy' ? '复制' : '访问');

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
      className={`h-full w-full p-4 flex flex-col justify-between gap-2 select-none ${
        isPreview ? 'cursor-pointer' : ''
      }`}
      style={{ color: textPrimary }}
    >
      {/* Top Row: Precision Monogram / Favicon + Action Chip */}
      <div className="flex items-start justify-between gap-2">
        <div
          className={`${
            isLarge ? 'w-10 h-10 text-[12px] rounded-[8px]' : 'w-8 h-8 text-[10.5px] rounded-[7px]'
          } shrink-0 overflow-hidden flex items-center justify-center font-bold tracking-[-0.02em] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]`}
          style={{
            backgroundColor: showImage ? '#ffffff' : accent,
            border: showImage ? '1px solid var(--line)' : 'none',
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
          ) : (
            <span>{monogram}</span>
          )}
        </div>

        <span
          className="inline-flex items-center gap-1 px-2 py-[3px] rounded-[6px] text-[11px] font-medium border shrink-0 transition-colors"
          style={{
            backgroundColor: copied
              ? 'var(--fit-bg)'
              : darkCustom
                ? 'rgba(255,255,255,0.08)'
                : 'var(--bc-chip-bg)',
            color: copied
              ? 'var(--fit-fg)'
              : darkCustom
                ? '#e4e7ec'
                : textPrimary,
            borderColor: copied
              ? 'var(--fit-border)'
              : darkCustom
                ? 'rgba(255,255,255,0.14)'
                : 'rgba(19,21,23,0.08)',
          }}
        >
          {!isCompact && <span>{buttonLabel}</span>}
          {data.actionType === 'copy' ? (
            copied ? (
              <Check className="w-3 h-3" />
            ) : (
              <Copy className="w-3 h-3 opacity-70" />
            )
          ) : (
            <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
          )}
        </span>
      </div>

      {/* Bottom Content */}
      <div className="min-w-0 flex flex-col gap-0.5">
        <h3
          className={`${
            isLarge ? 'text-[16px]' : 'text-[14px]'
          } font-semibold tracking-[-0.02em] leading-snug truncate`}
          style={{ color: textPrimary }}
        >
          {data.title || '未命名链接'}
        </h3>

        {data.subtitle && (
          <p
            className={`text-[12px] leading-[1.5] ${
              isCompact ? 'line-clamp-1' : isLarge ? 'line-clamp-4' : 'line-clamp-2'
            }`}
            style={{ color: textSecondary }}
          >
            {data.subtitle}
          </p>
        )}

        {data.actionType === 'copy' && data.copyValue && !isCompact && (
          <div
            className="mt-1 inline-flex items-center gap-1 text-[11px] px-1.5 py-[2px] rounded-[5px] border truncate max-w-full w-fit"
            style={{
              fontFamily: 'var(--mono)',
              backgroundColor: darkCustom ? 'rgba(255,255,255,0.06)' : 'var(--bc-chip-bg)',
              borderColor: darkCustom ? 'rgba(255,255,255,0.1)' : 'rgba(19,21,23,0.08)',
              color: textMuted,
            }}
          >
            {data.copyValue}
          </div>
        )}
      </div>
    </div>
  );
}
