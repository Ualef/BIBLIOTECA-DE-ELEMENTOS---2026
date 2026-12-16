export type CategoryId =
  | 'all'
  | 'buttons'
  | 'navigation'
  | 'cards'
  | 'inputs'
  | 'pricing'
  | 'comparisons'
  | 'subscriptions'
  | 'banners'
  | 'headlines'
  | 'heroes'
  | 'testimonials'
  | 'popups'
  | 'faq'
  | 'bonuses'
  | 'whatsapp'
  | 'illustrations'
  | 'risk-zero'
  | 'interactivity'
  | 'quiz-funnels'
  | 'authority-logos'
  | 'lead-forms'
  | 'guarantees'
  | 'footers'
  | 'animations'
  | 'scroll'
  | 'scroll-ctas'
  | 'backgrounds';

export type ComponentCategory = Exclude<CategoryId, 'all'>;

export type TechFilter = 'all' | 'css' | 'js';

export type ThemeMode = 'dark' | 'light';

export type IntensityLevel = 'subtle' | 'medium' | 'strong';

export interface ComponentConfig {
  radius?: string;
  intensity?: IntensityLevel;
  speed?: string;
}

export interface CustomizerOption {
  label: string;
  value: string;
}

export interface ComponentItem {
  id: string;
  templateKey: string;
  category: ComponentCategory;
  title: string;
  desc: string;
  searchable: string;
  tech: 'css' | 'js';
  badge: string;
  hasPreview?: boolean;
  hasSimulate?: boolean;
  simulateLabel?: string;
  isFeaturedStudio?: boolean;
  defaultConfig?: ComponentConfig;
  radiusOptions?: CustomizerOption[];
  intensityLabel?: string;
  speedLabel?: string;
  speedOptions?: CustomizerOption[];
  variantLabel?: string;
}

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  title: string;
  subtitle: string;
}
