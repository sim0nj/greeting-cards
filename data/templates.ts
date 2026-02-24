import { CardFormData, Occasion, ArtStyle, ColorScheme, FontFamily, Language, CardSize } from '../types';

export interface CardTemplate {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  category: TemplateCategory;
  tags: string[];
  isPremium: boolean;
  preset: Partial<CardFormData>;
}

export enum TemplateCategory {
  BIRTHDAY = 'Birthday',
  WEDDING = 'Wedding',
  HOLIDAY = 'Holiday',
  THANK_YOU = 'Thank You',
  CONGRATULATIONS = 'Congratulations',
  SEASONAL = 'Seasonal',
  BUSINESS = 'Business',
  ROMANTIC = 'Romantic'
}

export const CARD_TEMPLATES: CardTemplate[] = [
  {
    id: 'birthday-classic',
    name: 'Classic Birthday',
    description: 'A timeless birthday card with elegant design',
    thumbnail: 'https://images.unsplash.com/photo-1558636508-e0db3814bd1d?w=400',
    category: TemplateCategory.BIRTHDAY,
    tags: ['birthday', 'classic', 'elegant'],
    isPremium: false,
    preset: {
      occasion: Occasion.BIRTHDAY,
      style: ArtStyle.WATERCOLOR,
      tone: 'Heartwarming',
      colorScheme: ColorScheme.PASTEL,
      fontFamily: FontFamily.SERIF,
      language: Language.EN
    }
  },
  {
    id: 'birthday-fun',
    name: 'Fun Birthday',
    description: 'A playful and colorful birthday card',
    thumbnail: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=400',
    category: TemplateCategory.BIRTHDAY,
    tags: ['birthday', 'fun', 'colorful'],
    isPremium: false,
    preset: {
      occasion: Occasion.BIRTHDAY,
      style: ArtStyle.CARTOON,
      tone: 'Funny',
      colorScheme: ColorScheme.VIBRANT,
      fontFamily: FontFamily.HANDWRITING,
      language: Language.EN
    }
  },
  {
    id: 'wedding-elegant',
    name: 'Elegant Wedding',
    description: 'A sophisticated wedding card with romantic touches',
    thumbnail: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=400',
    category: TemplateCategory.WEDDING,
    tags: ['wedding', 'elegant', 'romantic'],
    isPremium: true,
    preset: {
      occasion: Occasion.WEDDING,
      style: ArtStyle.FLORAL,
      tone: 'Romantic',
      colorScheme: ColorScheme.NEUTRAL,
      fontFamily: FontFamily.SCRIPT,
      language: Language.EN
    }
  },
  {
    id: 'wedding-modern',
    name: 'Modern Wedding',
    description: 'A contemporary wedding card design',
    thumbnail: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=400',
    category: TemplateCategory.WEDDING,
    tags: ['wedding', 'modern', 'minimalist'],
    isPremium: true,
    preset: {
      occasion: Occasion.WEDDING,
      style: ArtStyle.MINIMALIST,
      tone: 'Sincere',
      colorScheme: ColorScheme.MONOCHROME,
      fontFamily: FontFamily.MODERN,
      language: Language.EN
    }
  },
  {
    id: 'christmas-traditional',
    name: 'Traditional Christmas',
    description: 'A classic Christmas card with festive elements',
    thumbnail: 'https://images.unsplash.com/photo-1512389142860-9c449e58a814?w=400',
    category: TemplateCategory.HOLIDAY,
    tags: ['christmas', 'traditional', 'festive'],
    isPremium: false,
    preset: {
      occasion: Occasion.CHRISTMAS,
      style: ArtStyle.VINTAGE,
      tone: 'Warm',
      colorScheme: ColorScheme.WARM,
      fontFamily: FontFamily.CLASSIC,
      language: Language.EN
    }
  },
  {
    id: 'christmas-modern',
    name: 'Modern Christmas',
    description: 'A contemporary take on Christmas greetings',
    thumbnail: 'https://images.unsplash.com/photo-1543934638-bd2e138430c4?w=400',
    category: TemplateCategory.HOLIDAY,
    tags: ['christmas', 'modern', 'stylish'],
    isPremium: true,
    preset: {
      occasion: Occasion.CHRISTMAS,
      style: ArtStyle.GEOMETRIC,
      tone: 'Joyful',
      colorScheme: ColorScheme.COOL,
      fontFamily: FontFamily.SANS_SERIF,
      language: Language.EN
    }
  },
  {
    id: 'thankyou-simple',
    name: 'Simple Thank You',
    description: 'A clean and heartfelt thank you card',
    thumbnail: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?w=400',
    category: TemplateCategory.THANK_YOU,
    tags: ['thank you', 'simple', 'heartfelt'],
    isPremium: false,
    preset: {
      occasion: Occasion.THANK_YOU,
      style: ArtStyle.MINIMALIST,
      tone: 'Sincere',
      colorScheme: ColorScheme.NEUTRAL,
      fontFamily: FontFamily.SANS_SERIF,
      language: Language.EN
    }
  },
  {
    id: 'thankyou-floral',
    name: 'Floral Thank You',
    description: 'A beautiful thank you card with floral design',
    thumbnail: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=400',
    category: TemplateCategory.THANK_YOU,
    tags: ['thank you', 'floral', 'beautiful'],
    isPremium: true,
    preset: {
      occasion: Occasion.THANK_YOU,
      style: ArtStyle.FLORAL,
      tone: 'Grateful',
      colorScheme: ColorScheme.PASTEL,
      fontFamily: FontFamily.SCRIPT,
      language: Language.EN
    }
  },
  {
    id: 'congrats-bold',
    name: 'Bold Congratulations',
    description: 'A vibrant congratulations card',
    thumbnail: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=400',
    category: TemplateCategory.CONGRATULATIONS,
    tags: ['congratulations', 'bold', 'vibrant'],
    isPremium: false,
    preset: {
      occasion: Occasion.CONGRATULATIONS,
      style: ArtStyle.ABSTRACT,
      tone: 'Excited',
      colorScheme: ColorScheme.VIBRANT,
      fontFamily: FontFamily.MODERN,
      language: Language.EN
    }
  },
  {
    id: 'congrats-elegant',
    name: 'Elegant Congratulations',
    description: 'A sophisticated congratulations card',
    thumbnail: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=400',
    category: TemplateCategory.CONGRATULATIONS,
    tags: ['congratulations', 'elegant', 'sophisticated'],
    isPremium: true,
    preset: {
      occasion: Occasion.CONGRATULATIONS,
      style: ArtStyle.MINIMALIST,
      tone: 'Proud',
      colorScheme: ColorScheme.MONOCHROME,
      fontFamily: FontFamily.SERIF,
      language: Language.EN
    }
  },
  {
    id: 'valentines-romantic',
    name: 'Romantic Valentine',
    description: 'A romantic Valentine\'s Day card',
    thumbnail: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=400',
    category: TemplateCategory.ROMANTIC,
    tags: ['valentine', 'romantic', 'love'],
    isPremium: true,
    preset: {
      occasion: Occasion.VALENTINES,
      style: ArtStyle.FLORAL,
      tone: 'Romantic',
      colorScheme: ColorScheme.WARM,
      fontFamily: FontFamily.SCRIPT,
      language: Language.EN
    }
  },
  {
    id: 'mothers-day',
    name: 'Mother\'s Day Special',
    description: 'A loving Mother\'s Day card',
    thumbnail: 'https://images.unsplash.com/photo-1493857671505-72967e2e2760?w=400',
    category: TemplateCategory.SEASONAL,
    tags: ['mother\'s day', 'family', 'love'],
    isPremium: false,
    preset: {
      occasion: Occasion.MOTHERS_DAY,
      style: ArtStyle.WATERCOLOR,
      tone: 'Loving',
      colorScheme: ColorScheme.PASTEL,
      fontFamily: FontFamily.HANDWRITING,
      language: Language.EN
    }
  },
  {
    id: 'fathers-day',
    name: 'Father\'s Day Special',
    description: 'A thoughtful Father\'s Day card',
    thumbnail: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
    category: TemplateCategory.SEASONAL,
    tags: ['father\'s day', 'family', 'appreciation'],
    isPremium: false,
    preset: {
      occasion: Occasion.FATHERS_DAY,
      style: ArtStyle.RUSTIC,
      tone: 'Appreciative',
      colorScheme: ColorScheme.NEUTRAL,
      fontFamily: FontFamily.SANS_SERIF,
      language: Language.EN
    }
  },
  {
    id: 'graduation',
    name: 'Graduation Celebration',
    description: 'A celebratory graduation card',
    thumbnail: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=400',
    category: TemplateCategory.CONGRATULATIONS,
    tags: ['graduation', 'celebration', 'achievement'],
    isPremium: false,
    preset: {
      occasion: Occasion.GRADUATION,
      style: ArtStyle.MINIMALIST,
      tone: 'Proud',
      colorScheme: ColorScheme.VIBRANT,
      fontFamily: FontFamily.SANS_SERIF,
      language: Language.EN
    }
  },
  {
    id: 'business-professional',
    name: 'Professional Business',
    description: 'A professional business greeting card',
    thumbnail: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
    category: TemplateCategory.BUSINESS,
    tags: ['business', 'professional', 'corporate'],
    isPremium: true,
    preset: {
      occasion: Occasion.CUSTOM,
      style: ArtStyle.MINIMALIST,
      tone: 'Professional',
      colorScheme: ColorScheme.MONOCHROME,
      fontFamily: FontFamily.SANS_SERIF,
      language: Language.EN,
      customOccasion: 'Business Greeting'
    }
  }
];

export const getTemplatesByCategory = (category: TemplateCategory): CardTemplate[] => {
  return CARD_TEMPLATES.filter(template => template.category === category);
};

export const getTemplatesByTag = (tag: string): CardTemplate[] => {
  return CARD_TEMPLATES.filter(template => template.tags.includes(tag));
};

export const getPremiumTemplates = (): CardTemplate[] => {
  return CARD_TEMPLATES.filter(template => template.isPremium);
};

export const getFreeTemplates = (): CardTemplate[] => {
  return CARD_TEMPLATES.filter(template => !template.isPremium);
};

export const searchTemplates = (query: string): CardTemplate[] => {
  const lowerQuery = query.toLowerCase();
  return CARD_TEMPLATES.filter(template =>
    template.name.toLowerCase().includes(lowerQuery) ||
    template.description.toLowerCase().includes(lowerQuery) ||
    template.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
  );
};
