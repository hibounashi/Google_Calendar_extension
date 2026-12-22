// Chrona Dynamic Theme & Layout Style Manager (v1.4.1, Trusted-Types safe)
window.ChronaTints = [
  { id: 'default', name: 'Clean White', bg: '#FFFFFF', surface: '#FFFFFF', header: '#FFFFFF', sidebar: '#F8FAFC', dark: false },
  { id: 'soft-sky', name: 'Soft Sky', bg: '#E6EFFC', surface: '#F4F8FE', header: '#E9F1FD', sidebar: '#ECF3FD', dark: false },
  { id: 'sage-mist', name: 'Sage Mist', bg: '#E4EFE6', surface: '#F2F8F3', header: '#E6F0E8', sidebar: '#EAF2EB', dark: false },
  { id: 'warm-paper', name: 'Warm Paper', bg: '#F2EBDD', surface: '#FAF6ED', header: '#F0E8D8', sidebar: '#F1EADF', dark: false },
  { id: 'dusk-lilac', name: 'Dusk Lilac', bg: '#ECE7F9', surface: '#F7F4FC', header: '#EEE9F9', sidebar: '#EFEBF9', dark: false },
  { id: 'blush-sand', name: 'Blush Sand', bg: '#F6E8E8', surface: '#FBF5F5', header: '#F5E7E7', sidebar: '#F6EBEB', dark: false },
];

window.ChronaGradients = [
  { id: 'soft-aurora', name: 'Soft Aurora', stops: ['#DCEAF9', '#EDE7F8', '#DEF2EE'], dark: false },
  { id: 'morning-linen', name: 'Morning Linen', stops: ['#F4EDE0', '#EFE3D5', '#E7EBE2'], dark: false },
  { id: 'coastal-dawn', name: 'Coastal Dawn', stops: ['#CFE8EC', '#E3EFF5', '#F1ECF7'], dark: false },
  { id: 'rose-cloud', name: 'Rose Cloud', stops: ['#F7DFEA', '#F6EAE5', '#E8E3F5'], dark: false },
  { id: 'twilight-slate', name: 'Twilight', stops: ['#0F172A', '#1E293B', '#1B2D47'], dark: true },
  { id: 'deep-ocean', name: 'Deep Ocean', stops: ['#0B1728', '#0F2A43', '#153A52'], dark: true },
];

window.ChronaPresets = [
  {
    id: 'coastal-glass',
    name: 'Coastal Glass',
    dot: '#0F766E',
    ring: '#2DD4BF',
    patch: { appearanceMode: 'light', accentColor: '#0F766E', canvasTab: 'gradients', gradientId: 'coastal-dawn', photoDataUrl: '', cardCornerPreset: 'soft', cornerRadius: 8, frostedGlass: true, accentBar: true, crispRim: true, softShadow: false, outlined: false, cardOpacity: 0.92 },
  },
  {
    id: 'midnight-glass',
    name: 'Midnight Glass',
    dot: '#1E293B',
    ring: '#60A5FA',
    patch: { appearanceMode: 'dark', accentColor: '#60A5FA', canvasTab: 'gradients', gradientId: 'twilight-slate', photoDataUrl: '', cardCornerPreset: 'soft', cornerRadius: 10, frostedGlass: true, accentBar: true, crispRim: true, softShadow: true, outlined: false, cardOpacity: 0.9 },
  },
  {
    id: 'warm-paper',
    name: 'Warm Paper',
    dot: '#8C6239',
    ring: '#F59E0B',
    patch: { appearanceMode: 'light', accentColor: '#8C6239', canvasTab: 'tints', tintId: 'warm-paper', photoDataUrl: '', cardCornerPreset: 'sharp', cornerRadius: 4, frostedGlass: false, accentBar: true, crispRim: true, softShadow: false, outlined: false, cardOpacity: 0.96 },
  },
  {
    id: 'deep-ocean',
    name: 'Deep Ocean',
    dot: '#0284C7',
    ring: '#38BDF8',
    patch: { appearanceMode: 'dark', accentColor: '#38BDF8', canvasTab: 'gradients', gradientId: 'deep-ocean', photoDataUrl: '', cardCornerPreset: 'soft', cornerRadius: 9, frostedGlass: true, accentBar: true, crispRim: true, softShadow: true, outlined: false, cardOpacity: 0.9 },
  },
  {
    id: 'sage-mist',
    name: 'Sage Workspace',
    dot: '#3F6E51',
    ring: '#6EE7B7',
    patch: { appearanceMode: 'light', accentColor: '#3F6E51', canvasTab: 'tints', tintId: 'sage-mist', photoDataUrl: '', cardCornerPreset: 'soft', cornerRadius: 8, frostedGlass: true, accentBar: true, crispRim: true, softShadow: false, outlined: false, cardOpacity: 0.94 },
  },
  {
    id: 'lavender',
    name: 'Lavender',
    dot: '#6D4AFF',
    ring: '#A78BFA',
    patch: { appearanceMode: 'light', accentColor: '#6D4AFF', canvasTab: 'tints', tintId: 'dusk-lilac', photoDataUrl: '', cardCornerPreset: 'soft', cornerRadius: 10, frostedGlass: true, accentBar: false, crispRim: true, softShadow: true, outlined: false, cardOpacity: 0.94 },
  },
  {
    id: 'rose',
    name: 'Rose',
    dot: '#B84A69',
    ring: '#F472B6',
    patch: { appearanceMode: 'light', accentColor: '#B84A69', canvasTab: 'tints', tintId: 'blush-sand', photoDataUrl: '', cardCornerPreset: 'pill', cornerRadius: 14, frostedGlass: false, accentBar: false, crispRim: true, softShadow: true, outlined: false, cardOpacity: 0.95 },
  },
];

window.ChronaFonts = {
  default: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  sans: '"DM Sans", "Segoe UI", -apple-system, sans-serif',
  rounded: '"Plus Jakarta Sans", ui-rounded, -apple-system, sans-serif',
  editorial: 'Georgia, "Times New Roman", serif',
  mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
};

function chronaHexToRgb(hex) {
  const c = String(hex || '#FFFFFF').replace('#', '').trim();
  const f = c.length === 3 ? c.split('').map((x) => x + x).join('') : c.padEnd(6, '0').slice(0, 6);
  const n = parseInt(f, 16);
  return Number.isNaN(n) ? { r: 255, g: 255, b: 255 } : { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function chronaRgba(hex, alpha) {
  const { r, g, b } = chronaHexToRgb(hex);
  return 'rgba(' + r + ',' + g + ',' + b + ',' + Math.max(0, Math.min(1, alpha)).toFixed(3) + ')';
}

function chronaMixHex(a, b, t) {
  const c1 = chronaHexToRgb(a);
  const c2 = chronaHexToRgb(b);
  const k = Math.max(0, Math.min(1, t));
  const r = Math.round(c1.r + (c2.r - c1.r) * k);
  const g = Math.round(c1.g + (c2.g - c1.g) * k);
  const bl = Math.round(c1.b + (c2.b - c1.b) * k);
  return '#' + [r, g, bl].map((x) => x.toString(16).padStart(2, '0')).join('');
}

function chronaIsSafePhotoUrl(url) {
  return typeof url === 'string' && /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(url.trim());
}

window.ChronaStyleManager = {
  isDark(cfg) {
    const sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    return cfg.appearanceMode === 'dark' || (cfg.appearanceMode === 'system' && sysDark);
  },

  apply(cfg) {
    if (!document.body) return;
    const isEnabled = cfg.enabled !== false;
    document.body.classList.toggle('chrona-enabled', isEnabled);
    document.body.classList.toggle('chrona-clean-view', isEnabled && Boolean(cfg.cleanView));

    let bgLayer = document.getElementById('chrona-bg-layer');
    if (!bgLayer) {
      bgLayer = document.createElement('div');
      bgLayer.id = 'chrona-bg-layer';
      Object.assign(bgLayer.style, {
        position: 'fixed',
        inset: '0',
        zIndex: '0',
        pointerEvents: 'none',
        backgroundPosition: 'center',
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat',
      });
      document.body.insertBefore(bgLayer, document.body.firstChild);
    }

    let dynStyle = document.getElementById('chrona-dynamic-rules');
    if (!dynStyle) {
      dynStyle = document.createElement('style');
      dynStyle.id = 'chrona-dynamic-rules';
      document.head.appendChild(dynStyle);
    }

    if (!isEnabled) {
      bgLayer.style.display = 'none';
      dynStyle.textContent = '';
      return;
    }

    bgLayer.style.display = 'block';
    const rich = Math.max(0.15, Math.min(1, (cfg.tintRichness ?? 100) / 100));
    const isDark = this.isDark(cfg);
    const tint = window.ChronaTints.find((t) => t.id === cfg.tintId) || window.ChronaTints[0];
    const grad = window.ChronaGradients.find((g) => g.id === cfg.gradientId) || window.ChronaGradients[0];

    let surfaceColor = isDark ? '#0F172A' : '#FFFFFF';
    let headerColor = isDark ? 'rgba(15,23,42,0.72)' : 'rgba(255,255,255,0.78)';
    let sidebarColor = isDark ? 'rgba(15,23,42,0.66)' : 'rgba(248,250,252,0.74)';
    let gridAlpha = typeof cfg.customGridOpacity === 'number' ? cfg.customGridOpacity : 0.72;
    let bodyBg = 'transparent';

    if (cfg.canvasTab === 'photos' && chronaIsSafePhotoUrl(cfg.photoDataUrl)) {
      bgLayer.style.backgroundImage = 'url("' + cfg.photoDataUrl.trim() + '")';
      bgLayer.style.backgroundColor = isDark ? '#0B1120' : '#FFFFFF';
      bgLayer.style.filter = 'brightness(' + (cfg.photoBrightness ?? 100) + '%) blur(' + (cfg.photoBlur ?? 0) + 'px)';
      bgLayer.style.transform = (cfg.photoBlur ?? 0) > 0 ? 'scale(1.04)' : 'none';
      bodyBg = chronaRgba(isDark ? '#0B1120' : '#FFFFFF', cfg.photoOverlayOpacity ?? 0.25);
      surfaceColor = isDark ? '#0F172A' : '#FFFFFF';
      gridAlpha = 0.56;
    } else if (cfg.canvasTab === 'gradients') {
      bgLayer.style.filter = 'none';
      bgLayer.style.transform = 'none';
      bgLayer.style.backgroundImage =
        'linear-gradient(' + (cfg.gradientAngle ?? 135) + 'deg, ' + grad.stops.join(', ') + ')';
      bgLayer.style.backgroundColor = grad.stops[0];
      surfaceColor = isDark ? '#0F172A' : '#FFFFFF';
      headerColor = chronaRgba(isDark ? '#0F172A' : '#FFFFFF', 0.64);
      sidebarColor = chronaRgba(isDark ? '#0F172A' : '#FFFFFF', 0.56);
      gridAlpha = isDark ? 0.6 : 0.58;
    } else if (cfg.canvasTab === 'custom') {
      bgLayer.style.filter = 'none';
      bgLayer.style.transform = 'none';
      bgLayer.style.backgroundImage = 'none';
      const customBg = chronaMixHex(isDark ? '#0F172A' : '#FFFFFF', cfg.customBgColor || '#EEF4FA', rich);
      bgLayer.style.backgroundColor = customBg;
      surfaceColor = customBg;
      headerColor = chronaRgba(customBg, 0.86);
      sidebarColor = chronaRgba(customBg, 0.8);
      gridAlpha = typeof cfg.customGridOpacity === 'number' ? cfg.customGridOpacity : 0.85;
    } else {
      bgLayer.style.filter = 'none';
      bgLayer.style.transform = 'none';
      bgLayer.style.backgroundImage = 'none';
      const baseBg = chronaMixHex(isDark ? '#0F172A' : '#FFFFFF', tint.bg, rich);
      const baseSurf = chronaMixHex(isDark ? '#111827' : '#FFFFFF', tint.surface, rich);
      bgLayer.style.backgroundColor = baseBg;
      surfaceColor = baseSurf;
      headerColor = chronaRgba(chronaMixHex(isDark ? '#0F172A' : '#FFFFFF', tint.header, rich), 0.86);
      sidebarColor = chronaRgba(chronaMixHex(isDark ? '#0F172A' : '#FFFFFF', tint.sidebar, rich), 0.84);
      gridAlpha = tint.id === 'default' && !isDark ? 1 : 0.78;
    }

    const fontStack = window.ChronaFonts[cfg.fontFamily] || window.ChronaFonts.default;
    const accent = cfg.accentColor || '#0F766E';
    const radius = typeof cfg.cornerRadius === 'number' ? cfg.cornerRadius : 8;
    const cardOpacity = typeof cfg.cardOpacity === 'number' ? cfg.cardOpacity : 0.92;
    const lineColor = cfg.currentTimeColor || '#DC2626';
    const lineWidth = cfg.currentTimeThickness || 2;
    const hourHeight = typeof cfg.weekHourHeight === 'number' ? cfg.weekHourHeight : 56;
    const pastOpacity = typeof cfg.pastEventOpacity === 'number' ? cfg.pastEventOpacity : 0.56;
    const gridLineOpacity = typeof cfg.gridLineOpacity === 'number' ? cfg.gridLineOpacity : 0.6;
    const gridLineColor = chronaRgba(isDark ? '#E2E8F0' : '#0F172A', (isDark ? 0.14 : 0.1) * gridLineOpacity / 0.6);

    const cardShadows = [];
    if (cfg.crispRim) cardShadows.push('inset 0 0 0 1px rgba(255,255,255,0.34)');
    if (cfg.softShadow) cardShadows.push('0 3px 10px rgba(15,23,42,0.16)');
    if (cfg.accentBar) cardShadows.push('inset 3px 0 0 ' + accent);

    const rules = [
      ':root { --chrona-accent: ' + accent + '; --chrona-card-radius: ' + radius + 'px; --chrona-card-opacity: ' + cardOpacity + '; --chrona-hour-height: ' + hourHeight + 'px; --chrona-grid-line: ' + gridLineColor + '; }',
      'html, body.chrona-enabled { background: ' + bodyBg + ' !important; font-family: ' + fontStack + ' !important; }',
      'body.chrona-enabled [data-chrona-root="true"] { position: relative !important; z-index: 1 !important; background: transparent !important; }',
      'body.chrona-enabled [data-chrona-shell="true"] { background-color: transparent !important; }',
      'body.chrona-enabled [data-chrona-role="header"], body.chrona-enabled header[role="banner"] { position: relative; z-index: 2; background-color: ' + headerColor + ' !important; ' + (cfg.frostedGlass ? 'backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);' : '') + ' }',
      'body.chrona-enabled [data-chrona-role="sidebar"] { position: relative; z-index: 2; background-color: ' + sidebarColor + ' !important; ' + (cfg.frostedGlass ? 'backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);' : '') + ' }',
      'body.chrona-enabled [data-chrona-role="main"], body.chrona-enabled [data-chrona-role="grid"] { background-color: ' + chronaRgba(surfaceColor, gridAlpha) + ' !important; }',
      'body.chrona-enabled [data-chrona-role="grid"] [role="gridcell"], body.chrona-enabled [data-chrona-role="grid"] [role="columnheader"] { border-color: ' + gridLineColor + ' !important; }',
      'body.chrona-enabled [data-eventchip], body.chrona-enabled [data-eventid]:not(:has([data-eventchip])) { border-radius: ' + radius + 'px !important; font-size: ' + (cfg.eventTitleSize || 12) + 'px !important; overflow: hidden; opacity: ' + Math.max(0.7, cardOpacity) + '; ' + (cfg.frostedGlass ? 'backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);' : '') + (cardShadows.length ? 'box-shadow: ' + cardShadows.join(', ') + ' !important;' : '') + (cfg.outlined ? 'outline: 1.5px solid ' + accent + ' !important; outline-offset: -1px;' : '') + ' }',
      cfg.pastEventDimming ? 'body.chrona-enabled [data-eventchip][data-chrona-past="true"], body.chrona-enabled [data-eventid][data-chrona-past="true"] { opacity: ' + pastOpacity + ' !important; filter: saturate(0.8); }' : '',
      'body.chrona-enabled [data-chrona-weekend="true"] { background-color: ' + chronaRgba(isDark ? '#FFFFFF' : '#475569', cfg.weekendTintOpacity ?? 0.06) + ' !important; }',
      'body.chrona-enabled [data-chrona-now-line="true"], body.chrona-enabled [data-chrona-role="grid"] div[aria-hidden="true"][style*="border-top"] { border-top-color: ' + lineColor + ' !important; border-top-width: ' + lineWidth + 'px !important;' + (cfg.currentTimeGlow ? ' box-shadow: 0 0 8px ' + chronaRgba(lineColor, 0.55) + ';' : ' box-shadow: none;') + ' }',
      'body.chrona-enabled [data-chrona-now-dot="true"] { background-color: ' + lineColor + ' !important;' + (cfg.currentTimeGlow ? ' box-shadow: 0 0 8px ' + chronaRgba(lineColor, 0.65) + ';' : ' box-shadow: none;') + ' }',
      cfg.cleanView ? 'body.chrona-enabled [data-chrona-role="sidebar"] { display: none !important; }' : '',
      cfg.showWeekends === false ? 'body.chrona-enabled [data-chrona-weekend="true"] { display: none !important; }' : '',
      isDark
        ? 'body.chrona-enabled [data-chrona-role="header"] h1, body.chrona-enabled [data-chrona-role="header"] h2, body.chrona-enabled [data-chrona-role="header"] span, body.chrona-enabled [data-chrona-role="sidebar"] span, body.chrona-enabled [role="columnheader"] { color: #E2E8F0 !important; }'
        : '',
    ];

    dynStyle.textContent = rules.filter(Boolean).join('\n');
  },
};
