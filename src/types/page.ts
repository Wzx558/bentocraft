export type CardType =
  | 'profile'
  | 'link'
  | 'section'
  | 'image'
  | 'note'
  | 'qrcode'
  | 'spacer'
  | 'clock'
  | 'map'
  | 'stats'
  | 'countdown'
  | 'music'
  | 'video'
  | 'gallery'
  | 'project'
  | 'timeline'
  | 'skills'
  | 'github'
  | 'faq'
  | 'embed';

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

// --- Pack 1: Live Micro-Widgets ---
export interface ClockCardData {
  title: string;
  timezone: string;
  format24h: boolean;
  showSeconds: boolean;
  statusText: string;
  statusColor: string;
  accentColor: string;
  cardBg: string;
}

export interface MapCardData {
  title: string;
  subtitle: string;
  lat: number;
  lng: number;
  pinLabel: string;
  mapTheme: 'light' | 'dark' | 'blueprint';
  linkUrl: string;
  accentColor: string;
  cardBg: string;
}

export interface StatEntry {
  label: string;
  value: string;
  note?: string;
}

export interface StatsCardData {
  title: string;
  items: StatEntry[];
  accentColor: string;
  cardBg: string;
}

export interface CountdownCardData {
  title: string;
  subtitle: string;
  mode: 'countdown' | 'progress';
  targetDate: string;
  progress: number;
  progressLabel: string;
  accentColor: string;
  cardBg: string;
}

// --- Pack 2: Media & Gallery ---
export interface MusicCardData {
  title: string;
  artist: string;
  albumCover: string;
  platform: 'netease' | 'spotify' | 'apple' | 'podcast' | 'custom';
  listenUrl: string;
  embedUrl: string;
  playingLabel: string;
  accentColor: string;
  cardBg: string;
}

export interface VideoCardData {
  title: string;
  subtitle: string;
  videoUrl: string;
  posterImage: string;
  autoEmbed: boolean;
  cardBg: string;
}

export interface GalleryImageEntry {
  url: string;
  caption?: string;
}

export interface GalleryCardData {
  title: string;
  subtitle: string;
  layout: 'carousel' | 'grid';
  images: GalleryImageEntry[];
  cardBg: string;
}

// --- Pack 3: Portfolio & Resume ---
export interface ProjectCardData {
  title: string;
  badge: string;
  description: string;
  coverImage: string;
  tags: string[];
  demoUrl: string;
  repoUrl: string;
  demoLabel: string;
  repoLabel: string;
  accentColor: string;
  cardBg: string;
}

export interface TimelineEntry {
  period: string;
  role: string;
  org: string;
  detail?: string;
}

export interface TimelineCardData {
  title: string;
  subtitle: string;
  items: TimelineEntry[];
  accentColor: string;
  cardBg: string;
}

export interface SkillEntry {
  name: string;
  level: number;
}

export interface SkillsCardData {
  title: string;
  subtitle: string;
  displayMode: 'bars' | 'pills';
  items: SkillEntry[];
  accentColor: string;
  cardBg: string;
}

// --- Pack 4: Developer & Conversion ---
export interface GithubCardData {
  title: string;
  username: string;
  tagline: string;
  starsText: string;
  reposText: string;
  highlightRepo: string;
  showHeatmap: boolean;
  accentColor: string;
  cardBg: string;
}

export interface FaqEntry {
  question: string;
  answer: string;
  price?: string;
  tag?: string;
}

export interface FaqCardData {
  title: string;
  mode: 'pricing' | 'faq';
  items: FaqEntry[];
  ctaLabel: string;
  ctaUrl: string;
  accentColor: string;
  cardBg: string;
}

export interface EmbedCardData {
  title: string;
  embedUrl: string;
  showHeader: boolean;
  cardBg: string;
}

// --- Card Item Union ---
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

export type ClockCardItem = CardLayoutAndStyle & {
  id: string;
  type: 'clock';
  size: CardSize;
  data: ClockCardData;
};

export type MapCardItem = CardLayoutAndStyle & {
  id: string;
  type: 'map';
  size: CardSize;
  data: MapCardData;
};

export type StatsCardItem = CardLayoutAndStyle & {
  id: string;
  type: 'stats';
  size: CardSize;
  data: StatsCardData;
};

export type CountdownCardItem = CardLayoutAndStyle & {
  id: string;
  type: 'countdown';
  size: CardSize;
  data: CountdownCardData;
};

export type MusicCardItem = CardLayoutAndStyle & {
  id: string;
  type: 'music';
  size: CardSize;
  data: MusicCardData;
};

export type VideoCardItem = CardLayoutAndStyle & {
  id: string;
  type: 'video';
  size: CardSize;
  data: VideoCardData;
};

export type GalleryCardItem = CardLayoutAndStyle & {
  id: string;
  type: 'gallery';
  size: CardSize;
  data: GalleryCardData;
};

export type ProjectCardItem = CardLayoutAndStyle & {
  id: string;
  type: 'project';
  size: CardSize;
  data: ProjectCardData;
};

export type TimelineCardItem = CardLayoutAndStyle & {
  id: string;
  type: 'timeline';
  size: CardSize;
  data: TimelineCardData;
};

export type SkillsCardItem = CardLayoutAndStyle & {
  id: string;
  type: 'skills';
  size: CardSize;
  data: SkillsCardData;
};

export type GithubCardItem = CardLayoutAndStyle & {
  id: string;
  type: 'github';
  size: CardSize;
  data: GithubCardData;
};

export type FaqCardItem = CardLayoutAndStyle & {
  id: string;
  type: 'faq';
  size: CardSize;
  data: FaqCardData;
};

export type EmbedCardItem = CardLayoutAndStyle & {
  id: string;
  type: 'embed';
  size: CardSize;
  data: EmbedCardData;
};

export type CardItem =
  | ProfileCardItem
  | LinkCardItem
  | SectionCardItem
  | ImageCardItem
  | NoteCardItem
  | QrCodeCardItem
  | SpacerCardItem
  | ClockCardItem
  | MapCardItem
  | StatsCardItem
  | CountdownCardItem
  | MusicCardItem
  | VideoCardItem
  | GalleryCardItem
  | ProjectCardItem
  | TimelineCardItem
  | SkillsCardItem
  | GithubCardItem
  | FaqCardItem
  | EmbedCardItem;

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
