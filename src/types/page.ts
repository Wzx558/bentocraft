export type CardType = 'profile' | 'link' | 'section';

export type CardSize = '1x1' | '2x1' | '1x2' | '2x2' | '4x1';

export type ThemePresetId = 'cream' | 'midnight' | 'aurora' | 'peach' | 'paper';

export type RadiusPresetId = 'sharp' | 'rounded' | 'pill';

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
  tags: string[];
}

export interface LinkCardData {
  platform: string;
  title: string;
  subtitle: string;
  actionType: 'url' | 'copy';
  url: string;
  copyValue: string;
  buttonLabel: string;
  icon: string;
  iconEmoji: string;
  accentColor: string;
  cardBg: string;
}

export interface SectionCardData {
  title: string;
  subtitle: string;
}

export type ProfileCardItem = {
  id: string;
  type: 'profile';
  size: CardSize;
  data: ProfileCardData;
};

export type LinkCardItem = {
  id: string;
  type: 'link';
  size: CardSize;
  data: LinkCardData;
};

export type SectionCardItem = {
  id: string;
  type: 'section';
  size: '4x1';
  data: SectionCardData;
};

export type CardItem = ProfileCardItem | LinkCardItem | SectionCardItem;

export interface PageMeta {
  pageTitle: string;
  pageDescription: string;
  footerText: string;
}

export interface PageTheme {
  preset: ThemePresetId;
  radius: RadiusPresetId;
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
