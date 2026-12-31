import {
  Globe,
  Sparkles,
  Camera,
  Code2,
  BookOpen,
  Music,
  Video,
  Mail,
  MessageCircle,
  ShoppingBag,
  Heart,
  Star,
  Briefcase,
  Coffee,
  Compass,
  Palette,
  Terminal,
  Mic,
  Flame,
  Award,
  MapPin,
  Send,
  Calendar,
  Zap,
  type LucideIcon,
} from 'lucide-react';

export interface CuratedIconItem {
  id: string;
  label: string;
  Icon: LucideIcon;
  symbol: string; // clean fallback glyph for standalone HTML export
}

export const CURATED_ICONS: CuratedIconItem[] = [
  { id: 'globe', label: '网站', Icon: Globe, symbol: '◎' },
  { id: 'sparkles', label: '灵感', Icon: Sparkles, symbol: '✦' },
  { id: 'camera', label: '摄影', Icon: Camera, symbol: '◉' },
  { id: 'code', label: '代码', Icon: Code2, symbol: '</>' },
  { id: 'book', label: '写作', Icon: BookOpen, symbol: '▤' },
  { id: 'music', label: '音乐', Icon: Music, symbol: '♪' },
  { id: 'video', label: '视频', Icon: Video, symbol: '▶' },
  { id: 'mail', label: '邮箱', Icon: Mail, symbol: '✉' },
  { id: 'chat', label: '聊天', Icon: MessageCircle, symbol: '◯' },
  { id: 'shop', label: '商店', Icon: ShoppingBag, symbol: '▣' },
  { id: 'heart', label: '喜欢', Icon: Heart, symbol: '♥' },
  { id: 'star', label: '精选', Icon: Star, symbol: '★' },
  { id: 'briefcase', label: '工作', Icon: Briefcase, symbol: '▤' },
  { id: 'coffee', label: '咖啡', Icon: Coffee, symbol: '☕' },
  { id: 'compass', label: '探索', Icon: Compass, symbol: '◈' },
  { id: 'palette', label: '设计', Icon: Palette, symbol: '◐' },
  { id: 'terminal', label: '终端', Icon: Terminal, symbol: '>_' },
  { id: 'mic', label: '播客', Icon: Mic, symbol: '◉' },
  { id: 'flame', label: '热门', Icon: Flame, symbol: '▲' },
  { id: 'award', label: '奖项', Icon: Award, symbol: '❖' },
  { id: 'mappin', label: '定位', Icon: MapPin, symbol: '⌖' },
  { id: 'send', label: '联系', Icon: Send, symbol: '➤' },
  { id: 'calendar', label: '日程', Icon: Calendar, symbol: '▦' },
  { id: 'zap', label: '效率', Icon: Zap, symbol: '⚡' },
];

export const CURATED_EMOJIS = [
  '✨',
  '🎨',
  '📷',
  '💻',
  '🎧',
  '📚',
  '☕',
  '🚀',
  '🌿',
  '🎬',
  '✉️',
  '💬',
  '⚡',
  '🔥',
  '🧭',
  '🏷️',
];

export function findCuratedIcon(id?: string): CuratedIconItem | undefined {
  if (!id) return undefined;
  return CURATED_ICONS.find((item) => item.id === id);
}
