import type { SpacerCardItem } from '../../types/page';

export function SpacerCard({ card, isPreview }: { card: SpacerCardItem; isPreview: boolean }) {
  if (isPreview) {
    return <div className="w-full h-full pointer-events-none" aria-hidden="true" />;
  }

  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center text-center px-3 select-none"
      style={{ color: 'var(--bc-text-muted)' }}
    >
      <span
        className="text-[10.5px] font-semibold uppercase tracking-[0.08em]"
        style={{ fontFamily: 'var(--mono)' }}
      >
        SPACER · 空白留白
      </span>
      <span className="text-[11px] opacity-75 mt-0.5">
        {card.data.label || '预览和导出时完全透明隐藏'}
      </span>
    </div>
  );
}
