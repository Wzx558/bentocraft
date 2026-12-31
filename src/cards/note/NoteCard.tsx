import type { NoteCardItem } from '../../types/page';
import { isDarkColor } from '../profile/ProfileCard';

export function NoteCard({ card }: { card: NoteCardItem }) {
  const { data, shape, align } = card;
  const isCircle = shape === 'circle';
  const centered = isCircle || align === 'center';

  const hasCustomBg = Boolean(data.cardBg);
  const darkCustom = hasCustomBg && isDarkColor(data.cardBg);
  const lightCustom = hasCustomBg && !darkCustom;

  const textPrimary =
    card.textColor ||
    (darkCustom ? '#f7f8f9' : lightCustom ? '#131517' : 'var(--bc-text-primary)');
  const textSecondary =
    card.textColor ||
    (darkCustom ? '#a6adb9' : lightCustom ? '#525866' : 'var(--bc-text-secondary)');
  const textMuted = darkCustom ? '#737b89' : lightCustom ? '#868c98' : 'var(--bc-text-muted)';

  const lines = (data.content || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <div
      className={`h-full w-full flex flex-col justify-between gap-2 select-none ${
        isCircle ? 'items-center justify-center text-center px-6 py-5' : 'p-4 sm:p-5'
      } ${centered ? 'items-center text-center' : 'items-start text-left'}`}
      style={{ color: textPrimary }}
    >
      {data.kicker && (
        <span
          className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em]"
          style={{ color: textMuted, fontFamily: 'var(--mono)' }}
        >
          {data.highlight && (
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: textPrimary }}
            />
          )}
          <span>{data.kicker}</span>
        </span>
      )}

      <div className="min-w-0 w-full flex-1 flex flex-col justify-center gap-1.5">
        {data.title && (
          <h3
            className={`${
              data.highlight ? 'text-[17px] sm:text-[19px]' : 'text-[15px]'
            } font-semibold tracking-[-0.025em] leading-[1.28] ${
              isCircle ? 'line-clamp-2' : 'line-clamp-2'
            }`}
            style={{ color: textPrimary }}
          >
            {data.title}
          </h3>
        )}

        {lines.length > 0 && (
          <div
            className={`space-y-1 text-[12.5px] leading-[1.55] ${
              isCircle ? 'line-clamp-3' : 'line-clamp-5'
            }`}
            style={{ color: textSecondary }}
          >
            {lines.map((line, i) => {
              const isBullet = /^[-•*]\s+/.test(line);
              return (
                <p key={i} className={isBullet && !centered ? 'pl-2.5 relative' : ''}>
                  {isBullet && !centered && (
                    <span className="absolute left-0 top-0 opacity-60">·</span>
                  )}
                  {isBullet ? line.replace(/^[-•*]\s+/, '') : line}
                </p>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
