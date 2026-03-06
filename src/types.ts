export type ThemeKey =
  | 'minimal_white'
  | 'dark_premium'
  | 'festival'
  | 'bold_sport'
  | 'purple_elite'
  | 'emerald_fresh'
  | 'ocean_blue'
  | 'sunset_orange'
  | 'midnight_gold'
  | 'rose_pink'
  | 'cyber_teal'
  | 'charcoal_silver'
  | 'cherry_blossom'
  | 'royal_navy';

export type TemplateKey = 'classic' | 'bold_center' | 'side_split' | 'luxury' | 'neon_glow' | 'minimal_split' | 'neon_card' | 'triband' | 'diagonal_cut' | 'spotlight' | 'glass_card' | 'mega_hero';
export type BadgeStyle = 'combined' | 'separate' | 'wide_banner' | 'stacked' | 'tag_ribbon' | 'circle_price' | 'gradient_bar';
export type BgPattern = 'swoosh' | 'grid' | 'dots' | 'diagonal' | 'waves' | 'clean' | 'circles' | 'hexagon' | 'cross' | 'radial';
export type BgMode = 'design' | 'photo' | 'both';
export type FontStyle = 'outfit' | 'inter' | 'oswald' | 'playfair';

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

  // Background photo
  bgPhoto: string | null;
  bgPhotoOpacity: number;
  showBgPattern: boolean;  // show SVG pattern on top of bg photo
  bgMode: BgMode;  // 'design' = inbuilt only, 'photo' = bg image only, 'both' = both together

  // Per-element color overrides (null = use theme default)
  modelTextColor: string | null;
  brandTextColor: string | null;
  featTextColor: string | null;
  priceBgColor: string | null;
  storageBgColor: string | null;
  footerBgColor: string | null;
  footerTextColor: string | null;

  // Extra
  fontStyle: FontStyle;
  watermark: string;
  showRibbon: boolean;
  ribbonText: string;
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
  neon_glow: { name: 'Neon Glow', desc: 'Vibrant neon outlines & glow effects' },
  minimal_split: { name: 'Minimal Split', desc: 'Half-color split with centered phone' },
  neon_card: { name: 'Neon Card', desc: 'Dark card with glowing bordered frame' },
  triband: { name: 'Tri-Band', desc: 'Three color bands with bold typography' },
  diagonal_cut: { name: 'Diagonal Cut', desc: 'Angled split with dynamic feel' },
  spotlight: { name: 'Spotlight', desc: 'Large phone hero with text bar' },
  glass_card: { name: 'Glass Card', desc: 'Frosted glass card over gradient' },
  mega_hero: { name: 'Mega Hero', desc: 'Huge phone, minimal overlay text' },
};

export const BADGE_STYLES: Record<BadgeStyle, { name: string }> = {
  combined: { name: 'Combined Pill' },
  separate: { name: 'Two Buttons' },
  wide_banner: { name: 'Wide Banner' },
  stacked: { name: 'Stacked' },
  tag_ribbon: { name: 'Tag Ribbon' },
  circle_price: { name: 'Circle Price' },
  gradient_bar: { name: 'Gradient Bar' },
};

export const BG_MODES: Record<BgMode, { name: string; desc: string }> = {
  design: { name: '🎨 Designs Only', desc: 'Theme gradient + SVG patterns' },
  photo: { name: '🖼️ Photo Only', desc: 'Background image with dimming' },
  both: { name: '✨ Both', desc: 'Photo + pattern overlay' },
};

export const BG_PATTERNS: Record<BgPattern, { name: string }> = {
  swoosh: { name: 'Swoosh' },
  waves: { name: 'Waves' },
  grid: { name: 'Grid' },
  dots: { name: 'Dots' },
  diagonal: { name: 'Diagonal' },
  clean: { name: 'Clean' },
  circles: { name: 'Circles' },
  hexagon: { name: 'Hexagon' },
  cross: { name: 'Cross' },
  radial: { name: 'Radial' },
};

export const FONT_STYLES: Record<FontStyle, { name: string; family: string }> = {
  outfit: { name: 'Outfit (Modern)', family: "'Outfit','Inter',sans-serif" },
  inter: { name: 'Inter (Clean)', family: "'Inter',sans-serif" },
  oswald: { name: 'Oswald (Bold)', family: "'Oswald','Outfit',sans-serif" },
  playfair: { name: 'Playfair (Elegant)', family: "'Playfair Display','Georgia',serif" },
};
