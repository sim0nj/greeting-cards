export enum Occasion {
  BIRTHDAY = 'Birthday',
  WEDDING = 'Wedding',
  NEW_YEAR = 'New Year',
  THANK_YOU = 'Thank You',
  CHRISTMAS = 'Christmas',
  VALENTINES = 'Valentine\'s Day',
  MOTHERS_DAY = 'Mother\'s Day',
  FATHERS_DAY = 'Father\'s Day',
  GRADUATION = 'Graduation',
  ANNIVERSARY = 'Anniversary',
  GET_WELL = 'Get Well',
  CONGRATULATIONS = 'Congratulations',
  CUSTOM = 'Custom'
}

export enum ArtStyle {
  WATERCOLOR = 'Watercolor',
  MINIMALIST = 'Minimalist',
  CARTOON = 'Cartoon',
  OIL_PAINTING = 'Oil Painting',
  CYBERPUNK = 'Cyberpunk',
  VINTAGE = 'Vintage',
  ANIME = 'Anime',
  REALISTIC = 'Realistic',
  ABSTRACT = 'Abstract',
  FLORAL = 'Floral',
  GEOMETRIC = 'Geometric',
  RUSTIC = 'Rustic'
}

export enum CardSize {
  SOCIAL_MEDIA = 'Social Media (1080x1080)',
  PORTRAIT = 'Portrait (1024x1536)',
  LANDSCAPE = 'Landscape (1536x1024)',
  A4_PRINT = 'A4 Print (2480x3508)',
  INSTAGRAM_STORY = 'Instagram Story (1080x1920)'
}

export enum ColorScheme {
  WARM = 'Warm Colors',
  COOL = 'Cool Colors',
  PASTEL = 'Pastel',
  VIBRANT = 'Vibrant',
  MONOCHROME = 'Monochrome',
  NEUTRAL = 'Neutral',
  RAINBOW = 'Rainbow'
}

export enum FontFamily {
  SERIF = 'Serif',
  SANS_SERIF = 'Sans Serif',
  SCRIPT = 'Script',
  HANDWRITING = 'Handwriting',
  MODERN = 'Modern',
  CLASSIC = 'Classic'
}

export enum Language {
  EN = 'English',
  ZH = '中文',
  ES = 'Español',
  FR = 'Français',
  DE = 'Deutsch',
  JA = '日本語',
  KO = '한국어'
}

export interface CardFormData {
  recipient: string;
  occasion: Occasion;
  customOccasion?: string;
  style: ArtStyle;
  tone: string;
  additionalDetails?: string;
  customImage?: string;
  colorScheme: ColorScheme;
  fontFamily: FontFamily;
  cardSize: CardSize;
  signature?: string;
  watermark?: boolean;
  language: Language;
}

export interface GeneratedCard {
  imageUrl: string;
  message: string;
  id: string;
  timestamp: number;
  cardSize: CardSize;
}

export interface LoadingState {
  isGeneratingImage: boolean;
  isGeneratingText: boolean;
}

export interface SocialShareOptions {
  platform: 'wechat' | 'weibo' | 'instagram' | 'twitter' | 'facebook';
  cardId: string;
}
