import { ComponentConfig, ThemeMode } from '../types/catalog';
import {
  CustomizerPreset,
  ProjectSession,
  SavedSessionItem,
  SessionCustomizerState,
  SessionsStoreState,
} from '../types/session';

const STORAGE_KEY = 'kit_ui_project_sessions_v1';

export const DEFAULT_STUDIO_CONFIG: ComponentConfig = {
  radius: '999px',
  intensity: 'medium',
  speed: '3.6s',
};

export interface BuiltInPalettePreset {
  id: string;
  name: string;
  theme: ThemeMode;
  glintColor: string;
  compBg: string;
  pageBg: string;
  textPrimary: string;
  textSecondary: string;
}

export const BUILT_IN_PALETTE_PRESETS: BuiltInPalettePreset[] = [
  {
    id: 'obsidian',
    name: 'Obsidiana Padrão',
    theme: 'dark',
    glintColor: '#ffffff',
    compBg: '#141417',
    pageBg: '#09090b',
    textPrimary: '#f4f4f5',
    textSecondary: '#a1a1aa',
  },
  {
    id: 'ceramic-light',
    name: 'Cerâmica Clara',
    theme: 'light',
    glintColor: '#18181b',
    compBg: '#ffffff',
    pageBg: '#f4f4f6',
    textPrimary: '#18181b',
    textSecondary: '#52525b',
  },
  {
    id: 'emerald-tech',
    name: 'Esmeralda Tech',
    theme: 'dark',
    glintColor: '#25d366',
    compBg: '#101714',
    pageBg: '#070b09',
    textPrimary: '#f2fbf5',
    textSecondary: '#9ab5a4',
  },
  {
    id: 'amber-gold',
    name: 'Ouro Executivo',
    theme: 'dark',
    glintColor: '#eab308',
    compBg: '#171410',
    pageBg: '#0b0907',
    textPrimary: '#faf6eb',
    textSecondary: '#b8aa8c',
  },
  {
    id: 'cobalt-slate',
    name: 'Cobalto Frio',
    theme: 'dark',
    glintColor: '#38bdf8',
    compBg: '#101520',
    pageBg: '#070a10',
    textPrimary: '#f1f6fc',
    textSecondary: '#94a8c4',
  },
];

export function getDefaultCustomizerState(theme: ThemeMode = 'dark'): SessionCustomizerState {
  const isLight = theme === 'light';
  return {
    glintColor: isLight ? '#18181b' : '#ffffff',
    compBg: isLight ? '#ffffff' : '#141417',
    pageBg: isLight ? '#f4f4f6' : '#09090b',
    textPrimary: isLight ? '#18181b' : '#f4f4f5',
    textSecondary: isLight ? '#52525b' : '#a1a1aa',
    radiusPx: 14,
    radiusMode: 'pill',
    borderThickness: 1.5,
    glintIntensity: 0.85,
    glintSpeed: 3.6,
    compactMode: false,
    showBlockLabels: true,
    headlineTitle: '',
    ctaLabel: '',
    ctaHref: '',
    waPhone: '',
    waMessage: '',
    voucherCode: '',
  };
}

export function createSessionId(): string {
  return `sess_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createPresetId(): string {
  return `pre_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createDefaultSession(
  name = 'Projeto Principal',
  theme: ThemeMode = 'dark',
  studioConfig: ComponentConfig = DEFAULT_STUDIO_CONFIG
): ProjectSession {
  return {
    id: createSessionId(),
    name,
    theme,
    studioConfig: { ...DEFAULT_STUDIO_CONFIG, ...studioConfig },
    customizer: getDefaultCustomizerState(theme),
    items: [],
    updatedAt: Date.now(),
  };
}

function sanitizeHex(val: unknown, fallback: string): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : fallback;
}

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function sanitizeCustomizerState(
  raw: unknown,
  theme: ThemeMode
): SessionCustomizerState {
  const def = getDefaultCustomizerState(theme);
  if (!raw || typeof raw !== 'object') return def;
  const o = raw as Record<string, unknown>;
  return {
    glintColor: sanitizeHex(o.glintColor, def.glintColor),
    compBg: sanitizeHex(o.compBg, def.compBg),
    pageBg: sanitizeHex(o.pageBg, def.pageBg),
    textPrimary: sanitizeHex(o.textPrimary, def.textPrimary),
    textSecondary: sanitizeHex(o.textSecondary, def.textSecondary),
    radiusPx: clampNum(o.radiusPx, 0, 32, def.radiusPx),
    radiusMode: o.radiusMode === 'custom' ? 'custom' : 'pill',
    borderThickness: clampNum(o.borderThickness, 1, 3, def.borderThickness),
    glintIntensity: clampNum(o.glintIntensity, 0.25, 1, def.glintIntensity),
    glintSpeed: clampNum(o.glintSpeed, 1.4, 8, def.glintSpeed),
    compactMode: Boolean(o.compactMode),
    showBlockLabels: o.showBlockLabels === undefined ? def.showBlockLabels : Boolean(o.showBlockLabels),
    headlineTitle: typeof o.headlineTitle === 'string' ? o.headlineTitle : '',
    ctaLabel: typeof o.ctaLabel === 'string' ? o.ctaLabel : '',
    ctaHref: typeof o.ctaHref === 'string' ? o.ctaHref : '',
    waPhone: typeof o.waPhone === 'string' ? o.waPhone : '',
    waMessage: typeof o.waMessage === 'string' ? o.waMessage : '',
    voucherCode: typeof o.voucherCode === 'string' ? o.voucherCode : '',
  };
}

function sanitizeStudioConfig(raw: unknown): ComponentConfig {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_STUDIO_CONFIG };
  const obj = raw as Record<string, unknown>;
  const intensity =
    obj.intensity === 'subtle' || obj.intensity === 'medium' || obj.intensity === 'strong'
      ? obj.intensity
      : DEFAULT_STUDIO_CONFIG.intensity;
  return {
    radius: typeof obj.radius === 'string' && obj.radius ? obj.radius : DEFAULT_STUDIO_CONFIG.radius,
    intensity,
    speed: typeof obj.speed === 'string' && obj.speed ? obj.speed : DEFAULT_STUDIO_CONFIG.speed,
  };
}

function sanitizeSavedItems(raw: unknown): SavedSessionItem[] {
  if (!Array.isArray(raw)) return [];
  const valid: SavedSessionItem[] = [];
  const seen = new Set<string>();
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Record<string, unknown>;
    if (typeof item.id !== 'string' || typeof item.templateKey !== 'string') continue;
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    const cfg =
      item.config && typeof item.config === 'object' ? (item.config as ComponentConfig) : {};
    valid.push({
      id: item.id,
      templateKey: item.templateKey,
      config: cfg,
      addedAt: typeof item.addedAt === 'number' ? item.addedAt : Date.now(),
      enabled: item.enabled === false ? false : true,
    });
  }
  return valid;
}

function sanitizePresets(raw: unknown): CustomizerPreset[] {
  if (!Array.isArray(raw)) return [];
  const list: CustomizerPreset[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    if (typeof obj.id !== 'string' || typeof obj.name !== 'string') continue;
    const theme: ThemeMode = obj.theme === 'light' ? 'light' : 'dark';
    list.push({
      id: obj.id,
      name: obj.name.trim() || 'Preset Salvo',
      theme,
      state: sanitizeCustomizerState(obj.state, theme),
      createdAt: typeof obj.createdAt === 'number' ? obj.createdAt : Date.now(),
    });
  }
  return list;
}

export function loadSessionsState(): SessionsStoreState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const def = createDefaultSession();
      return { activeSessionId: def.id, sessions: [def], customPresets: [] };
    }
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const rawSessions = Array.isArray(parsed.sessions) ? parsed.sessions : [];
    const sessions: ProjectSession[] = [];
    for (const s of rawSessions) {
      if (!s || typeof s !== 'object') continue;
      const obj = s as Record<string, unknown>;
      if (typeof obj.id !== 'string' || typeof obj.name !== 'string') continue;
      const theme: ThemeMode = obj.theme === 'light' ? 'light' : 'dark';
      sessions.push({
        id: obj.id,
        name: obj.name.trim() || 'Sessão sem nome',
        theme,
        studioConfig: sanitizeStudioConfig(obj.studioConfig),
        customizer: sanitizeCustomizerState(obj.customizer, theme),
        items: sanitizeSavedItems(obj.items),
        updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : Date.now(),
      });
    }
    if (sessions.length === 0) {
      const def = createDefaultSession();
      return { activeSessionId: def.id, sessions: [def], customPresets: [] };
    }
    const activeId =
      typeof parsed.activeSessionId === 'string' &&
      sessions.some((s) => s.id === parsed.activeSessionId)
        ? parsed.activeSessionId
        : sessions[0].id;
    return {
      activeSessionId: activeId,
      sessions,
      customPresets: sanitizePresets(parsed.customPresets),
    };
  } catch {
    const def = createDefaultSession();
    return { activeSessionId: def.id, sessions: [def], customPresets: [] };
  }
}

export function saveSessionsState(state: SessionsStoreState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
