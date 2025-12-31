
export type Screen = 'SPLASH' | 'HOME' | 'TEMPLATES' | 'EDITOR' | 'SAVED';

export type Theme = 'light' | 'dark';

export type TemplateCategory = 
  | 'Birthday'
  | 'Thank You'
  | 'Wedding'
  | 'Business'
  | 'Invitation'
  | 'Festival'
  | 'Sale'
  | 'Minimalist'
  | 'Blank Frames';

export interface TemplateMetadata {
  id: string;
  name: string;
  category: TemplateCategory;
  thumbnail: string;
  backgroundUrl: string;
  isPremium: boolean;
  defaultText?: string;
  defaultTextColor?: string;
  placeholderFrame?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export type CardTemplate = TemplateMetadata;

export interface TextLayer {
  id: string;
  type: 'text';
  text: string;
  fontSize: number;
  color: string;
  fontFamily: string;
  x: number;
  y: number;
  rotation: number;
  outlineColor: string;
  outlineWidth: number;
  gradientEnabled: boolean;
  gradientColor2: string;
  curvature: number;
}

export interface StickerLayer {
  id: string;
  type: 'sticker';
  imageUrl: string;
  x: number;
  y: number;
  size: number;
  rotation: number;
}

export interface PhotoLayer {
  id: string;
  type: 'photo';
  imageUrl: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export type UnifiedLayer = TextLayer | StickerLayer | PhotoLayer;

export interface CardState {
  template: CardTemplate | null;
  layers: UnifiedLayer[];
}
