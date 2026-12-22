export type AppearanceMode = 'light' | 'dark' | 'system';
export type CanvasTab = 'tints' | 'gradients' | 'photos' | 'custom';
export type CardCornerPreset = 'sharp' | 'default' | 'soft' | 'pill';
export type CardSurfacePreset = 'solid' | 'accent' | 'rim' | 'glass';
export type FontKey = 'default' | 'sans' | 'rounded' | 'editorial' | 'mono';
export type PanelDock = 'left' | 'right';
export type CalendarViewMode = 'week' | 'day' | 'month';

export interface ChronaSettings {
  enabled: boolean;
  panelOpen: boolean;
  panelDock: PanelDock;
  activePresetId: string;
  appearanceMode: AppearanceMode;
  accentColor: string;
  canvasTab: CanvasTab;
  tintId: string;
  tintRichness: number;
  gradientId: string;
  gradientAngle: number;
  customBgColor: string;
  customGridOpacity: number;
  photoDataUrl: string;
  photoBrightness: number;
  photoBlur: number;
  photoOverlayOpacity: number;
  cardCornerPreset: CardCornerPreset;
  cornerRadius: number;
  cardOpacity: number;
  frostedGlass: boolean;
  accentBar: boolean;
  crispRim: boolean;
  softShadow: boolean;
  outlined: boolean;
  fontFamily: FontKey;
  eventTitleSize: number;
  weekHourHeight: number;
  mouseWheelZoom: boolean;
  showWeekends: boolean;
  weekendTintOpacity: number;
  gridLineOpacity: number;
  pastEventDimming: boolean;
  pastEventOpacity: number;
  currentTimeColor: string;
  currentTimeThickness: number;
  currentTimeGlow: boolean;
  cleanView: boolean;
}

export interface TintDef {
  id: string;
  name: string;
  bg: string;
  surface: string;
  header: string;
  sidebar: string;
  dark: boolean;
}

export interface GradientDef {
  id: string;
  name: string;
  stops: [string, string, string];
  dark: boolean;
}

export interface PresetDef {
  id: string;
  name: string;
  dot: string;
  ring: string;
  patch: Partial<ChronaSettings>;
}

export interface FontDef {
  id: FontKey;
  label: string;
  stack: string;
}

export const CHRONA_VERSION = '1.4.0';

export const DEFAULT_SETTINGS: ChronaSettings = {
  enabled: true,
  panelOpen: true,
  panelDock: 'right',
  activePresetId: 'coastal-glass',
  appearanceMode: 'light',
  accentColor: '#0F766E',
  canvasTab: 'gradients',
  tintId: 'default',
  tintRichness: 100,
  gradientId: 'coastal-dawn',
  gradientAngle: 135,
  customBgColor: '#EEF4F5',
  customGridOpacity: 0.72,
  photoDataUrl: '',
  photoBrightness: 100,
  photoBlur: 0,
  photoOverlayOpacity: 0.25,
  cardCornerPreset: 'soft',
  cornerRadius: 8,
  cardOpacity: 0.92,
  frostedGlass: true,
  accentBar: true,
  crispRim: true,
  softShadow: false,
  outlined: false,
  fontFamily: 'default',
  eventTitleSize: 12,
  weekHourHeight: 56,
  mouseWheelZoom: true,
  showWeekends: true,
  weekendTintOpacity: 0.06,
  gridLineOpacity: 0.6,
  pastEventDimming: true,
  pastEventOpacity: 0.56,
  currentTimeColor: '#DC2626',
  currentTimeThickness: 2,
  currentTimeGlow: true,
  cleanView: false,
};

export const TINTS: TintDef[] = [
  { id: 'default', name: 'Clean White', bg: '#FFFFFF', surface: '#FFFFFF', header: '#FFFFFF', sidebar: '#F8FAFC', dark: false },
  { id: 'soft-sky', name: 'Soft Sky', bg: '#E6EFFC', surface: '#F4F8FE', header: '#E9F1FD', sidebar: '#ECF3FD', dark: false },
  { id: 'sage-mist', name: 'Sage Mist', bg: '#E4EFE6', surface: '#F2F8F3', header: '#E6F0E8', sidebar: '#EAF2EB', dark: false },
  { id: 'warm-paper', name: 'Warm Paper', bg: '#F2EBDD', surface: '#FAF6ED', header: '#F0E8D8', sidebar: '#F1EADF', dark: false },
  { id: 'dusk-lilac', name: 'Dusk Lilac', bg: '#ECE7F9', surface: '#F7F4FC', header: '#EEE9F9', sidebar: '#EFEBF9', dark: false },
  { id: 'blush-sand', name: 'Blush Sand', bg: '#F6E8E8', surface: '#FBF5F5', header: '#F5E7E7', sidebar: '#F6EBEB', dark: false },
];

export const GRADIENTS: GradientDef[] = [
  { id: 'soft-aurora', name: 'Soft Aurora', stops: ['#DCEAF9', '#EDE7F8', '#DEF2EE'], dark: false },
  { id: 'morning-linen', name: 'Morning Linen', stops: ['#F4EDE0', '#EFE3D5', '#E7EBE2'], dark: false },
  { id: 'coastal-dawn', name: 'Coastal Dawn', stops: ['#CFE8EC', '#E3EFF5', '#F1ECF7'], dark: false },
  { id: 'rose-cloud', name: 'Rose Cloud', stops: ['#F7DFEA', '#F6EAE5', '#E8E3F5'], dark: false },
  { id: 'twilight-slate', name: 'Twilight', stops: ['#0F172A', '#1E293B', '#1B2D47'], dark: true },
  { id: 'deep-ocean', name: 'Deep Ocean', stops: ['#0B1728', '#0F2A43', '#153A52'], dark: true },
];

export const PRESETS: PresetDef[] = [
  {
    id: 'coastal-glass',
    name: 'Coastal Glass',
    dot: '#0F766E',
    ring: '#2DD4BF',
    patch: {
      appearanceMode: 'light',
      accentColor: '#0F766E',
      canvasTab: 'gradients',
      gradientId: 'coastal-dawn',
      photoDataUrl: '',
      cardCornerPreset: 'soft',
      cornerRadius: 8,
      frostedGlass: true,
      accentBar: true,
      crispRim: true,
      softShadow: false,
      outlined: false,
      cardOpacity: 0.92,
    },
  },
  {
    id: 'midnight-glass',
    name: 'Midnight Glass',
    dot: '#1E293B',
    ring: '#60A5FA',
    patch: {
      appearanceMode: 'dark',
      accentColor: '#60A5FA',
      canvasTab: 'gradients',
      gradientId: 'twilight-slate',
      photoDataUrl: '',
      cardCornerPreset: 'soft',
      cornerRadius: 10,
      frostedGlass: true,
      accentBar: true,
      crispRim: true,
      softShadow: true,
      outlined: false,
      cardOpacity: 0.9,
    },
  },
  {
    id: 'warm-paper',
    name: 'Warm Paper',
    dot: '#8C6239',
    ring: '#F59E0B',
    patch: {
      appearanceMode: 'light',
      accentColor: '#8C6239',
      canvasTab: 'tints',
      tintId: 'warm-paper',
      photoDataUrl: '',
      cardCornerPreset: 'sharp',
      cornerRadius: 4,
      frostedGlass: false,
      accentBar: true,
      crispRim: true,
      softShadow: false,
      outlined: false,
      cardOpacity: 0.96,
    },
  },
  {
    id: 'deep-ocean',
    name: 'Deep Ocean',
    dot: '#0284C7',
    ring: '#38BDF8',
    patch: {
      appearanceMode: 'dark',
      accentColor: '#38BDF8',
      canvasTab: 'gradients',
      gradientId: 'deep-ocean',
      photoDataUrl: '',
      cardCornerPreset: 'soft',
      cornerRadius: 9,
      frostedGlass: true,
      accentBar: true,
      crispRim: true,
      softShadow: true,
      outlined: false,
      cardOpacity: 0.9,
    },
  },
  {
    id: 'sage-mist',
    name: 'Sage Workspace',
    dot: '#3F6E51',
    ring: '#6EE7B7',
    patch: {
      appearanceMode: 'light',
      accentColor: '#3F6E51',
      canvasTab: 'tints',
      tintId: 'sage-mist',
      photoDataUrl: '',
      cardCornerPreset: 'soft',
      cornerRadius: 8,
      frostedGlass: true,
      accentBar: true,
      crispRim: true,
      softShadow: false,
      outlined: false,
      cardOpacity: 0.94,
    },
  },
  {
    id: 'lavender',
    name: 'Lavender',
    dot: '#6D4AFF',
    ring: '#A78BFA',
    patch: {
      appearanceMode: 'light',
      accentColor: '#6D4AFF',
      canvasTab: 'tints',
      tintId: 'dusk-lilac',
      photoDataUrl: '',
      cardCornerPreset: 'soft',
      cornerRadius: 10,
      frostedGlass: true,
      accentBar: false,
      crispRim: true,
      softShadow: true,
      outlined: false,
      cardOpacity: 0.94,
    },
  },
  {
    id: 'rose',
    name: 'Rose',
    dot: '#B84A69',
    ring: '#F472B6',
    patch: {
      appearanceMode: 'light',
      accentColor: '#B84A69',
      canvasTab: 'tints',
      tintId: 'blush-sand',
      photoDataUrl: '',
      cardCornerPreset: 'pill',
      cornerRadius: 14,
      frostedGlass: false,
      accentBar: false,
      crispRim: true,
      softShadow: true,
      outlined: false,
      cardOpacity: 0.95,
    },
  },
];

export const FONTS: FontDef[] = [
  { id: 'default', label: 'Default', stack: '"Plus Jakarta Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' },
  { id: 'sans', label: 'Sans', stack: '"DM Sans", "Segoe UI", -apple-system, sans-serif' },
  { id: 'rounded', label: 'Rounded', stack: '"Plus Jakarta Sans", ui-rounded, -apple-system, sans-serif' },
  { id: 'editorial', label: 'Editorial', stack: 'Georgia, "Times New Roman", serif' },
  { id: 'mono', label: 'Mono', stack: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace' },
];

export const ACCENT_SWATCHES: string[] = [
  '#0F766E',
  '#2563EB',
  '#6D4AFF',
  '#8C6239',
  '#3F6E51',
  '#B84A69',
  '#D97706',
  '#18181B',
];

export const CORNER_PRESETS: Array<{ id: CardCornerPreset; label: string; radius: number }> = [
  { id: 'sharp', label: 'Sharp', radius: 2 },
  { id: 'default', label: 'Default', radius: 5 },
  { id: 'soft', label: 'Soft', radius: 8 },
  { id: 'pill', label: 'Pill', radius: 16 },
];

export const SHAREABLE_KEYS: Array<keyof ChronaSettings> = [
  'activePresetId',
  'appearanceMode',
  'accentColor',
  'canvasTab',
  'tintId',
  'tintRichness',
  'gradientId',
  'gradientAngle',
  'customBgColor',
  'customGridOpacity',
  'cardCornerPreset',
  'cornerRadius',
  'cardOpacity',
  'frostedGlass',
  'accentBar',
  'crispRim',
  'softShadow',
  'outlined',
  'fontFamily',
  'eventTitleSize',
  'weekHourHeight',
  'showWeekends',
  'weekendTintOpacity',
  'gridLineOpacity',
  'pastEventDimming',
  'pastEventOpacity',
  'currentTimeColor',
  'currentTimeThickness',
  'currentTimeGlow',
  'cleanView',
];

export function isValidHex(hex: string): boolean {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(String(hex || '').trim());
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const cleaned = String(hex || '#FFFFFF').replace('#', '').trim();
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : cleaned.padEnd(6, '0').slice(0, 6);
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 255, g: 255, b: 255 };
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

export function rgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  const clamped = Math.max(0, Math.min(1, alpha));
  return `rgba(${r}, ${g}, ${b}, ${clamped.toFixed(3)})`;
}

export function mixHex(a: string, b: string, t: number): string {
  const c1 = hexToRgb(a);
  const c2 = hexToRgb(b);
  const k = Math.max(0, Math.min(1, t));
  const r = Math.round(c1.r + (c2.r - c1.r) * k);
  const g = Math.round(c1.g + (c2.g - c1.g) * k);
  const bl = Math.round(c1.b + (c2.b - c1.b) * k);
  return `#${[r, g, bl].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function isColorDark(hex: string): boolean {
  const { r, g, b } = hexToRgb(hex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.52;
}

export function getCornerPresetFromRadius(radius: number): CardCornerPreset {
  if (radius <= 3) return 'sharp';
  if (radius <= 5) return 'default';
  if (radius >= 13) return 'pill';
  return 'soft';
}

export function getActiveSurfacePreset(settings: ChronaSettings): CardSurfacePreset {
  if (settings.frostedGlass) return 'glass';
  if (settings.accentBar) return 'accent';
  if (settings.crispRim) return 'rim';
  return 'solid';
}

export function getFontStack(key: string | undefined): string {
  if (key === 'system') return FONTS[0].stack;
  if (key === 'clean') return FONTS[1].stack;
  if (key === 'georgia') return FONTS[3].stack;
  return FONTS.find((f) => f.id === key)?.stack ?? FONTS[0].stack;
}

export function normalizeFontKey(key: string | undefined): FontKey {
  if (key === 'system') return 'default';
  if (key === 'clean') return 'sans';
  if (key === 'georgia') return 'editorial';
  if (FONTS.some((f) => f.id === key)) return key as FontKey;
  return 'default';
}

export function clamp(val: number, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || Number.isNaN(val) || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

export function isSafePhotoDataUrl(url: string): boolean {
  if (!url) return false;
  return /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(url.trim());
}

export function sanitizeSettings(raw: Partial<ChronaSettings> | null | undefined): ChronaSettings {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SETTINGS };
  const merged = { ...DEFAULT_SETTINGS, ...raw };
  const validModes: AppearanceMode[] = ['light', 'dark', 'system'];
  const validTabs: CanvasTab[] = ['tints', 'gradients', 'photos', 'custom'];
  const validDocks: PanelDock[] = ['left', 'right'];

  const safePhoto = isSafePhotoDataUrl(merged.photoDataUrl) ? merged.photoDataUrl : '';
  const radius = clamp(merged.cornerRadius, 0, 20, DEFAULT_SETTINGS.cornerRadius);

  return {
    enabled: Boolean(merged.enabled),
    panelOpen: Boolean(merged.panelOpen),
    panelDock: validDocks.includes(merged.panelDock) ? merged.panelDock : 'right',
    activePresetId: typeof merged.activePresetId === 'string' ? merged.activePresetId : '',
    appearanceMode: validModes.includes(merged.appearanceMode) ? merged.appearanceMode : 'light',
    accentColor: isValidHex(merged.accentColor) ? merged.accentColor : DEFAULT_SETTINGS.accentColor,
    canvasTab: validTabs.includes(merged.canvasTab) ? merged.canvasTab : 'tints',
    tintId: TINTS.some((t) => t.id === merged.tintId) ? merged.tintId : 'default',
    tintRichness: clamp(merged.tintRichness, 15, 100, DEFAULT_SETTINGS.tintRichness),
    gradientId: GRADIENTS.some((g) => g.id === merged.gradientId) ? merged.gradientId : 'coastal-dawn',
    gradientAngle: clamp(merged.gradientAngle, 0, 360, DEFAULT_SETTINGS.gradientAngle),
    customBgColor: isValidHex(merged.customBgColor) ? merged.customBgColor : DEFAULT_SETTINGS.customBgColor,
    customGridOpacity: clamp(merged.customGridOpacity, 0.25, 1, DEFAULT_SETTINGS.customGridOpacity),
    photoDataUrl: safePhoto,
    photoBrightness: clamp(merged.photoBrightness, 50, 140, DEFAULT_SETTINGS.photoBrightness),
    photoBlur: clamp(merged.photoBlur, 0, 16, DEFAULT_SETTINGS.photoBlur),
    photoOverlayOpacity: clamp(merged.photoOverlayOpacity, 0, 0.85, DEFAULT_SETTINGS.photoOverlayOpacity),
    cardCornerPreset: getCornerPresetFromRadius(radius),
    cornerRadius: radius,
    cardOpacity: clamp(merged.cardOpacity, 0.45, 1, DEFAULT_SETTINGS.cardOpacity),
    frostedGlass: Boolean(merged.frostedGlass),
    accentBar: Boolean(merged.accentBar),
    crispRim: Boolean(merged.crispRim),
    softShadow: Boolean(merged.softShadow),
    outlined: Boolean(merged.outlined),
    fontFamily: normalizeFontKey(merged.fontFamily),
    eventTitleSize: clamp(merged.eventTitleSize, 10, 16, DEFAULT_SETTINGS.eventTitleSize),
    weekHourHeight: clamp(merged.weekHourHeight, 36, 120, DEFAULT_SETTINGS.weekHourHeight),
    mouseWheelZoom: Boolean(merged.mouseWheelZoom),
    showWeekends: Boolean(merged.showWeekends),
    weekendTintOpacity: clamp(merged.weekendTintOpacity, 0, 0.25, DEFAULT_SETTINGS.weekendTintOpacity),
    gridLineOpacity: clamp(merged.gridLineOpacity, 0.2, 1, DEFAULT_SETTINGS.gridLineOpacity),
    pastEventDimming: Boolean(merged.pastEventDimming),
    pastEventOpacity: clamp(merged.pastEventOpacity, 0.25, 0.95, DEFAULT_SETTINGS.pastEventOpacity),
    currentTimeColor: isValidHex(merged.currentTimeColor) ? merged.currentTimeColor : DEFAULT_SETTINGS.currentTimeColor,
    currentTimeThickness: clamp(merged.currentTimeThickness, 1, 5, DEFAULT_SETTINGS.currentTimeThickness),
    currentTimeGlow: Boolean(merged.currentTimeGlow),
    cleanView: Boolean(merged.cleanView),
  };
}

function toBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function fromBase64Utf8(b64: string): string {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeLookCode(settings: ChronaSettings): string {
  const payloadSettings: Partial<ChronaSettings> = {};
  for (const key of SHAREABLE_KEYS) {
    (payloadSettings as Record<string, unknown>)[key] = settings[key];
  }
  const payload = {
    format: 'chrona-look',
    schemaVersion: 2,
    settings: payloadSettings,
  };
  return `CHRONA1:${toBase64Utf8(JSON.stringify(payload))}`;
}

export type DecodeResult =
  | { ok: true; settings: Partial<ChronaSettings> }
  | { ok: false; error: string };

export function decodeLookCode(raw: string): DecodeResult {
  const trimmed = String(raw || '').trim();
  if (!trimmed) {
    return { ok: false, error: 'Paste a Look Code starting with CHRONA1: first.' };
  }
  try {
    const json = trimmed.startsWith('CHRONA1:')
      ? fromBase64Utf8(trimmed.slice(8).trim())
      : trimmed;
    const parsed = JSON.parse(json) as { format?: string; settings?: Record<string, unknown> };
    if (!parsed || parsed.format !== 'chrona-look' || !parsed.settings || typeof parsed.settings !== 'object') {
      return { ok: false, error: 'That code is not a valid Chrona Look Code.' };
    }
    const cleanPatch: Partial<ChronaSettings> = {};
    const sanitizedFull = sanitizeSettings(parsed.settings as Partial<ChronaSettings>);
    for (const key of SHAREABLE_KEYS) {
      if (Object.prototype.hasOwnProperty.call(parsed.settings, key)) {
        (cleanPatch as Record<string, unknown>)[key] = sanitizedFull[key];
      }
    }
    if (Object.keys(cleanPatch).length === 0) {
      return { ok: false, error: 'That Look Code contained no styling settings.' };
    }
    return { ok: true, settings: cleanPatch };
  } catch {
    return { ok: false, error: 'Could not read that code. Make sure you copied the full CHRONA1:... string.' };
  }
}

export function resolveIsDark(mode: AppearanceMode, systemPrefersDark: boolean): boolean {
  if (mode === 'dark') return true;
  if (mode === 'system') return systemPrefersDark;
  return false;
}

export interface ComputedCalendarTheme {
  isDark: boolean;
  backgroundStyle: Record<string, string | number>;
  overlayColor: string;
  headerBg: string;
  sidebarBg: string;
  gridBg: string;
  borderColor: string;
  textPrimary: string;
  textMuted: string;
  weekendBg: string;
  fontStack: string;
  backdropBlur: string;
}

export function computeCalendarTheme(
  cfg: ChronaSettings,
  systemPrefersDark: boolean
): ComputedCalendarTheme {
  if (!cfg.enabled) {
    return {
      isDark: false,
      backgroundStyle: { backgroundColor: '#FFFFFF' },
      overlayColor: 'transparent',
      headerBg: '#FFFFFF',
      sidebarBg: '#FFFFFF',
      gridBg: '#FFFFFF',
      borderColor: '#E2E8F0',
      textPrimary: '#0F172A',
      textMuted: '#64748B',
      weekendBg: 'transparent',
      fontStack: FONTS[0].stack,
      backdropBlur: 'none',
    };
  }

  const isDark = resolveIsDark(cfg.appearanceMode, systemPrefersDark);
  const rich = clamp(cfg.tintRichness, 15, 100, 100) / 100;
  const tint = TINTS.find((t) => t.id === cfg.tintId) ?? TINTS[0];
  const grad = GRADIENTS.find((g) => g.id === cfg.gradientId) ?? GRADIENTS[0];

  let backgroundStyle: Record<string, string | number> = { backgroundColor: isDark ? '#0F172A' : '#FFFFFF' };
  let overlayColor = 'transparent';
  let surfaceColor = isDark ? '#0F172A' : '#FFFFFF';
  let headerBg = isDark ? rgba('#0F172A', 0.72) : rgba('#FFFFFF', 0.78);
  let sidebarBg = isDark ? rgba('#0F172A', 0.66) : rgba('#F8FAFC', 0.74);
  let gridAlpha = cfg.customGridOpacity;

  if (cfg.canvasTab === 'photos' && isSafePhotoDataUrl(cfg.photoDataUrl)) {
    backgroundStyle = {
      backgroundImage: `url("${cfg.photoDataUrl}")`,
      backgroundPosition: 'center',
      backgroundSize: 'cover',
      backgroundRepeat: 'no-repeat',
      backgroundColor: isDark ? '#0B1120' : '#FFFFFF',
      filter: `brightness(${cfg.photoBrightness}%) blur(${cfg.photoBlur}px)`,
      transform: cfg.photoBlur > 0 ? 'scale(1.05)' : 'none',
    };
    overlayColor = rgba(isDark ? '#0B1120' : '#FFFFFF', cfg.photoOverlayOpacity);
    surfaceColor = isDark ? '#0F172A' : '#FFFFFF';
    gridAlpha = 0.56;
  } else if (cfg.canvasTab === 'gradients') {
    backgroundStyle = {
      backgroundImage: `linear-gradient(${cfg.gradientAngle}deg, ${grad.stops.join(', ')})`,
      backgroundColor: grad.stops[0],
    };
    surfaceColor = isDark ? '#0F172A' : '#FFFFFF';
    headerBg = rgba(isDark ? '#0F172A' : '#FFFFFF', 0.64);
    sidebarBg = rgba(isDark ? '#0F172A' : '#FFFFFF', 0.56);
    gridAlpha = isDark ? 0.6 : 0.58;
  } else if (cfg.canvasTab === 'custom') {
    const customBg = mixHex(isDark ? '#0F172A' : '#FFFFFF', cfg.customBgColor, rich);
    backgroundStyle = { backgroundColor: customBg };
    surfaceColor = customBg;
    headerBg = rgba(customBg, 0.88);
    sidebarBg = rgba(customBg, 0.82);
    gridAlpha = cfg.customGridOpacity;
  } else {
    const baseBg = mixHex(isDark ? '#0F172A' : '#FFFFFF', tint.bg, rich);
    const baseSurf = mixHex(isDark ? '#111827' : '#FFFFFF', tint.surface, rich);
    backgroundStyle = { backgroundColor: baseBg };
    surfaceColor = baseSurf;
    headerBg = rgba(mixHex(isDark ? '#0F172A' : '#FFFFFF', tint.header, rich), 0.88);
    sidebarBg = rgba(mixHex(isDark ? '#0F172A' : '#FFFFFF', tint.sidebar, rich), 0.86);
    gridAlpha = tint.id === 'default' && !isDark ? 1 : 0.78;
  }

  return {
    isDark,
    backgroundStyle,
    overlayColor,
    headerBg,
    sidebarBg,
    gridBg: rgba(surfaceColor, gridAlpha),
    borderColor: rgba(isDark ? '#E2E8F0' : '#0F172A', (isDark ? 0.14 : 0.1) * cfg.gridLineOpacity / 0.6),
    textPrimary: isDark ? '#F1F5F9' : '#0F172A',
    textMuted: isDark ? '#94A3B8' : '#64748B',
    weekendBg: rgba(isDark ? '#FFFFFF' : '#475569', cfg.weekendTintOpacity),
    fontStack: getFontStack(cfg.fontFamily),
    backdropBlur: cfg.frostedGlass ? 'blur(12px)' : 'none',
  };
}

/**
 * Matches Google Calendar view-switcher button text/aria-labels cleanly.
 * Fixes the v1.3.2 bug where `\b` was accidentally emitted as a literal backspace char.
 */
export function matchViewSwitcherLabel(text: string): boolean {
  const normalized = String(text || '').trim().toLowerCase();
  if (!normalized) return false;
  return /^(week|day|month|schedule|year|4 days)\b/.test(normalized);
}
