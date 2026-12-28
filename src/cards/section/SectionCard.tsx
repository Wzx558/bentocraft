import type { SectionCardItem } from '../../types/page';

export function SectionCard({ card }: { card: SectionCardItem }) {
  return (
    <div className="w-full h-full flex flex-col justify-end px-1 pb-1 pt-3">
      <div className="flex items-center gap-2">
        <span
          className="w-1.5 h-1.5 rounded-[2px] shrink-0"
          style={{ backgroundColor: 'var(--accent)' }}
          aria-hidden="true"
        />
        <h2
          className="text-[14.5px] font-semibold tracking-[-0.02em] truncate"
          style={{ color: 'var(--bc-text-primary)' }}
        >
          {card.data.title || '分组标题'}
        </h2>
      </div>
      {card.data.subtitle && (
        <p
          className="text-[12px] mt-0.5 pl-3.5 truncate"
          style={{ color: 'var(--bc-text-muted)' }}
        >
          {card.data.subtitle}
        </p>
      )}
    </div>
  );
}
