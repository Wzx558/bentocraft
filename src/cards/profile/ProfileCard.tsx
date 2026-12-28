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
  const { data, size } = card;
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
  const chipBg = darkCustom
    ? 'rgba(255,255,255,0.08)'
    : lightCustom
      ? '#f4f5f7'
      : 'var(--bc-chip-bg)';
  const chipText = darkCustom
    ? '#e4e7ec'
    : lightCustom
      ? '#525866'
      : 'var(--bc-chip-text)';
  const chipBorder = darkCustom ? 'rgba(255,255,255,0.12)' : 'rgba(19,21,23,0.08)';

  const isHorizontal = size === '4x1' || size === '2x1';
  const isCompact = size === '2x1';
  const initials = (data.avatarEmoji || data.name.slice(0, 2) || 'ME').slice(0, 2).toUpperCase();

  return (
    <div
      className={`h-full w-full p-4 sm:p-5 flex ${
        isHorizontal ? 'flex-row items-center gap-4' : 'flex-col justify-between gap-3'
      }`}
      style={{ color: textPrimary }}
    >
      {/* Top Row: Avatar Monogram/Photo & Status */}
      <div
        className={`flex ${
          isHorizontal
            ? 'items-center shrink-0'
            : 'items-start justify-between gap-3 w-full'
        }`}
      >
        <div
          className={`${
            isCompact
              ? 'w-12 h-12 text-sm rounded-[10px]'
              : 'w-14 h-14 text-base rounded-[10px]'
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

        {!isHorizontal && (
          <div className="flex flex-col items-end gap-1.5 min-w-0">
            {data.statusText && (
              <span
                className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-[3px] rounded-full truncate max-w-full border"
                style={{
                  backgroundColor: darkCustom ? 'rgba(22,163,74,0.14)' : 'var(--fit-bg)',
                  color: darkCustom ? '#6ee7b7' : 'var(--fit-fg)',
                  borderColor: darkCustom ? 'rgba(22,163,74,0.3)' : 'var(--fit-border)',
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
      <div className="min-w-0 flex-1 flex flex-col justify-center gap-1">
        <div className="flex items-center gap-2 flex-wrap">
          <h2
            className={`${
              isCompact ? 'text-[16px]' : 'text-[21px]'
            } font-semibold tracking-[-0.03em] leading-[1.2] truncate`}
            style={{ color: textPrimary }}
          >
            {data.name || '你的昵称'}
          </h2>
          {isHorizontal && data.statusText && (
            <span
              className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-[2px] rounded-full truncate max-w-[160px] border"
              style={{
                backgroundColor: darkCustom ? 'rgba(22,163,74,0.14)' : 'var(--fit-bg)',
                color: darkCustom ? '#6ee7b7' : 'var(--fit-fg)',
                borderColor: darkCustom ? 'rgba(22,163,74,0.3)' : 'var(--fit-border)',
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--fit-dot)] shrink-0" />
              <span className="truncate">{data.statusText}</span>
            </span>
          )}
        </div>

        {data.role && (
          <p className="text-[12.5px] font-medium truncate" style={{ color: textMuted }}>
            {data.role}
          </p>
        )}

        {data.bio && (
          <p
            className={`text-[13px] leading-[1.58] mt-1 ${
              isCompact ? 'line-clamp-2' : size === '4x1' ? 'line-clamp-2' : 'line-clamp-4'
            }`}
            style={{ color: textSecondary }}
          >
            {data.bio}
          </p>
        )}

        {!isCompact && data.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {data.tags.slice(0, size === '4x1' ? 6 : 5).map((tag, i) => (
              <span
                key={`${tag}-${i}`}
                className="text-[11px] font-medium px-2 py-[3px] rounded-[5px] border"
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
