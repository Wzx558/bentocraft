import type { CSSProperties } from 'react';
import type {
  CardItem,
  CardStyleId,
  HoverEffectId,
  PreviewModalPayload,
} from '../types/page';
import { ProfileCard } from '../cards/profile/ProfileCard';
import { LinkCard } from '../cards/link/LinkCard';
import { SectionCard } from '../cards/section/SectionCard';
import { ImageCard } from '../cards/image/ImageCard';
import { NoteCard } from '../cards/note/NoteCard';
import { QrCodeCard } from '../cards/qrcode/QrCodeCard';
import { SpacerCard } from '../cards/spacer/SpacerCard';

export function getCardCustomBg(card: CardItem): string {
  if (card.type === 'section' || card.type === 'spacer') return '';
  return card.data.cardBg || '';
}

export function getCardSurfaceClass(
  card: CardItem,
  cardStyle: CardStyleId,
  hoverEffect: HoverEffectId,
  isPreview: boolean,
  isSelected: boolean
): string {
  const shape = card.shape || 'rect';
  const shapeCls =
    shape === 'circle'
      ? 'bc-shape-circle'
      : shape === 'pill'
        ? 'bc-shape-pill'
        : 'bc-shape-rect';

  if (card.type === 'spacer') {
    if (isPreview) return 'border-transparent bg-transparent shadow-none pointer-events-none';
    return `${shapeCls} border border-dashed transition ${
      isSelected
        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
        : 'border-[var(--line-strong)]/70 hover:border-[var(--accent)]'
    }`;
  }

  if (card.type === 'section') {
    if (isPreview) return '';
    return `${shapeCls} border border-dashed transition ${
      isSelected
        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
        : 'border-transparent hover:border-[var(--line-strong)]'
    }`;
  }

  const styleCls = `bc-style-${cardStyle}`;
  const hoverCls = isPreview ? `bc-card-interactive bc-hover-${hoverEffect}` : '';
  const selectCls = !isPreview
    ? isSelected
      ? '!border-[var(--accent)] ring-3 ring-[var(--accent-soft)]'
      : 'hover:!border-[var(--line-strong)]'
    : '';

  return `bc-card-surface ${styleCls} ${shapeCls} ${hoverCls} ${selectCls}`;
}

export function getCardSurfaceInlineStyle(
  card: CardItem,
  cardStyle: CardStyleId
): CSSProperties {
  if (card.type === 'spacer') return {};
  const style: CSSProperties = {};
  const customBg = getCardCustomBg(card);

  if (customBg && cardStyle !== 'wireframe') {
    style.backgroundColor = customBg;
  }
  if (card.borderColor) {
    style.borderColor = card.borderColor;
  }
  if (card.textColor) {
    style.color = card.textColor;
  }
  return style;
}

export function renderCardBody(
  card: CardItem,
  isPreview: boolean,
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void,
  onOpenModal?: (payload: PreviewModalPayload) => void
) {
  switch (card.type) {
    case 'profile':
      return <ProfileCard card={card} />;
    case 'section':
      return <SectionCard card={card} />;
    case 'image':
      return <ImageCard card={card} isPreview={isPreview} onOpenModal={onOpenModal} />;
    case 'note':
      return <NoteCard card={card} />;
    case 'qrcode':
      return <QrCodeCard card={card} isPreview={isPreview} onOpenModal={onOpenModal} />;
    case 'spacer':
      return <SpacerCard card={card} isPreview={isPreview} />;
    case 'link':
    default:
      return (
        <LinkCard
          card={card}
          isPreview={isPreview}
          onNotify={onNotify}
          onOpenModal={onOpenModal}
        />
      );
  }
}
