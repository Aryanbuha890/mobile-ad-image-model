export type ThemeKey =
  | 'minimal_white'
  | 'dark_premium'
  | 'festival'
  | 'bold_sport'
  | 'purple_elite'
  | 'emerald_fresh';

export type TemplateKey = 'classic' | 'bold_center' | 'side_split' | 'luxury';
export type BadgeStyle = 'combined' | 'separate' | 'wide_banner' | 'stacked';
export type BgPattern = 'swoosh' | 'grid' | 'dots' | 'diagonal' | 'waves' | 'clean';

export interface PosterConfig {
  // Shop Info
  shopName: string;
  phone: string;
  instagram: string;
  address: string;
  logoImage: string | null;

  // Product Info
  brand: string;
  modelName: string;
  storage: string;
  price: string;
  oldPrice: string;
  features: string[];
  phoneImage: string | null;

  // Design
  theme: ThemeKey;
  template: TemplateKey;
  badgeStyle: BadgeStyle;
  bgPattern: BgPattern;
  accentColor: string | null; // null = use theme default
  dimension: DimensionKey;
}

export type DimensionKey = '1080x1080' | '1080x1350' | '1080x1920';

export const DIMENSIONS: Record<DimensionKey, { w: number; h: number; label: string }> = {
  '1080x1080': { w: 1080, h: 1080, label: 'Square 1:1' },
  '1080x1350': { w: 1080, h: 1350, label: 'Portrait 4:5' },
  '1080x1920': { w: 1080, h: 1920, label: 'Story 9:16' },
};

export const TEMPLATES: Record<TemplateKey, { name: string; desc: string }> = {
  classic: { name: 'Classic', desc: 'Brand → Model → Phone → Price' },
  bold_center: { name: 'Bold Center', desc: 'Full-bleed phone, overlay text' },
  side_split: { name: 'Side Split', desc: 'Phone right, text left column' },
  luxury: { name: 'Luxury', desc: 'Elegant framed card design' },
};

export const BADGE_STYLES: Record<BadgeStyle, { name: string }> = {
  combined: { name: 'Combined Pill' },
  separate: { name: 'Two Buttons' },
  wide_banner: { name: 'Wide Banner' },
  stacked: { name: 'Stacked' },
};

export const BG_PATTERNS: Record<BgPattern, { name: string }> = {
  swoosh: { name: 'Swoosh' },
  waves: { name: 'Waves' },
  grid: { name: 'Grid' },
  dots: { name: 'Dots' },
  diagonal: { name: 'Diagonal' },
  clean: { name: 'Clean' },
};
