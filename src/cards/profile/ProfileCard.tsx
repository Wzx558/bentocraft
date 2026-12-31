import { MapPin } from 'lucide-react';
import type { ProfileCardItem } from '../../types/page';

export function isDarkColor(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.48;
}

export function ProfileCard({ card }: { card: ProfileCardItem }) {
  const { data, size, shape, align } = card;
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
  const chipBg = darkCustom
    ? 'rgba(255,255,255,0.14)'
    : lightCustom
      ? '#f4f5f7'
      : 'var(--bc-chip-bg)';
  const chipText = darkCustom ? '#ffffff' : lightCustom ? '#525866' : 'var(--bc-chip-text)';
  const chipBorder = darkCustom ? 'rgba(255,255,255,0.22)' : 'var(--bc-card-border)';

  const isCircle = shape === 'circle';
  const centered = isCircle || align === 'center';
  const isHorizontal = !isCircle && !centered && (size === '4x1' || size === '3x1' || size === '2x1');
  const isCompact = !isCircle && size === '2x1';
  const showStatus = data.showStatus !== false;
  const showBio = data.showBio !== false;
  const showTags = data.showTags !== false;
  const initials = (data.avatarEmoji || data.name.slice(0, 2) || 'ME').slice(0, 2).toUpperCase();

  return (
    <div
      className={`relative h-full w-full flex overflow-hidden select-none ${
        isCircle
          ? 'flex-col items-center justify-center text-center px-6 py-5 gap-2'
          : isHorizontal
            ? 'flex-row items-center gap-4 p-4 sm:p-5'
            : `flex-col justify-between gap-3 p-4 sm:p-5 ${centered ? 'items-center text-center' : ''}`
      }`}
      style={{ color: textPrimary }}
    >
      {/* Optional Cover Backdrop */}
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
                'linear-gradient(180deg, rgba(10,12,16,0.34) 0%, rgba(10,12,16,0.72) 100%)',
            }}
          />
        </>
      )}

      {/* Top Row: Avatar Monogram/Photo & Status */}
      <div
        className={`relative z-10 flex ${
          isCircle || centered
            ? 'flex-col items-center gap-1.5'
            : isHorizontal
              ? 'items-center shrink-0'
              : 'items-start justify-between gap-3 w-full'
        }`}
      >
        <div
          className={`${
            isCompact ? 'w-12 h-12 text-sm' : 'w-14 h-14 text-base'
          } ${
            isCircle ? 'rounded-full' : 'rounded-[10px]'
          } shrink-0 overflow-hidden flex items-center justify-center font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_1px_2px_rgba(16,24,40,0.14)]`}
          style={{
            backgroundColor: data.avatar ? 'transparent' : data.accentColor || '#141517',
            fontFamily: 'var(--mono)',
          }}
        >
          {data.avatar ? (
            <img
              src={data.avatar}
              alt={data.name}
              className="w-full h-full object-cover"
              draggable={false}
            />
          ) : (
            <span>{initials}</span>
          )}
        </div>

        {!isHorizontal && !isCircle && (
          <div className={`flex flex-col ${centered ? 'items-center' : 'items-end'} gap-1.5 min-w-0`}>
            {showStatus && data.statusText && (
              <span
                className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-[3px] rounded-full truncate max-w-full border"
                style={{
                  backgroundColor: darkCustom ? 'rgba(22,163,74,0.2)' : 'var(--fit-bg)',
                  color: darkCustom ? '#86efac' : 'var(--fit-fg)',
                  borderColor: darkCustom ? 'rgba(134,239,172,0.3)' : 'var(--fit-border)',
                }}
              >
                <span className="bc-live-pulse" aria-hidden="true" />
                <span className="truncate">{data.statusText}</span>
              </span>
            )}
            {data.location && (
              <span
                className="inline-flex items-center gap-1 text-[11.5px] font-medium"
                style={{ color: textMuted }}
              >
                <MapPin className="w-3 h-3 shrink-0" />
                <span className="truncate">{data.location}</span>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Main Content */}
      <div
        className={`relative z-10 min-w-0 flex-1 flex flex-col justify-center gap-1 ${
          centered ? 'items-center text-center' : ''
        }`}
      >
        <div className={`flex items-center gap-2 flex-wrap ${centered ? 'justify-center' : ''}`}>
          <h2
            className={`${
              isCompact || isCircle ? 'text-[17px]' : 'text-[21px]'
            } font-semibold tracking-[-0.03em] leading-[1.2] truncate max-w-full`}
            style={{ color: textPrimary }}
          >
            {data.name || '你的名字'}
          </h2>
          {isHorizontal && showStatus && data.statusText && (
            <span
              className="inline-flex items-center gap-1.5 text-[10.5px] font-medium px-2 py-[2px] rounded-full border"
              style={{
                backgroundColor: darkCustom ? 'rgba(22,163,74,0.2)' : 'var(--fit-bg)',
                color: darkCustom ? '#86efac' : 'var(--fit-fg)',
                borderColor: darkCustom ? 'rgba(134,239,172,0.3)' : 'var(--fit-border)',
              }}
            >
              <span className="bc-live-pulse" />
              <span>{data.statusText}</span>
            </span>
          )}
        </div>

        {data.role && (
          <p className="text-[12.5px] font-medium truncate max-w-full" style={{ color: textMuted }}>
            {data.role}
          </p>
        )}

        {showBio && data.bio && (
          <p
            className={`text-[13px] leading-[1.56] mt-0.5 ${
              isCompact || isCircle ? 'line-clamp-2' : 'line-clamp-3'
            }`}
            style={{ color: textSecondary }}
          >
            {data.bio}
          </p>
        )}

        {showTags && !isCompact && data.tags.length > 0 && (
          <div className={`flex flex-wrap gap-1.5 mt-2 ${centered ? 'justify-center' : ''}`}>
            {data.tags.slice(0, isCircle ? 2 : 6).map((tag, idx) => (
              <span
                key={`${tag}-${idx}`}
                className="text-[11px] font-medium px-2 py-[2px] rounded-[5px] border"
                style={{
                  backgroundColor: chipBg,
                  color: chipText,
                  borderColor: chipBorder,
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
