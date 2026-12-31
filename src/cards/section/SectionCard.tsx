import type { SectionCardItem } from '../../types/page';

export function SectionCard({ card }: { card: SectionCardItem }) {
  const centered = card.align === 'center' || card.shape === 'circle';
  const titleColor = card.textColor || 'var(--bc-text-primary)';

  return (
    <div
      className={`w-full h-full flex flex-col justify-end px-2 pb-1 pt-3 ${
        centered ? 'items-center text-center justify-center' : ''
      }`}
    >
      <div className={`flex items-center gap-2 ${centered ? 'justify-center' : ''}`}>
        <span
          className="w-1.5 h-1.5 rounded-[2px] shrink-0"
          style={{ backgroundColor: card.textColor || 'var(--accent)' }}
          aria-hidden="true"
        />
        <h2
          className="text-[14.5px] font-semibold tracking-[-0.02em] truncate"
          style={{ color: titleColor }}
        >
          {card.data.title || '分组标题'}
        </h2>
      </div>
      {card.data.subtitle && (
        <p
          className={`text-[12px] mt-0.5 truncate max-w-full ${centered ? '' : 'pl-3.5'}`}
          style={{ color: card.textColor || 'var(--bc-text-muted)', opacity: card.textColor ? 0.78 : 1 }}
        >
          {card.data.subtitle}
        </p>
      )}
    </div>
  );
}
