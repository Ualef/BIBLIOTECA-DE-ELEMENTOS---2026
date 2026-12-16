import { ComponentConfig, ThemeMode } from './catalog';

export interface SavedSessionItem {
  id: string;
  templateKey: string;
  config: ComponentConfig;
  addedAt: number;
  enabled?: boolean;
}

export interface SessionCustomizerState {
  glintColor: string;
  compBg: string;
  pageBg: string;
  textPrimary: string;
  textSecondary: string;
  radiusPx: number;
  radiusMode: 'pill' | 'custom';
  borderThickness: number;
  glintIntensity: number;
  glintSpeed: number;
  compactMode: boolean;
  showBlockLabels: boolean;
  headlineTitle: string;
  ctaLabel: string;
  ctaHref: string;
  waPhone: string;
  waMessage: string;
  voucherCode: string;
}

export interface CustomizerPreset {
  id: string;
  name: string;
  theme: ThemeMode;
  state: SessionCustomizerState;
  createdAt: number;
}

export interface ProjectSession {
  id: string;
  name: string;
  theme: ThemeMode;
  studioConfig: ComponentConfig;
  customizer?: SessionCustomizerState;
  items: SavedSessionItem[];
  updatedAt: number;
}

export interface SessionsStoreState {
  activeSessionId: string;
  sessions: ProjectSession[];
  customPresets?: CustomizerPreset[];
}
