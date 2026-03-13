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

export type TemplateKey = 'classic' | 'bold_center' | 'side_split' | 'luxury' | 'neon_glow' | 'minimal_split' | 'neon_card' | 'triband' | 'diagonal_cut' | 'spotlight' | 'glass_card' | 'mega_hero' | 'pro_tailwind_hero';
export type BadgeStyle = 'none' | 'combined' | 'separate' | 'wide_banner' | 'stacked' | 'tag_ribbon' | 'circle_price' | 'gradient_bar';
export type BgPattern = 'swoosh' | 'grid' | 'dots' | 'diagonal' | 'waves' | 'clean' | 'circles' | 'hexagon' | 'cross' | 'radial';
export type BgMode = 'design' | 'photo' | 'both';
export type FontStyle = 'outfit' | 'inter' | 'oswald' | 'playfair' | 'montserrat' | 'poppins' | 'bebas' | 'raleway';
export type BadgePosition = 'bottom-center' | 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right';
export type ExportFormat = 'png' | 'jpeg' | 'webp';
export type ExportScale = 1 | 2 | 3;
export type TextEffect = 'none' | 'outline' | 'gradient' | 'shadow' | 'glow';
export type GradientDirection = 0 | 45 | 90 | 135 | 180 | 225 | 270 | 315;

export interface PosterConfig {
  // Shop Info
  shopName: string;
  phone: string;
  instagram: string;
  address: string;
  logoImage: string | null;
  logoScale: number;

  // Product Info
  brand: string;
  modelName: string;
  storage: string;
  price: string;
  oldPrice: string;
  emiText: string;
  features: string[];
  phoneImage: string | null;

  // Design
  theme: ThemeKey;
  template: TemplateKey;
  badgeStyle: BadgeStyle;
  badgePosition: BadgePosition;
  bgPattern: BgPattern;
  accentColor: string | null;
  dimension: DimensionKey;

  // Background photo
  bgPhoto: string | null;
  bgPhotoOpacity: number;
  showBgPattern: boolean;
  bgMode: BgMode;
  gradientDirection: GradientDirection;

  // Per-element color overrides
  modelTextColor: string | null;
  brandTextColor: string | null;
  featTextColor: string | null;
  priceBgColor: string | null;
  storageBgColor: string | null;
  footerBgColor: string | null;
  footerTextColor: string | null;

  // Phone controls
  phoneScale: number;
  phoneOffsetX: number;
  phoneOffsetY: number;
  phoneRotation: number;

  // Typography
  fontStyle: FontStyle;
  modelFontSize: number;
  featFontSize: number;
  priceFontSize: number;
  textEffect: TextEffect;

  // Watermark
  watermark: string;
  watermarkOpacity: number;
  watermarkSize: number;

  // Ribbon
  showRibbon: boolean;
  ribbonText: string;
  ribbonOffsetX: number;
  ribbonOffsetY: number;

  // Export
  exportFormat: ExportFormat;
  exportScale: ExportScale;
  jpegQuality: number;

  // Footer
  transparentFooter: boolean;

  // QR Code
  qrCodeUrl: string;
  showQrCode: boolean;
}

export type DimensionKey = '1080x1080' | '1080x1350' | '1080x1920' | '1200x628' | '1280x720';

export const DIMENSIONS: Record<DimensionKey, { w: number; h: number; label: string }> = {
  '1080x1080': { w: 1080, h: 1080, label: 'Square 1:1' },
  '1080x1350': { w: 1080, h: 1350, label: 'Portrait 4:5' },
  '1080x1920': { w: 1080, h: 1920, label: 'Story 9:16' },
  '1200x628': { w: 1200, h: 628, label: 'Facebook Ad' },
  '1280x720': { w: 1280, h: 720, label: 'YouTube Thumb' },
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
  pro_tailwind_hero: { name: 'Pro Modern', desc: 'Sleek, highly professional layout' },
};

export const BADGE_STYLES: Record<BadgeStyle, { name: string }> = {
  none: { name: 'No Badge' },
  combined: { name: 'Combined Pill' },
  separate: { name: 'Two Buttons' },
  wide_banner: { name: 'Wide Banner' },
  stacked: { name: 'Stacked' },
  tag_ribbon: { name: 'Tag Ribbon' },
  circle_price: { name: 'Circle Price' },
  gradient_bar: { name: 'Gradient Bar' },
};

export const BADGE_POSITIONS: Record<BadgePosition, { name: string }> = {
  'bottom-center': { name: 'Bottom Center' },
  'bottom-left': { name: 'Bottom Left' },
  'bottom-right': { name: 'Bottom Right' },
  'top-left': { name: 'Top Left' },
  'top-right': { name: 'Top Right' },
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
  outfit: { name: 'Outfit', family: "'Outfit','Inter',sans-serif" },
  inter: { name: 'Inter', family: "'Inter',sans-serif" },
  oswald: { name: 'Oswald', family: "'Oswald','Outfit',sans-serif" },
  playfair: { name: 'Playfair', family: "'Playfair Display','Georgia',serif" },
  montserrat: { name: 'Montserrat', family: "'Montserrat','Inter',sans-serif" },
  poppins: { name: 'Poppins', family: "'Poppins','Inter',sans-serif" },
  bebas: { name: 'Bebas Neue', family: "'Bebas Neue','Oswald',sans-serif" },
  raleway: { name: 'Raleway', family: "'Raleway','Inter',sans-serif" },
};

export const TEXT_EFFECTS: Record<TextEffect, { name: string }> = {
  none: { name: 'None' },
  outline: { name: 'Outline' },
  gradient: { name: 'Gradient' },
  shadow: { name: 'Deep Shadow' },
  glow: { name: 'Glow' },
};

export const EXPORT_FORMATS: Record<ExportFormat, { name: string; mime: string; ext: string }> = {
  png: { name: 'PNG', mime: 'image/png', ext: 'png' },
  jpeg: { name: 'JPEG', mime: 'image/jpeg', ext: 'jpg' },
  webp: { name: 'WebP', mime: 'image/webp', ext: 'webp' },
};

export const GRADIENT_DIRECTIONS: { value: GradientDirection; label: string }[] = [
  { value: 0, label: '↑' },
  { value: 45, label: '↗' },
  { value: 90, label: '→' },
  { value: 135, label: '↘' },
  { value: 180, label: '↓' },
  { value: 225, label: '↙' },
  { value: 270, label: '←' },
  { value: 315, label: '↖' },
];

export interface DesignPreset {
  name: string;
  config: Partial<PosterConfig>;
}

export const BUILT_IN_PRESETS: DesignPreset[] = [
  {
    name: '📱 Samsung Style',
    config: {
      theme: 'dark_premium', template: 'bold_center', badgeStyle: 'gradient_bar',
      fontStyle: 'montserrat', bgPattern: 'clean', textEffect: 'none',
    },
  },
  {
    name: '🍎 iPhone Minimal',
    config: {
      theme: 'minimal_white', template: 'mega_hero', badgeStyle: 'stacked',
      fontStyle: 'outfit', bgPattern: 'clean', textEffect: 'none',
    },
  },
  {
    name: '💰 Budget Phone Bold',
    config: {
      theme: 'bold_sport', template: 'triband', badgeStyle: 'tag_ribbon',
      fontStyle: 'bebas', bgPattern: 'diagonal', textEffect: 'shadow',
      showRibbon: true, ribbonText: 'BEST DEAL',
    },
  },
  {
    name: '✨ Luxury Gold',
    config: {
      theme: 'midnight_gold', template: 'luxury', badgeStyle: 'combined',
      fontStyle: 'playfair', bgPattern: 'radial', textEffect: 'glow',
    },
  },
  {
    name: '🎮 Gaming Neon',
    config: {
      theme: 'cyber_teal', template: 'neon_card', badgeStyle: 'wide_banner',
      fontStyle: 'oswald', bgPattern: 'hexagon', textEffect: 'glow',
    },
  },
  {
    name: '🌸 Soft Pastel',
    config: {
      theme: 'cherry_blossom', template: 'glass_card', badgeStyle: 'circle_price',
      fontStyle: 'raleway', bgPattern: 'dots', textEffect: 'none',
    },
  },
  {
    name: '🎉 Festive Sale',
    config: {
      theme: 'festival', template: 'diagonal_cut', badgeStyle: 'tag_ribbon',
      fontStyle: 'poppins', bgPattern: 'swoosh', textEffect: 'shadow',
      showRibbon: true, ribbonText: 'FESTIVAL SALE',
    },
  },
  {
    name: '🔥 Spotlight Hero',
    config: {
      theme: 'ocean_blue', template: 'spotlight', badgeStyle: 'gradient_bar',
      fontStyle: 'bebas', bgPattern: 'waves', textEffect: 'none',
    },
  },
];
