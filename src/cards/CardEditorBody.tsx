import type { CardItem } from '../types/page';
import { ProfileEditor } from './profile/ProfileEditor';
import { LinkEditor } from './link/LinkEditor';
import { SectionEditor } from './section/SectionEditor';
import { ImageEditor } from './image/ImageEditor';
import { NoteEditor } from './note/NoteEditor';
import { QrCodeEditor } from './qrcode/QrCodeEditor';
import { SpacerEditor } from './spacer/SpacerEditor';
import {
  ClockEditor,
  CountdownEditor,
  MapEditor,
  StatsEditor,
} from './widgets/LiveWidgetEditors';
import {
  GalleryEditor,
  MusicEditor,
  VideoEditor,
} from './widgets/MediaWidgetEditors';
import {
  ProjectEditor,
  SkillsEditor,
  TimelineEditor,
} from './widgets/PortfolioWidgetEditors';
import {
  EmbedEditor,
  FaqEditor,
  GithubEditor,
} from './widgets/DevWidgetEditors';

interface CardEditorBodyProps {
  card: CardItem;
  onUpdateCard: (next: CardItem) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

export function CardEditorBody({ card, onUpdateCard, onNotify }: CardEditorBodyProps) {
  switch (card.type) {
    case 'profile':
      return (
        <ProfileEditor
          data={card.data}
          onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
          onNotify={onNotify}
        />
      );
    case 'link':
      return (
        <LinkEditor
          data={card.data}
          onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
          onNotify={onNotify}
        />
      );
    case 'image':
      return (
        <ImageEditor
          data={card.data}
          onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
          onNotify={onNotify}
        />
      );
    case 'note':
      return (
        <NoteEditor
          data={card.data}
          onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
        />
      );
    case 'qrcode':
      return (
        <QrCodeEditor
          data={card.data}
          onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
          onNotify={onNotify}
        />
      );
    case 'spacer':
      return (
        <SpacerEditor
          data={card.data}
          onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
        />
      );
    case 'section':
      return (
        <SectionEditor
          data={card.data}
          onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
        />
      );
    case 'clock':
      return (
        <ClockEditor
          data={card.data}
          onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
        />
      );
    case 'map':
      return (
        <MapEditor
          data={card.data}
          onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
        />
      );
    case 'stats':
      return (
        <StatsEditor
          data={card.data}
          onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
        />
      );
    case 'countdown':
      return (
        <CountdownEditor
          data={card.data}
          onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
        />
      );
    case 'music':
      return (
        <MusicEditor
          data={card.data}
          onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
          onNotify={onNotify}
        />
      );
    case 'video':
      return (
        <VideoEditor
          data={card.data}
          onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
          onNotify={onNotify}
        />
      );
    case 'gallery':
      return (
        <GalleryEditor
          data={card.data}
          onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
          onNotify={onNotify}
        />
      );
    case 'project':
      return (
        <ProjectEditor
          data={card.data}
          onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
          onNotify={onNotify}
        />
      );
    case 'timeline':
      return (
        <TimelineEditor
          data={card.data}
          onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
        />
      );
    case 'skills':
      return (
        <SkillsEditor
          data={card.data}
          onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
        />
      );
    case 'github':
      return (
        <GithubEditor
          data={card.data}
          onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
        />
      );
    case 'faq':
      return (
        <FaqEditor
          data={card.data}
          onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
        />
      );
    case 'embed':
      return (
        <EmbedEditor
          data={card.data}
          onChange={(nextData) => onUpdateCard({ ...card, data: nextData })}
        />
      );
    default:
      return null;
  }
}
