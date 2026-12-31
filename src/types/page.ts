export type CardType =
  | 'profile'
  | 'link'
  | 'section'
  | 'image'
  | 'note'
  | 'qrcode'
  | 'spacer';

export type CardSize = '1x1' | '2x1' | '3x1' | '4x1' | '1x2' | '2x2' | '2x3';

export type CardShape = 'rect' | 'pill' | 'circle';

export type CardTextAlign = 'left' | 'center';

export type ThemePresetId = 'cream' | 'midnight' | 'aurora' | 'peach' | 'paper';

export type RadiusPresetId = 'sharp' | 'rounded' | 'pill';

export type CardStyleId = 'solid' | 'wireframe' | 'glass' | 'brutal';

export type FontStyleId = 'sans' | 'serif' | 'mono';

export type HoverEffectId = 'lift' | 'tilt' | 'glow' | 'none';

export type CanvasPatternId = 'none' | 'dots' | 'grid' | 'noise';

export type LayoutMode = 'grid' | 'free';

export type CanvasBgMode = 'theme' | 'color' | 'gradient' | 'image';

export interface PageCanvasBg {
  mode: CanvasBgMode;
  color: string;
  gradient: string;
  image: string;
  overlayOpacity: number; // 0 - 80
}

export interface CardLayoutAndStyle {
  shape?: CardShape;
  align?: CardTextAlign;
  borderColor?: string;
  textColor?: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  pinned?: boolean;
}

export interface ProfileCardData {
  name: string;
  role: string;
  bio: string;
  location: string;
  statusText: string;
  avatar: string;
  avatarEmoji: string;
  accentColor: string;
  cardBg: string;
  coverImage?: string;
  showBio?: boolean;
  showTags?: boolean;
  showStatus?: boolean;
  tags: string[];
}

export type LinkIconMode = 'monogram' | 'lucide' | 'emoji' | 'image';

export interface LinkCardData {
  platform: string;
  title: string;
  subtitle: string;
  actionType: 'url' | 'copy' | 'modal';
  url: string;
  copyValue: string;
  modalTitle?: string;
  modalBody?: string;
  modalImage?: string;
  buttonLabel: string;
  iconMode?: LinkIconMode;
  lucideIcon?: string;
  icon: string;
  iconEmoji: string;
  accentColor: string;
  cardBg: string;
  coverImage?: string;
  showSubtitle?: boolean;
  showButton?: boolean;
}

export interface SectionCardData {
  title: string;
  subtitle: string;
}

export interface ImageCardData {
  image: string;
  title: string;
  caption: string;
  linkUrl: string;
  fit: 'cover' | 'contain';
  actionType: 'lightbox' | 'url' | 'none';
  showCaption: boolean;
  cardBg: string;
}

export interface NoteCardData {
  kicker: string;
  title: string;
  content: string;
  highlight: boolean;
  cardBg: string;
}

export interface QrCodeCardData {
  title: string;
  subtitle: string;
  qrImage: string;
  accountText: string;
  buttonLabel: string;
  accentColor: string;
  cardBg: string;
}

export interface SpacerCardData {
  label: string;
}

export type ProfileCardItem = CardLayoutAndStyle & {
  id: string;
  type: 'profile';
  size: CardSize;
  data: ProfileCardData;
};

export type LinkCardItem = CardLayoutAndStyle & {
  id: string;
  type: 'link';
  size: CardSize;
  data: LinkCardData;
};

export type SectionCardItem = CardLayoutAndStyle & {
  id: string;
  type: 'section';
  size: CardSize;
  data: SectionCardData;
};

export type ImageCardItem = CardLayoutAndStyle & {
  id: string;
  type: 'image';
  size: CardSize;
  data: ImageCardData;
};

export type NoteCardItem = CardLayoutAndStyle & {
  id: string;
  type: 'note';
  size: CardSize;
  data: NoteCardData;
};

export type QrCodeCardItem = CardLayoutAndStyle & {
  id: string;
  type: 'qrcode';
  size: CardSize;
  data: QrCodeCardData;
};

export type SpacerCardItem = CardLayoutAndStyle & {
  id: string;
  type: 'spacer';
  size: CardSize;
  data: SpacerCardData;
};

export type CardItem =
  | ProfileCardItem
  | LinkCardItem
  | SectionCardItem
  | ImageCardItem
  | NoteCardItem
  | QrCodeCardItem
  | SpacerCardItem;

export interface PageMeta {
  pageTitle: string;
  pageDescription: string;
  footerText: string;
}

export interface PageTheme {
  preset: ThemePresetId;
  radius: RadiusPresetId;
  cardStyle?: CardStyleId;
  fontStyle?: FontStyleId;
  hoverEffect?: HoverEffectId;
  pattern?: CanvasPatternId;
  layoutMode?: LayoutMode;
  canvasBg?: PageCanvasBg;
}

export interface PageDocument {
  version: 1;
  meta: PageMeta;
  theme: PageTheme;
  cards: CardItem[];
  updatedAt: string;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone?: 'default' | 'success' | 'error';
}

export interface PreviewModalPayload {
  kind: 'image' | 'qrcode' | 'detail';
  title: string;
  subtitle?: string;
  body?: string;
  image?: string;
  copyText?: string;
  linkUrl?: string;
}
