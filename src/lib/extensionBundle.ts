import { buildZip, generateChronaIconPng, type ZipEntry } from './zipBuilder';
import { CHRONA_VERSION, DEFAULT_SETTINGS } from './chronaTheme';

export interface ExtensionFixItem {
  id: string;
  title: string;
  detail: string;
}

export const EXTENSION_FIXES: ExtensionFixItem[] = [
  {
    id: 'scroll-preservation',
    title: 'Fixed Studio jumping to top on changes',
    detail: 'Changing any toggle, slider, color, or button near the bottom of Studio now keeps your exact scroll position.',
  },
  {
    id: 'layout-rules-real',
    title: 'Working Hour spacing, Past dimming & Time line',
    detail: 'Upgraded the Google Calendar adapter to scale real hour rows/events, detect past events locally, and style both the current-time bar and dot.',
  },
  {
    id: 'grid-and-wheel-zoom',
    title: 'Added Grid lines slider & Alt + wheel zoom',
    detail: 'All Layout controls are now wired end-to-end with live preview and exact 1% slider steps.',
  },
  {
    id: 'dark-studio',
    title: 'Studio matches Dark, Light & System mode',
    detail: 'Switching to Midnight Glass, Deep Ocean, or Dark mode styles both Google Calendar and the Chrona Studio panel cleanly.',
  },
  {
    id: 'regex-fix',
    title: 'Fixed toolbar alignment bug',
    detail: 'Repaired a broken word-boundary character in the view-switcher matcher and clamped the toolbar pill so it never overlaps icons.',
  },
  {
    id: 'lossless-share',
    title: 'Complete Look Code import & export',
    detail: 'CHRONA1 codes preserve fonts, shadows, outlines, custom colors, weekend settings, grid lines, and time-line styles with inline validation.',
  },
  {
    id: 'photo-compression',
    title: 'Safe local photo resizing & quota alerts',
    detail: 'Uploaded background photos are resized client-side before saving, with clear error messages if browser storage fills up.',
  },
  {
    id: 'icons-included',
    title: 'Bundled extension icons (16, 48, 128px)',
    detail: 'Includes valid PNG icons referenced by manifest.json so Load unpacked works cleanly on the first try.',
  },
];

const MANIFEST_JSON = JSON.stringify(
  {
    manifest_version: 3,
    name: 'Chrona — Your Calendar, Your Space',
    version: CHRONA_VERSION,
    description:
      'In-page Google Calendar customization studio with starter looks, tints, gradients, local photos, card styling, layout & focus tools. Local-first with zero calendar data collection.',
    permissions: ['storage', 'scripting'],
    host_permissions: ['https://calendar.google.com/*'],
    background: {
      service_worker: 'service-worker.js',
    },
    action: {
      default_title: 'Chrona Studio (Alt+S)',
      default_popup: 'popup.html',
      default_icon: {
        '16': 'icons/icon16.png',
        '48': 'icons/icon48.png',
        '128': 'icons/icon128.png',
      },
    },
    icons: {
      '16': 'icons/icon16.png',
      '48': 'icons/icon48.png',
      '128': 'icons/icon128.png',
    },
    content_scripts: [
      {
        matches: ['https://calendar.google.com/*'],
        css: ['styles/chrona.css'],
        js: [
          'content/calendar-adapter.js',
          'content/style-manager.js',
          'content/dom-observer.js',
          'content/studio-ui.js',
          'content/index.js',
        ],
        run_at: 'document_idle',
      },
    ],
    commands: {
      'toggle-studio': {
        suggested_key: { default: 'Alt+S' },
        description: 'Open or close Chrona Studio panel',
      },
      'toggle-clean-view': {
        suggested_key: { default: 'Alt+Z' },
        description: 'Toggle Clean View mode',
      },
      'jump-to-now': {
        suggested_key: { default: 'Alt+N' },
        description: 'Jump to the current date and time',
      },
    },
  },
  null,
  2
);

const POPUP_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Chrona</title>
    <style>
      * { box-sizing: border-box; }
      body {
        width: 288px;
        margin: 0;
        padding: 14px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        background: #FFFFFF;
        color: #0F172A;
      }
      body.dark { background: #0F172A; color: #F1F5F9; }
      .head { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
      .logo {
        width: 28px; height: 28px; border-radius: 8px;
        background: #0F766E; color: #FFFFFF;
        font-weight: 700; font-size: 14px;
        display: flex; align-items: center; justify-content: center;
      }
      h1 { font-size: 15px; margin: 0; line-height: 1.15; letter-spacing: -0.01em; }
      .sub { font-size: 11px; color: #64748B; margin: 2px 0 0; }
      body.dark .sub { color: #94A3B8; }
      .status {
        font-size: 11.5px; padding: 8px 10px; border-radius: 9px;
        background: #F1F5F9; color: #334155; margin-bottom: 11px; line-height: 1.35;
      }
      body.dark .status { background: #1E293B; color: #CBD5E1; }
      .status.ok { background: #ECFDF5; color: #065F46; }
      body.dark .status.ok { background: #064E3B; color: #D1FAE5; }
      .status.warn { background: #FFFBEB; color: #92400E; }
      body.dark .status.warn { background: #451A03; color: #FDE68A; }
      .quick-looks { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; margin-bottom: 10px; }
      .look-btn {
        display: flex; align-items: center; gap: 7px; padding: 8px 9px;
        border: 1px solid #E2E8F0; border-radius: 9px; background: #FFFFFF;
        font-size: 12px; font-weight: 600; color: #0F172A; cursor: pointer;
        transition: border-color 120ms ease, background 120ms ease;
      }
      body.dark .look-btn { background: #1E293B; border-color: #334155; color: #F1F5F9; }
      .look-btn:hover { background: #F8FAFC; }
      body.dark .look-btn:hover { background: #273549; }
      .look-btn.active { border-color: #0F766E; box-shadow: 0 0 0 1px #0F766E; }
      .dot { width: 11px; height: 11px; border-radius: 999px; flex-shrink: 0; }
      .row {
        display: flex; align-items: center; justify-content: space-between;
        padding: 8px 0; border-top: 1px solid #F1F5F9;
        font-size: 12.5px; cursor: pointer;
      }
      body.dark .row { border-top-color: #1E293B; }
      .switch {
        position: relative; width: 34px; height: 19px; border-radius: 999px;
        background: #CBD5E1; border: 0; cursor: pointer; flex-shrink: 0;
        transition: background 140ms ease;
      }
      body.dark .switch { background: #334155; }
      .switch.on { background: #0F766E; }
      .switch::after {
        content: ""; position: absolute; top: 2px; left: 2px;
        width: 15px; height: 15px; border-radius: 999px; background: #FFFFFF;
        box-shadow: 0 1px 2px rgba(0,0,0,0.2); transition: transform 140ms ease;
      }
      .switch.on::after { transform: translateX(15px); }
      .btn {
        width: 100%; margin-top: 10px; padding: 9px 12px;
        border: 0; border-radius: 9px; background: #0F766E;
        color: #FFFFFF; font-size: 12.5px; font-weight: 600; cursor: pointer;
      }
      .btn:hover { opacity: 0.92; }
      .btn.secondary {
        background: #F1F5F9; color: #0F172A; margin-top: 6px;
      }
      body.dark .btn.secondary { background: #1E293B; color: #F1F5F9; }
      .foot {
        margin-top: 10px; font-size: 10.5px; color: #64748B; text-align: center;
      }
      body.dark .foot { color: #94A3B8; }
    </style>
  </head>
  <body>
    <div class="head">
      <div class="logo" id="logoMark">C</div>
      <div>
        <h1>Chrona</h1>
        <p class="sub">Your Calendar, Your Space</p>
      </div>
    </div>
    <div id="status" class="status" role="status">Checking active tab…</div>
    <div class="quick-looks" role="group" aria-label="Quick looks">
      <button type="button" class="look-btn" data-preset="coastal-glass"><span class="dot" style="background:#0F766E"></span>Coastal</button>
      <button type="button" class="look-btn" data-preset="midnight-glass"><span class="dot" style="background:#1E293B"></span>Midnight</button>
      <button type="button" class="look-btn" data-preset="warm-paper"><span class="dot" style="background:#8C6239"></span>Paper</button>
      <button type="button" class="look-btn" data-preset="lavender"><span class="dot" style="background:#6D4AFF"></span>Lavender</button>
    </div>
    <div class="row"><span>Enable Chrona</span><button type="button" role="switch" aria-checked="true" id="enabled" class="switch on" aria-label="Enable Chrona"></button></div>
    <div class="row"><span>Clean View (Alt+Z)</span><button type="button" role="switch" aria-checked="false" id="cleanView" class="switch" aria-label="Clean View"></button></div>
    <div class="row"><span>Show Weekends</span><button type="button" role="switch" aria-checked="true" id="showWeekends" class="switch on" aria-label="Show Weekends"></button></div>
    <button type="button" id="openStudio" class="btn">Open Chrona Studio (Alt+S)</button>
    <button type="button" id="jumpNow" class="btn secondary">Jump to Today (Alt+N)</button>
    <div class="foot">v${CHRONA_VERSION} · Local-first · No calendar data collected</div>
    <script src="popup.js"></script>
  </body>
</html>
`;

const POPUP_JS = `const statusEl = document.getElementById('status');
const logoMark = document.getElementById('logoMark');
const enabledBtn = document.getElementById('enabled');
const cleanViewBtn = document.getElementById('cleanView');
const showWeekendsBtn = document.getElementById('showWeekends');
const openStudio = document.getElementById('openStudio');
const jumpNow = document.getElementById('jumpNow');

const QUICK_PRESETS = {
  'coastal-glass': {
    appearanceMode: 'light', accentColor: '#0F766E', canvasTab: 'gradients',
    gradientId: 'coastal-dawn', photoDataUrl: '', activePresetId: 'coastal-glass',
    cardCornerPreset: 'soft', cornerRadius: 8, frostedGlass: true, accentBar: true, crispRim: true, softShadow: false, cardOpacity: 0.92,
  },
  'midnight-glass': {
    appearanceMode: 'dark', accentColor: '#60A5FA', canvasTab: 'gradients',
    gradientId: 'twilight-slate', photoDataUrl: '', activePresetId: 'midnight-glass',
    cardCornerPreset: 'soft', cornerRadius: 10, frostedGlass: true, accentBar: true, crispRim: true, softShadow: true, cardOpacity: 0.9,
  },
  'warm-paper': {
    appearanceMode: 'light', accentColor: '#8C6239', canvasTab: 'tints',
    tintId: 'warm-paper', photoDataUrl: '', activePresetId: 'warm-paper',
    cardCornerPreset: 'sharp', cornerRadius: 4, frostedGlass: false, accentBar: true, crispRim: true, softShadow: false, cardOpacity: 0.96,
  },
  'lavender': {
    appearanceMode: 'light', accentColor: '#6D4AFF', canvasTab: 'tints',
    tintId: 'dusk-lilac', photoDataUrl: '', activePresetId: 'lavender',
    cardCornerPreset: 'soft', cornerRadius: 10, frostedGlass: true, accentBar: false, crispRim: true, softShadow: true, cardOpacity: 0.94,
  },
};

let current = ${JSON.stringify({ ...DEFAULT_SETTINGS })};
let activeTab = null;
let onCalendar = false;

function setStatus(text, kind) {
  statusEl.textContent = text;
  statusEl.className = 'status' + (kind ? ' ' + kind : '');
}

function setSwitch(btn, on, accent) {
  btn.classList.toggle('on', Boolean(on));
  btn.setAttribute('aria-checked', String(Boolean(on)));
  btn.style.background = on ? accent : '';
}

function syncUi() {
  const sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = current.appearanceMode === 'dark' || (current.appearanceMode === 'system' && sysDark);
  const accent = current.accentColor || '#0F766E';

  document.body.classList.toggle('dark', isDark);
  logoMark.style.background = accent;
  openStudio.style.background = accent;

  setSwitch(enabledBtn, current.enabled !== false, accent);
  setSwitch(cleanViewBtn, Boolean(current.cleanView), accent);
  setSwitch(showWeekendsBtn, current.showWeekends !== false, accent);

  document.querySelectorAll('[data-preset]').forEach((btn) => {
    const id = btn.getAttribute('data-preset');
    const isAct = current.activePresetId === id;
    btn.classList.toggle('active', isAct);
    btn.style.borderColor = isAct ? accent : '';
    btn.style.boxShadow = isAct ? '0 0 0 1px ' + accent : '';
  });
}

async function ensureInjectedAndSend(command) {
  if (!activeTab || !activeTab.id || !onCalendar) return false;
  try {
    await chrome.tabs.sendMessage(activeTab.id, { type: 'CHRONA_COMMAND', command });
    return true;
  } catch {
    try {
      await chrome.scripting.insertCSS({
        target: { tabId: activeTab.id },
        files: ['styles/chrona.css'],
      });
      await chrome.scripting.executeScript({
        target: { tabId: activeTab.id },
        files: [
          'content/calendar-adapter.js',
          'content/style-manager.js',
          'content/dom-observer.js',
          'content/studio-ui.js',
          'content/index.js',
        ],
      });
      await new Promise((r) => setTimeout(r, 140));
      await chrome.tabs.sendMessage(activeTab.id, { type: 'CHRONA_COMMAND', command });
      return true;
    } catch {
      return false;
    }
  }
}

async function persist(patch) {
  current = { ...current, ...patch };
  syncUi();
  try {
    await chrome.storage.local.set({ chronaSettings: current });
    return true;
  } catch {
    setStatus('Storage limit reached. Remove large photos and try again.', 'warn');
    return false;
  }
}

async function init() {
  const res = await chrome.storage.local.get(['chronaSettings']);
  if (res && res.chronaSettings) current = { ...current, ...res.chronaSettings };
  syncUi();

  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  activeTab = (tabs && tabs[0]) || null;
  onCalendar = Boolean(activeTab && activeTab.url && activeTab.url.startsWith('https://calendar.google.com/'));

  if (onCalendar) {
    setStatus('Ready on Google Calendar', 'ok');
    openStudio.textContent = 'Open Chrona Studio (Alt+S)';
    jumpNow.style.display = 'block';
  } else {
    setStatus('Open Google Calendar to see changes live.', 'warn');
    openStudio.textContent = 'Open Google Calendar';
    jumpNow.style.display = 'none';
  }
}

enabledBtn.addEventListener('click', () => persist({ enabled: current.enabled === false }));
cleanViewBtn.addEventListener('click', () => persist({ cleanView: !current.cleanView }));
showWeekendsBtn.addEventListener('click', () => persist({ showWeekends: current.showWeekends === false }));

document.querySelectorAll('[data-preset]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const id = btn.getAttribute('data-preset');
    const patch = QUICK_PRESETS[id];
    if (!patch) return;
    const saved = await persist({ ...patch, enabled: true });
    if (!saved) return;
    setStatus('Applied ' + btn.textContent.trim() + ' look', 'ok');
  });
});

openStudio.addEventListener('click', async () => {
  if (!onCalendar) {
    await chrome.tabs.create({ url: 'https://calendar.google.com/' });
    window.close();
    return;
  }
  await persist({ panelOpen: true, enabled: true });
  const ok = await ensureInjectedAndSend('open-studio');
  if (ok) {
    window.close();
  } else {
    setStatus('Refresh Google Calendar once to finish activating.', 'warn');
  }
});

jumpNow.addEventListener('click', async () => {
  const ok = await ensureInjectedAndSend('jump-to-now');
  if (ok) window.close();
  else setStatus('Refresh Google Calendar once to finish activating.', 'warn');
});

init().catch(() => {
  setStatus('Could not read extension state.', 'warn');
});
`;

const SERVICE_WORKER_JS = `// Chrona MV3 Background Service Worker (v${CHRONA_VERSION})
// Local-first: uses chrome.storage.local only. Zero external network requests.

const DEFAULT_SETTINGS = ${JSON.stringify(DEFAULT_SETTINGS, null, 2)};

chrome.runtime.onInstalled.addListener(async () => {
  try {
    const existing = await chrome.storage.local.get(['chronaSettings']);
    if (!existing || !existing.chronaSettings) {
      await chrome.storage.local.set({ chronaSettings: DEFAULT_SETTINGS });
    }
  } catch (err) {
    console.warn('[Chrona] Failed to initialize defaults:', err);
  }
});

chrome.commands.onCommand.addListener(async (command) => {
  try {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const tab = tabs && tabs[0];
    if (!tab || !tab.id || !tab.url || !tab.url.startsWith('https://calendar.google.com/')) return;
    await chrome.tabs.sendMessage(tab.id, { type: 'CHRONA_COMMAND', command });
  } catch {
    // Content script may not be loaded yet; safe to ignore.
  }
});
`;

const CHRONA_CSS = `/* Chrona Base Stylesheet — Dynamic rules are managed cleanly by content/style-manager.js */
:root {
  --chrona-accent: #0F766E;
  --chrona-card-radius: 8px;
  --chrona-card-opacity: 0.92;
  --chrona-hour-height: 56px;
}
`;

const CALENDAR_ADAPTER_JS = `// Isolated Google Calendar DOM Adapter (v${CHRONA_VERSION})
// Uses semantic ARIA roles and ancestor walking — zero brittle hashed class names.

window.ChronaAdapter = {
  isCalendarPage() {
    return window.location.hostname === 'calendar.google.com';
  },

  setAttrIfChanged(el, name, value) {
    if (!el) return;
    if (el.getAttribute(name) !== value) {
      el.setAttribute(name, value);
    }
  },

  findHeader() {
    const header =
      document.querySelector('header[role="banner"]') ||
      document.querySelector('[role="banner"]');
    this.setAttrIfChanged(header, 'data-chrona-role', 'header');
    return header;
  },

  findSidebar() {
    const drawer =
      document.querySelector('[aria-label="Main drawer"]') ||
      document.querySelector('div[role="complementary"]');
    this.setAttrIfChanged(drawer, 'data-chrona-role', 'sidebar');
    return drawer;
  },

  findGrid() {
    const main = document.querySelector('[role="main"]');
    const grid = document.querySelector('[role="grid"]') || main;
    this.setAttrIfChanged(main, 'data-chrona-role', 'main');
    this.setAttrIfChanged(grid, 'data-chrona-role', 'grid');

    if (main && document.body) {
      let cur = main.parentElement;
      let depth = 0;
      while (cur && cur !== document.body && depth < 6) {
        this.setAttrIfChanged(cur, 'data-chrona-shell', 'true');
        if (cur.parentElement === document.body) {
          this.setAttrIfChanged(cur, 'data-chrona-root', 'true');
        }
        cur = cur.parentElement;
        depth += 1;
      }
    }
    return grid;
  },

  decodeDateKey(raw) {
    const k = parseInt(String(raw || ''), 10);
    if (!Number.isFinite(k) || k <= 0) return null;
    const year = 1970 + (k >> 9);
    const month = ((k >> 5) & 15) - 1;
    const day = k & 31;
    if (month < 0 || month > 11 || day < 1 || day > 31) return null;
    return new Date(year, month, day);
  },

  isWeekendText(text) {
    const t = String(text || '').trim().toLowerCase();
    return (
      /^(sat|sun|sam|dim|sáb|sab|dom|sa|so|za|zo)\\b/.test(t) ||
      t.startsWith('saturday') ||
      t.startsWith('sunday') ||
      t.startsWith('samedi') ||
      t.startsWith('dimanche') ||
      t.startsWith('sábado') ||
      t.startsWith('domingo')
    );
  },

  tagWeekendColumns() {
    const headers = Array.from(document.querySelectorAll('[role="columnheader"]'));
    const weekendIndices = new Set();
    headers.forEach((el, idx) => {
      const text = (el.textContent || el.getAttribute('aria-label') || '').trim();
      const dt = this.decodeDateKey(el.getAttribute('data-datekey'));
      const isWeekend = dt ? (dt.getDay() === 0 || dt.getDay() === 6) : this.isWeekendText(text);
      if (isWeekend) {
        this.setAttrIfChanged(el, 'data-chrona-weekend', 'true');
        weekendIndices.add(idx);
      } else if (el.hasAttribute('data-chrona-weekend')) {
        el.removeAttribute('data-chrona-weekend');
      }
    });

    document.querySelectorAll('[data-datekey]').forEach((el) => {
      if (el.getAttribute('role') === 'columnheader' || el.hasAttribute('data-eventid')) return;
      const dt = this.decodeDateKey(el.getAttribute('data-datekey'));
      if (!dt) return;
      const isWeekend = dt.getDay() === 0 || dt.getDay() === 6;
      if (isWeekend) {
        this.setAttrIfChanged(el, 'data-chrona-weekend', 'true');
      } else if (el.hasAttribute('data-chrona-weekend')) {
        el.removeAttribute('data-chrona-weekend');
      }
    });

    document.querySelectorAll('[role="row"]').forEach((row) => {
      const cells = Array.from(row.children).filter(
        (child) => child.getAttribute && child.getAttribute('role') === 'gridcell'
      );
      const targetCells = cells.length > 0 ? cells : Array.from(row.querySelectorAll('[role="gridcell"]'));
      targetCells.forEach((cell, i) => {
        if (weekendIndices.has(i)) {
          this.setAttrIfChanged(cell, 'data-chrona-weekend', 'true');
        } else if (cell.hasAttribute('data-chrona-weekend') && !cell.hasAttribute('data-datekey')) {
          cell.removeAttribute('data-chrona-weekend');
        }
      });
    });
  },

  tagPastEvents() {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const chips = document.querySelectorAll('[data-eventchip], [data-eventid]:not(:has([data-eventchip]))');
    chips.forEach((chip) => {
      let isPast = false;
      const dateCarrier = chip.closest && chip.closest('[data-datekey]');
      if (dateCarrier) {
        const dt = this.decodeDateKey(dateCarrier.getAttribute('data-datekey'));
        if (dt && dt.getTime() < todayStart) {
          isPast = true;
        }
      }
      if (!isPast) {
        const label = (chip.getAttribute('aria-label') || chip.textContent || '').trim();
        const dateMatch = label.match(/\\b(January|February|March|April|May|June|July|August|September|October|November|December)\\s+(\\d{1,2}),?\\s+(\\d{4})\\b/i);
        if (dateMatch) {
          const parsedDay = Date.parse(dateMatch[1] + ' ' + dateMatch[2] + ', ' + dateMatch[3]);
          if (!Number.isNaN(parsedDay)) {
            if (parsedDay < todayStart) {
              isPast = true;
            } else if (parsedDay === todayStart) {
              const times = label.match(/(\\d{1,2})(?::(\\d{2}))?\\s*(am|pm)/gi);
              if (times && times.length > 0) {
                const lastTime = times[times.length - 1];
                const tm = lastTime.match(/(\\d{1,2})(?::(\\d{2}))?\\s*(am|pm)/i);
                if (tm) {
                  let h = parseInt(tm[1], 10);
                  const m = tm[2] ? parseInt(tm[2], 10) : 0;
                  const mer = tm[3].toLowerCase();
                  if (mer === 'pm' && h < 12) h += 12;
                  if (mer === 'am' && h === 12) h = 0;
                  const endMs = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m).getTime();
                  if (endMs < now.getTime()) isPast = true;
                }
              }
            }
          }
        }
      }
      if (isPast) {
        this.setAttrIfChanged(chip, 'data-chrona-past', 'true');
      } else if (chip.hasAttribute('data-chrona-past')) {
        chip.removeAttribute('data-chrona-past');
      }
    });
  },

  tagCurrentTimeLine() {
    const grid = document.querySelector('[data-chrona-role="grid"]') || document.querySelector('[role="main"]');
    if (!grid) return;
    const candidates = grid.querySelectorAll('div[aria-hidden="true"], span[aria-hidden="true"]');
    candidates.forEach((el) => {
      const style = el.style;
      const cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
      if (!style) return;
      const rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (!rect) return;
      const hasBorderTop = Boolean(style.borderTopWidth && parseFloat(style.borderTopWidth) > 0 && parseFloat(style.borderTopWidth) <= 6);
      const isThinBar = rect.width >= 32 && rect.height >= 1 && rect.height <= 6 && (hasBorderTop || (cs && cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent'));
      if (isThinBar && style.top) {
        this.setAttrIfChanged(el, 'data-chrona-now-line', 'true');
      } else if (rect.width >= 6 && rect.width <= 16 && Math.abs(rect.width - rect.height) <= 2 && cs && cs.borderRadius && parseFloat(cs.borderRadius) >= 4 && style.backgroundColor && style.top) {
        this.setAttrIfChanged(el, 'data-chrona-now-dot', 'true');
      }
    });
  },

  syncHourHeight(hourHeight, enabled) {
    const grid = document.querySelector('[data-chrona-role="grid"]') || document.querySelector('[role="main"]');
    if (!grid) return;
    const baseHour = 48;
    const targetHour = Number(hourHeight) || baseHour;
    const shouldScale = Boolean(enabled) && Math.abs(targetHour - baseHour) >= 1;
    const scale = targetHour / baseHour;

    const scaledNodes = grid.querySelectorAll('[data-chrona-orig-height], [data-chrona-orig-top]');
    if (!shouldScale) {
      scaledNodes.forEach((el) => {
        if (el.hasAttribute('data-chrona-orig-height')) {
          el.style.height = el.getAttribute('data-chrona-orig-height') || '';
          el.removeAttribute('data-chrona-orig-height');
        }
        if (el.hasAttribute('data-chrona-orig-top')) {
          el.style.top = el.getAttribute('data-chrona-orig-top') || '';
          el.removeAttribute('data-chrona-orig-top');
        }
      });
      return;
    }

    // Scale hour slots, time-axis labels, event chips, and now-line vertically together
    const items = grid.querySelectorAll('[data-eventchip], [data-eventid], [data-chrona-now-line="true"], [data-chrona-now-dot="true"], div[style*="height: 48px"], div[style*="height:48px"]');
    items.forEach((el) => {
      if (el.style && el.style.height && el.style.height.endsWith('px')) {
        if (!el.hasAttribute('data-chrona-orig-height')) {
          el.setAttribute('data-chrona-orig-height', el.style.height);
        }
        const origH = parseFloat(el.getAttribute('data-chrona-orig-height') || '');
        if (Number.isFinite(origH) && origH >= 12) {
          el.style.height = Math.round(origH * scale) + 'px';
        }
      }
      if (el.style && el.style.top && el.style.top.endsWith('px')) {
        if (!el.hasAttribute('data-chrona-orig-top')) {
          el.setAttribute('data-chrona-orig-top', el.style.top);
        }
        const origT = parseFloat(el.getAttribute('data-chrona-orig-top') || '');
        if (Number.isFinite(origT) && origT >= 0) {
          el.style.top = Math.round(origT * scale) + 'px';
        }
      }
    });
  },

  findTodayButton() {
    return Array.from(document.querySelectorAll('button')).find((btn) => {
      const label = (btn.getAttribute('aria-label') || '').toLowerCase();
      const txt = (btn.textContent || '').trim().toLowerCase();
      return (
        txt === 'today' ||
        txt === "aujourd'hui" ||
        txt === 'hoy' ||
        label.startsWith('today') ||
        label.startsWith("aujourd'hui")
      );
    });
  },

  tagRegions() {
    this.findHeader();
    this.findSidebar();
    this.findGrid();
    this.tagWeekendColumns();
    this.tagPastEvents();
    this.tagCurrentTimeLine();
  },
};
`;

const DOM_OBSERVER_JS = `// Debounced MutationObserver ignoring Chrona's own UI host
window.ChronaObserver = {
  observer: null,
  timer: null,
  start(onChange) {
    if (this.observer || !document.body) return;
    this.observer = new MutationObserver((mutations) => {
      const onlyChrona = mutations.every((m) => {
        const t = m.target;
        return (
          t &&
          (t.id === 'chrona-studio-host' ||
            t.id === 'chrona-bg-layer' ||
            t.id === 'chrona-dynamic-rules' ||
            (t.closest && t.closest('#chrona-studio-host')))
        );
      });
      if (onlyChrona) return;
      if (this.timer) clearTimeout(this.timer);
      this.timer = setTimeout(() => onChange(), 220);
    });
    this.observer.observe(document.body, { childList: true, subtree: true });
  },
  stop() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  },
};
`;

const STYLE_MANAGER_JS = `// Chrona Dynamic Theme & Layout Style Manager (v${CHRONA_VERSION}, Trusted-Types safe)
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
  return typeof url === 'string' && /^data:image\\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(url.trim());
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

    dynStyle.textContent = rules.filter(Boolean).join('\\n');
  },
};
`;

const STUDIO_UI_JS = `// Chrona In-Page Studio Overlay (v${CHRONA_VERSION})
// Shadow DOM & Trusted Types safe (zero innerHTML), Dark Mode adaptive, accessible.
window.ChronaStudioUI = (function () {
  let host = null;
  let shadow = null;
  let contentRoot = null;
  let state = {};
  let onUpdate = null;
  let onResetAll = null;
  let onJumpNow = null;
  let activeTab = 'look';
  let openSection = 'cards';
  let carouselOffset = 0;
  let lastBodyScrollTop = 0;
  let shareMessage = '';
  let shareIsError = false;
  let photoMessage = '';
  let storageError = '';
  let importDraft = '';
  let toolbarBtnRef = null;
  let resizeBound = false;

  const SHAREABLE_KEYS = [
    'activePresetId','appearanceMode','accentColor','canvasTab','tintId','tintRichness',
    'gradientId','gradientAngle','customBgColor','customGridOpacity','cardCornerPreset',
    'cornerRadius','cardOpacity','frostedGlass','accentBar','crispRim','softShadow','outlined',
    'fontFamily','eventTitleSize','weekHourHeight','showWeekends','weekendTintOpacity',
    'gridLineOpacity','pastEventDimming','pastEventOpacity','currentTimeColor',
    'currentTimeThickness','currentTimeGlow','cleanView',
  ];

  const PANEL_CSS = \`
    :host { all: initial; }
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .panel {
      --bg: #FFFFFF; --surface: #F8FAFC; --surface-alt: #F1F5F9;
      --border: #E2E8F0; --text: #0F172A; --muted: #64748B;
      position: fixed; top: 64px; bottom: 16px; width: 344px; max-width: calc(100vw - 24px);
      background: var(--bg); color: var(--text);
      border: 1px solid var(--border); border-radius: 18px;
      box-shadow: 0 22px 55px rgba(15, 23, 42, 0.22), 0 4px 14px rgba(15, 23, 42, 0.08);
      display: flex; flex-direction: column; overflow: hidden;
      z-index: 2147483646; transition: opacity 150ms ease, transform 150ms ease;
    }
    .panel.dark {
      --bg: #0F172A; --surface: #1E293B; --surface-alt: #1E293B;
      --border: #334155; --text: #F1F5F9; --muted: #94A3B8;
      box-shadow: 0 22px 55px rgba(0, 0, 0, 0.48), 0 4px 14px rgba(0, 0, 0, 0.32);
    }
    .panel.right { right: 16px; }
    .panel.left { left: 16px; }
    .panel.hidden { opacity: 0; pointer-events: none; transform: translateY(8px) scale(0.985); }

    .header { padding: 13px 16px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border); flex-shrink: 0; }
    .brand { display: flex; align-items: center; gap: 9px; }
    .logo { width: 26px; height: 26px; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: #FFFFFF; font-weight: 700; font-size: 13px; background: #0F766E; }
    .brand-name { font-size: 15px; font-weight: 700; letter-spacing: -0.02em; color: var(--text); }
    .icon-actions { display: flex; align-items: center; gap: 4px; }
    .icon-btn { width: 28px; height: 28px; border-radius: 8px; border: 0; background: transparent; color: var(--muted); cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 16px; }
    .icon-btn:hover { background: var(--surface-alt); color: var(--text); }

    .top-tabs { margin: 12px 16px 8px; padding: 3px; border-radius: 12px; background: var(--surface-alt); display: grid; grid-template-columns: 1fr 1fr; gap: 3px; flex-shrink: 0; }
    .top-tab { border: 0; background: transparent; padding: 8px 10px; border-radius: 9px; font-size: 13px; font-weight: 600; color: var(--muted); cursor: pointer; }
    .top-tab.active { background: var(--bg); color: var(--text); box-shadow: 0 1px 4px rgba(15, 23, 42, 0.12); }

    .body { flex: 1; min-height: 0; overflow-y: auto; padding: 8px 16px 14px; }
    .carousel-head { display: flex; align-items: center; justify-content: space-between; margin: 4px 0 8px; }
    .kicker { font-size: 11.5px; font-weight: 600; color: var(--muted); }
    .carousel-nav { display: flex; align-items: center; gap: 6px; }
    .arrow-btn { width: 22px; height: 22px; border-radius: 999px; border: 1px solid var(--border); background: var(--bg); color: var(--muted); cursor: pointer; font-size: 13px; line-height: 1; display: flex; align-items: center; justify-content: center; }
    .arrow-btn:hover { background: var(--surface); color: var(--text); }
    .preset-strip { display: flex; gap: 7px; overflow-x: auto; padding-bottom: 10px; scrollbar-width: none; }
    .preset-strip::-webkit-scrollbar { display: none; }
    .preset-chip { display: inline-flex; align-items: center; gap: 7px; padding: 6px 11px; border-radius: 999px; border: 1px solid var(--border); background: var(--bg); color: var(--text); font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap; flex-shrink: 0; }
    .preset-dot { width: 13px; height: 13px; border-radius: 999px; border: 2px solid #93C5FD; flex-shrink: 0; }

    .accordion { border: 1px solid var(--border); border-radius: 14px; margin-bottom: 10px; overflow: hidden; background: var(--bg); }
    .acc-head { width: 100%; padding: 12px 13px; border: 0; background: transparent; display: flex; align-items: center; justify-content: space-between; cursor: pointer; text-align: left; }
    .acc-title { font-size: 13.5px; font-weight: 700; color: var(--text); }
    .acc-meta { display: flex; align-items: center; gap: 7px; }
    .acc-badge { font-size: 11.5px; font-weight: 500; color: var(--muted); }
    .acc-caret { font-size: 10px; color: var(--muted); }
    .acc-body { padding: 4px 13px 13px; border-top: 1px solid var(--border); }

    .sub-tabs { margin: 8px 0 12px; padding: 3px; border-radius: 10px; background: var(--surface-alt); display: grid; grid-template-columns: repeat(4, 1fr); gap: 2px; }
    .sub-tab { border: 0; background: transparent; padding: 6px 4px; border-radius: 7px; font-size: 11.5px; font-weight: 600; color: var(--muted); cursor: pointer; }
    .sub-tab.active { background: var(--bg); color: var(--text); box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12); }

    .swatch-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 12px; }
    .swatch { height: 52px; border-radius: 10px; border: 1.5px solid var(--border); padding: 6px 7px; display: flex; align-items: flex-end; cursor: pointer; text-align: left; font-size: 10.5px; font-weight: 700; color: #0F172A; }
    .swatch.dark-swatch { color: #FFFFFF; }

    .field { margin-top: 10px; }
    .field-row { display: flex; align-items: center; justify-content: space-between; font-size: 12px; color: var(--text); margin-bottom: 6px; }
    .mono { font-variant-numeric: tabular-nums; color: var(--muted); font-size: 11.5px; font-weight: 600; }
    input[type="range"] { width: 100%; cursor: pointer; }
    .divider-row { margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; font-size: 12px; color: var(--muted); }
    .small-btn { padding: 5px 10px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg); color: var(--text); font-size: 11.5px; font-weight: 600; cursor: pointer; }
    .small-btn:hover { background: var(--surface); }
    .primary-btn { width: 100%; margin-top: 8px; padding: 9px 12px; border-radius: 9px; border: 0; background: #0F766E; color: #FFFFFF; font-size: 12px; font-weight: 600; cursor: pointer; }
    .primary-btn:hover { opacity: 0.92; }

    .toggle-row { display: flex; align-items: center; justify-content: space-between; padding: 7px 0; font-size: 12.5px; color: var(--text); }
    .switch { position: relative; width: 34px; height: 19px; border-radius: 999px; background: #CBD5E1; border: 0; cursor: pointer; flex-shrink: 0; transition: background 140ms; }
    .panel.dark .switch { background: #334155; }
    .switch::after { content: ""; position: absolute; top: 2px; left: 2px; width: 15px; height: 15px; border-radius: 999px; background: #FFFFFF; box-shadow: 0 1px 2px rgba(0,0,0,0.2); transition: transform 140ms; }
    .switch.on::after { transform: translateX(15px); }

    .seg-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; padding: 3px; border-radius: 9px; background: var(--surface-alt); margin: 8px 0; }
    .seg-btn { border: 0; background: transparent; padding: 6px 4px; border-radius: 6px; font-size: 11.5px; font-weight: 600; color: var(--muted); cursor: pointer; }
    .seg-btn.active { background: var(--bg); color: var(--text); box-shadow: 0 1px 2px rgba(0,0,0,0.1); }
    .ctrl-label { display: block; font-size: 11.5px; font-weight: 500; color: var(--muted); margin: 10px 0 6px; }
    .seg-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
    .choice-btn, .surface-btn { padding: 8px 4px; border-radius: 10px; border: 1.5px solid var(--border); background: var(--bg); color: var(--text); font-size: 11.5px; font-weight: 600; cursor: pointer; text-align: center; white-space: nowrap; }
    .surface-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }
    .font-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
    .font-tile { padding: 8px 4px; border-radius: 10px; border: 1.5px solid var(--border); background: var(--bg); cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 2px; }
    .font-aa { font-size: 15px; font-weight: 700; color: var(--text); line-height: 1.15; }
    .font-lbl { font-size: 10.5px; font-weight: 500; color: var(--muted); }
    .accent-row { display: flex; flex-wrap: wrap; gap: 7px; margin: 8px 0; }
    .accent-swatch { width: 24px; height: 24px; border-radius: 999px; border: 2px solid var(--bg); box-shadow: 0 0 0 1px var(--border); cursor: pointer; }
    .accent-swatch.active { box-shadow: 0 0 0 2px var(--text); }
    textarea { width: 100%; padding: 7px 9px; border-radius: 8px; border: 1px solid var(--border); font-size: 10.5px; font-family: ui-monospace, monospace; color: var(--text); background: var(--surface); outline: none; resize: vertical; }
    .note { font-size: 11px; color: var(--muted); margin: 6px 0 0; line-height: 1.4; }
    .note.err { color: #DC2626; font-weight: 600; }
    .footer { padding: 10px 16px; border-top: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; font-size: 12px; color: var(--muted); background: var(--surface); flex-shrink: 0; }
    .kbd { display: inline-block; padding: 2px 7px; border-radius: 6px; border: 1px solid var(--border); background: var(--bg); font-family: ui-monospace, monospace; font-size: 11px; color: var(--text); }
    .link-btn { border: 0; background: transparent; color: #0F766E; font-size: 12px; font-weight: 600; cursor: pointer; padding: 2px 4px; }
    .color-row { display: flex; align-items: center; justify-content: space-between; margin: 8px 0; font-size: 12px; color: var(--text); }
    .color-row input[type="color"] { width: 34px; height: 24px; border: 0; background: transparent; cursor: pointer; }
  \`;

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.entries(attrs).forEach(([k, v]) => {
        if (k === 'className') node.className = v;
        else if (k === 'style') Object.assign(node.style, v);
        else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
        else node.setAttribute(k, String(v));
      });
    }
    if (children != null) {
      (Array.isArray(children) ? children : [children]).forEach((ch) => {
        if (ch == null || ch === false) return;
        node.appendChild(typeof ch === 'string' ? document.createTextNode(ch) : ch);
      });
    }
    return node;
  }

  function encodeLook(cfg) {
    const settings = {};
    SHAREABLE_KEYS.forEach((k) => { settings[k] = cfg[k]; });
    const bytes = new TextEncoder().encode(JSON.stringify({ format: 'chrona-look', schemaVersion: 2, settings }));
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return 'CHRONA1:' + btoa(bin);
  }

  function decodeLook(raw) {
    const trimmed = String(raw || '').trim();
    if (!trimmed) throw new Error('Paste a Look Code starting with CHRONA1: first.');
    const json = trimmed.startsWith('CHRONA1:')
      ? new TextDecoder().decode(Uint8Array.from(atob(trimmed.slice(8).trim()), (c) => c.charCodeAt(0)))
      : trimmed;
    const parsed = JSON.parse(json);
    if (!parsed || parsed.format !== 'chrona-look' || !parsed.settings || typeof parsed.settings !== 'object') {
      throw new Error('That code is not a valid Chrona Look Code.');
    }
    const clean = {};
    SHAREABLE_KEYS.forEach((k) => {
      if (Object.prototype.hasOwnProperty.call(parsed.settings, k)) clean[k] = parsed.settings[k];
    });
    if (Object.keys(clean).length === 0) throw new Error('That Look Code has no styling settings.');
    return clean;
  }

  function compressImageFile(file, callback) {
    if (!file.type || !file.type.startsWith('image/')) {
      photoMessage = 'Please choose a PNG, JPG, or WebP image file.';
      render();
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1600;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) { photoMessage = 'Could not process this image.'; render(); return; }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.8);
        photoMessage = '';
        callback(compressed);
      };
      img.onerror = () => { photoMessage = 'That image could not be loaded.'; render(); };
      img.src = String(reader.result || '');
    };
    reader.onerror = () => { photoMessage = 'Failed to read that file.'; render(); };
    reader.readAsDataURL(file);
  }

  function toggleRow(label, checked, onToggle) {
    return el('div', { className: 'toggle-row' }, [
      el('span', {}, label),
      el('button', {
        type: 'button',
        role: 'switch',
        'aria-checked': String(checked),
        'aria-label': label,
        className: 'switch' + (checked ? ' on' : ''),
        style: checked ? { background: state.accentColor || '#0F766E' } : {},
        onClick: () => onToggle(!checked),
      }),
    ]);
  }

  function sliderField(label, value, min, max, step, formatFn, onChange) {
    const valSpan = el('span', { className: 'mono' }, formatFn(value));
    const input = el('input', {
      type: 'range',
      'aria-label': label,
      min: String(min), max: String(max), step: String(step), value: String(value),
      style: { accentColor: state.accentColor || '#0F766E' },
    });
    input.addEventListener('input', (e) => {
      const next = parseFloat(e.target.value);
      valSpan.textContent = formatFn(next);
      onChange(next, true);
    });
    input.addEventListener('change', (e) => {
      const next = parseFloat(e.target.value);
      valSpan.textContent = formatFn(next);
      onChange(next, false);
    });
    return el('div', { className: 'field' }, [
      el('div', { className: 'field-row' }, [el('span', {}, label), valSpan]),
      input,
    ]);
  }

  function accordion(id, title, badgeText, bodyNodes) {
    const isOpen = openSection === id;
    return el('div', { className: 'accordion' }, [
      el('button', {
        type: 'button',
        className: 'acc-head',
        'aria-expanded': String(isOpen),
        onClick: () => { openSection = isOpen ? '' : id; render(); },
      }, [
        el('span', { className: 'acc-title' }, title),
        el('span', { className: 'acc-meta' }, [
          badgeText ? el('span', { className: 'acc-badge' }, badgeText) : null,
          el('span', { className: 'acc-caret' }, isOpen ? '▲' : '▼'),
        ]),
      ]),
      isOpen ? el('div', { className: 'acc-body' }, bodyNodes) : null,
    ]);
  }

  function buildLookContent() {
    const nodes = [];
    const accent = state.accentColor || '#0F766E';
    const strip = el('div', { className: 'preset-strip' });
    window.ChronaPresets.forEach((p) => {
      const active = state.activePresetId === p.id;
      strip.appendChild(el('button', {
        type: 'button',
        className: 'preset-chip',
        'aria-pressed': String(active),
        style: active ? { borderColor: accent, boxShadow: '0 0 0 1px ' + accent } : {},
        onClick: () => onUpdate({ ...p.patch, activePresetId: p.id }),
      }, [
        el('span', { className: 'preset-dot', style: { background: p.dot, borderColor: p.ring } }),
        p.name,
      ]));
    });
    strip.scrollLeft = carouselOffset;

    nodes.push(el('div', { className: 'carousel-head' }, [
      el('span', { className: 'kicker' }, 'Starter looks'),
      el('div', { className: 'carousel-nav' }, [
        el('button', { type: 'button', className: 'arrow-btn', 'aria-label': 'Scroll presets left', onClick: () => { carouselOffset = Math.max(0, strip.scrollLeft - 140); strip.scrollLeft = carouselOffset; } }, '‹'),
        el('button', { type: 'button', className: 'arrow-btn', 'aria-label': 'Scroll presets right', onClick: () => { carouselOffset = strip.scrollLeft + 140; strip.scrollLeft = carouselOffset; } }, '›'),
      ]),
    ]));
    nodes.push(strip);

    const canvasTab = state.canvasTab || 'tints';
    const canvasBody = [
      el('div', { className: 'sub-tabs', role: 'tablist', 'aria-label': 'Canvas mode' }, [
        ['tints', 'Tints'], ['gradients', 'Gradients'], ['photos', 'Photo'], ['custom', 'Custom'],
      ].map(([id, lbl]) => el('button', {
        type: 'button', role: 'tab', 'aria-selected': String(canvasTab === id),
        className: 'sub-tab' + (canvasTab === id ? ' active' : ''),
        onClick: () => onUpdate({ canvasTab: id }),
      }, lbl))),
    ];

    if (canvasTab === 'tints') {
      const grid = el('div', { className: 'swatch-grid' });
      window.ChronaTints.forEach((t) => {
        const active = (state.tintId || 'default') === t.id;
        grid.appendChild(el('button', {
          type: 'button', className: 'swatch',
          style: { background: t.bg, borderColor: active ? accent : '#CBD5E1', boxShadow: active ? '0 0 0 1px ' + accent : 'none' },
          onClick: () => onUpdate({ tintId: t.id, canvasTab: 'tints', appearanceMode: 'light' }),
        }, t.name));
      });
      canvasBody.push(grid);
      canvasBody.push(sliderField('Tint richness', state.tintRichness ?? 100, 15, 100, 5, (v) => v + '%', (v, skip) => onUpdate({ tintRichness: v }, skip)));
    } else if (canvasTab === 'gradients') {
      const grid = el('div', { className: 'swatch-grid' });
      window.ChronaGradients.forEach((g) => {
        const active = (state.gradientId || 'coastal-dawn') === g.id;
        grid.appendChild(el('button', {
          type: 'button', className: 'swatch' + (g.dark ? ' dark-swatch' : ''),
          style: { background: 'linear-gradient(135deg, ' + g.stops.join(', ') + ')', borderColor: active ? accent : '#CBD5E1', boxShadow: active ? '0 0 0 1px ' + accent : 'none' },
          onClick: () => onUpdate({ gradientId: g.id, canvasTab: 'gradients', appearanceMode: g.dark ? 'dark' : 'light' }),
        }, g.name));
      });
      canvasBody.push(grid);
      canvasBody.push(sliderField('Angle', state.gradientAngle ?? 135, 0, 360, 5, (v) => v + '°', (v, skip) => onUpdate({ gradientAngle: v }, skip)));
    } else if (canvasTab === 'photos') {
      const fileInput = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp', style: { display: 'none' } });
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        compressImageFile(file, (url) => onUpdate({ canvasTab: 'photos', photoDataUrl: url }));
      });
      canvasBody.push(fileInput);
      canvasBody.push(el('button', {
        type: 'button', className: 'primary-btn', style: { background: accent },
        onClick: () => fileInput.click(),
      }, state.photoDataUrl ? 'Replace background photo' : 'Choose background photo'));
      if (photoMessage) canvasBody.push(el('p', { className: 'note err' }, photoMessage));
      if (state.photoDataUrl) {
        canvasBody.push(sliderField('Brightness', state.photoBrightness ?? 100, 50, 140, 2, (v) => v + '%', (v, skip) => onUpdate({ photoBrightness: v }, skip)));
        canvasBody.push(sliderField('Blur', state.photoBlur ?? 0, 0, 16, 1, (v) => v + 'px', (v, skip) => onUpdate({ photoBlur: v }, skip)));
        canvasBody.push(sliderField('Readability overlay', Math.round((state.photoOverlayOpacity ?? 0.25) * 100), 0, 80, 5, (v) => v + '%', (v, skip) => onUpdate({ photoOverlayOpacity: v / 100 }, skip)));
        canvasBody.push(el('button', {
          type: 'button', className: 'small-btn', style: { width: '100%', marginTop: '8px' },
          onClick: () => onUpdate({ photoDataUrl: '', canvasTab: 'tints' }),
        }, 'Remove photo'));
      }
      canvasBody.push(el('p', { className: 'note' }, 'Photos are resized locally and never leave your browser.'));
    } else {
      const colorPick = el('input', { type: 'color', value: state.customBgColor || '#EEF4F5', 'aria-label': 'Solid canvas color' });
      colorPick.addEventListener('input', (e) => onUpdate({ canvasTab: 'custom', customBgColor: e.target.value }, true));
      colorPick.addEventListener('change', (e) => onUpdate({ canvasTab: 'custom', customBgColor: e.target.value }, false));
      canvasBody.push(el('div', { className: 'color-row' }, [el('span', {}, 'Solid canvas color'), colorPick]));
      canvasBody.push(sliderField('Grid opacity', Math.round((state.customGridOpacity ?? 0.72) * 100), 25, 100, 5, (v) => v + '%', (v, skip) => onUpdate({ customGridOpacity: v / 100 }, skip)));
    }

    canvasBody.push(el('div', { className: 'divider-row' }, [
      el('span', {}, 'Background & readability'),
      el('button', {
        type: 'button', className: 'small-btn',
        onClick: () => onUpdate({ canvasTab: 'tints', tintId: 'default', tintRichness: 100, photoDataUrl: '', photoBlur: 0, photoBrightness: 100, photoOverlayOpacity: 0.25 }),
      }, 'Reset'),
    ]));

    const activeTintName = (window.ChronaTints.find((t) => t.id === state.tintId) || {}).name || 'Clean White';
    nodes.push(accordion('canvas', 'Calendar canvas', canvasTab === 'tints' ? activeTintName : canvasTab === 'photos' ? 'Photo' : canvasTab.charAt(0).toUpperCase() + canvasTab.slice(1), canvasBody));

    const curRadius = typeof state.cornerRadius === 'number' ? state.cornerRadius : 8;
    const activeCorner = curRadius <= 3 ? 'sharp' : curRadius <= 5 ? 'default' : curRadius >= 13 ? 'pill' : 'soft';
    const cornerLabel = activeCorner.charAt(0).toUpperCase() + activeCorner.slice(1);
    const activeChoiceStyle = (act) => (act ? { borderColor: accent, background: chronaRgba(accent, 0.14), color: accent } : {});

    const activeSurface = state.frostedGlass ? 'glass' : state.accentBar ? 'accent' : state.crispRim ? 'rim' : 'solid';
    const fontKey = state.fontFamily || 'default';

    nodes.push(accordion('cards', 'Cards & fonts', cornerLabel, [
      el('span', { className: 'ctrl-label' }, 'Event corners'),
      el('div', { className: 'seg-4' }, [['sharp','Sharp',2],['default','Default',5],['soft','Soft',8],['pill','Pill',16]].map(([id,lbl,rad]) =>
        el('button', { type: 'button', className: 'choice-btn', style: activeChoiceStyle(activeCorner === id), onClick: () => onUpdate({ cardCornerPreset: id, cornerRadius: rad }) }, lbl)
      )),
      el('span', { className: 'ctrl-label' }, 'Card surface'),
      el('div', { className: 'surface-grid' }, [
        ['solid', 'Solid', { frostedGlass: false, accentBar: false, crispRim: false, softShadow: false, outlined: false, cardOpacity: 0.96 }],
        ['accent', 'Accent bar', { accentBar: true, frostedGlass: false, crispRim: false, cardOpacity: 0.96 }],
        ['rim', 'Crisp rim', { crispRim: true, frostedGlass: false, accentBar: false, cardOpacity: 0.96 }],
        ['glass', 'Frosted glass', { frostedGlass: true, crispRim: false, accentBar: false, cardOpacity: 0.88 }],
      ].map(([id, lbl, patch]) => el('button', { type: 'button', className: 'surface-btn', style: activeChoiceStyle(activeSurface === id), onClick: () => onUpdate(patch) }, lbl))),
      el('span', { className: 'ctrl-label' }, 'Calendar font'),
      el('div', { className: 'font-grid' }, [['default','Default'],['sans','Sans'],['rounded','Rounded'],['editorial','Editorial'],['mono','Mono']].map(([key,lbl]) =>
        el('button', { type: 'button', className: 'font-tile', style: fontKey === key ? { borderColor: accent, background: chronaRgba(accent, 0.14) } : {}, onClick: () => onUpdate({ fontFamily: key }) }, [
          el('span', { className: 'font-aa', style: { fontFamily: window.ChronaFonts[key] || window.ChronaFonts.default } }, 'Aa'),
          el('span', { className: 'font-lbl', style: fontKey === key ? { color: accent } : {} }, lbl),
        ])
      )),
      sliderField('Corner radius', curRadius, 0, 20, 1, (v) => v + 'px', (v, skip) => onUpdate({ cornerRadius: v }, skip)),
      sliderField('Card opacity', Math.round((state.cardOpacity ?? 0.92) * 100), 45, 100, 1, (v) => v + '%', (v, skip) => onUpdate({ cardOpacity: v / 100 }, skip)),
      toggleRow('Soft shadow', Boolean(state.softShadow), (v) => onUpdate({ softShadow: v })),
      toggleRow('Outlined style', Boolean(state.outlined), (v) => onUpdate({ outlined: v })),
      sliderField('Event title size', state.eventTitleSize ?? 12, 10, 16, 0.5, (v) => v + 'px', (v, skip) => onUpdate({ eventTitleSize: v }, skip)),
    ]));

    const accentRow = el('div', { className: 'accent-row' });
    ['#0F766E', '#2563EB', '#6D4AFF', '#8C6239', '#3F6E51', '#B84A69', '#D97706', '#18181B'].forEach((hex) => {
      accentRow.appendChild(el('button', {
        type: 'button', 'aria-label': 'Accent ' + hex,
        className: 'accent-swatch' + ((state.accentColor || '').toUpperCase() === hex ? ' active' : ''),
        style: { background: hex },
        onClick: () => onUpdate({ accentColor: hex }),
      }));
    });
    const customAccent = el('input', { type: 'color', value: state.accentColor || '#0F766E', 'aria-label': 'Custom accent color' });
    customAccent.addEventListener('input', (e) => onUpdate({ accentColor: e.target.value }, true));
    customAccent.addEventListener('change', (e) => onUpdate({ accentColor: e.target.value }, false));

    nodes.push(accordion('theme', 'Theme & accents', state.appearanceMode === 'dark' ? 'Dark' : state.appearanceMode === 'system' ? 'System' : 'Light', [
      el('p', { className: 'note' }, 'Styles Studio, toolbar button & Google Calendar together.'),
      el('div', { className: 'seg-3' }, [['light','Light'],['dark','Dark'],['system','System']].map(([mode, lbl]) =>
        el('button', { type: 'button', className: 'seg-btn' + ((state.appearanceMode || 'light') === mode ? ' active' : ''), onClick: () => onUpdate({ appearanceMode: mode }) }, lbl)
      )),
      accentRow,
      el('div', { className: 'color-row' }, [el('span', {}, 'Custom accent'), customAccent]),
    ]));

    const code = encodeLook(state);
    const codeBox = el('textarea', { rows: '3', readonly: 'true', 'aria-label': 'Current Look Code' });
    codeBox.value = code;
    const importBox = el('textarea', { rows: '2', placeholder: 'Paste CHRONA1:... code here', 'aria-label': 'Import Look Code' });
    importBox.value = importDraft;
    importBox.addEventListener('input', (e) => { importDraft = e.target.value; });

    nodes.push(accordion('share', 'Share or import Look', 'Code', [
      codeBox,
      el('button', {
        type: 'button', className: 'primary-btn', style: { background: accent },
        onClick: async () => {
          try { await navigator.clipboard.writeText(code); shareMessage = 'Look Code copied to clipboard.'; shareIsError = false; }
          catch { shareMessage = 'Select and copy the code above.'; shareIsError = true; }
          render();
        },
      }, 'Copy Look Code'),
      el('div', { className: 'field' }, [importBox]),
      el('button', {
        type: 'button', className: 'small-btn', style: { width: '100%', marginTop: '6px' },
        onClick: () => {
          try {
            const imported = decodeLook(importDraft);
            shareMessage = 'Applied full imported Look.';
            shareIsError = false;
            importDraft = '';
            onUpdate(imported);
          } catch (err) {
            shareMessage = err && err.message ? err.message : 'Invalid Look Code.';
            shareIsError = true;
            render();
          }
        },
      }, 'Apply Look Code'),
      shareMessage ? el('p', { className: 'note' + (shareIsError ? ' err' : '') }, shareMessage) : null,
    ]));

    return nodes;
  }

  function buildLayoutContent() {
    const accent = state.accentColor || '#0F766E';
    const lineColorPick = el('input', { type: 'color', value: state.currentTimeColor || '#DC2626', 'aria-label': 'Current-time line color' });
    lineColorPick.addEventListener('input', (e) => onUpdate({ currentTimeColor: e.target.value }, true));
    lineColorPick.addEventListener('change', (e) => onUpdate({ currentTimeColor: e.target.value }, false));

    return [
      accordion('hours', 'Hour spacing', (state.weekHourHeight || 56) + 'px', [
        el('div', { className: 'seg-3' }, [['Compact', 42], ['Normal', 56], ['Tall', 78]].map(([lbl, px]) =>
          el('button', { type: 'button', className: 'seg-btn' + (state.weekHourHeight === px ? ' active' : ''), onClick: () => onUpdate({ weekHourHeight: px }) }, lbl)
        )),
        sliderField('Hour height', state.weekHourHeight || 56, 36, 120, 2, (v) => v + 'px', (v, skip) => onUpdate({ weekHourHeight: v }, skip)),
        toggleRow('Alt + wheel zoom', state.mouseWheelZoom !== false, (v) => onUpdate({ mouseWheelZoom: v })),
      ]),
      accordion('grid', 'Weekends & time line', state.showWeekends === false ? 'Hidden' : 'Visible', [
        toggleRow('Show weekends', state.showWeekends !== false, (v) => onUpdate({ showWeekends: v })),
        sliderField('Weekend tint', Math.round((state.weekendTintOpacity ?? 0.06) * 100), 0, 25, 1, (v) => v + '%', (v, skip) => onUpdate({ weekendTintOpacity: v / 100 }, skip)),
        sliderField('Grid lines', Math.round((state.gridLineOpacity ?? 0.6) * 100), 20, 100, 5, (v) => v + '%', (v, skip) => onUpdate({ gridLineOpacity: v / 100 }, skip)),
        toggleRow('Dim past events', Boolean(state.pastEventDimming), (v) => onUpdate({ pastEventDimming: v })),
        state.pastEventDimming ? sliderField('Past opacity', Math.round((state.pastEventOpacity ?? 0.56) * 100), 25, 90, 1, (v) => v + '%', (v, skip) => onUpdate({ pastEventOpacity: v / 100 }, skip)) : null,
        el('div', { className: 'color-row' }, [el('span', {}, 'Current-time line color'), lineColorPick]),
        sliderField('Line thickness', state.currentTimeThickness ?? 2, 1, 5, 1, (v) => v + 'px', (v, skip) => onUpdate({ currentTimeThickness: v }, skip)),
        toggleRow('Time-line glow', Boolean(state.currentTimeGlow), (v) => onUpdate({ currentTimeGlow: v })),
      ]),
      accordion('focus', 'Focus & navigation', state.cleanView ? 'Clean' : 'Full', [
        toggleRow('Enable Chrona styling', state.enabled !== false, (v) => onUpdate({ enabled: v })),
        toggleRow('Clean View (Alt+Z)', Boolean(state.cleanView), (v) => onUpdate({ cleanView: v })),
        el('button', { type: 'button', className: 'primary-btn', style: { background: accent }, onClick: () => onJumpNow && onJumpNow() }, 'Jump to Today (Alt+N)'),
        el('p', { className: 'note' }, 'Local-first privacy: Chrona never reads or sends your calendar event data.'),
      ]),
    ];
  }

  function findViewSwitcherRect() {
    const header = document.querySelector('header[role="banner"]') || document.querySelector('[role="banner"]') || document.querySelector('header');
    if (!header) return null;
    const candidates = Array.from(header.querySelectorAll('button, [role="button"]'));
    for (let i = 0; i < candidates.length; i++) {
      const b = candidates[i];
      const t = (b.textContent || '').trim().toLowerCase();
      const a = (b.getAttribute('aria-label') || '').trim().toLowerCase();
      const isView = /^(week|day|month|schedule|year|4 days)\\b/.test(t) || /^(week|day|month|schedule|year|4 days)\\b/.test(a);
      if (!isView || !b.getBoundingClientRect) continue;
      const rect = b.getBoundingClientRect();
      if (rect && rect.width > 30 && rect.height > 20 && rect.top < 110) return rect;
    }
    return null;
  }

  function applyToolbarPosition(btn) {
    if (!btn) return;
    const isDark = window.ChronaStyleManager && window.ChronaStyleManager.isDark(state);
    const accent = state.accentColor || '#0F766E';
    const isOpen = Boolean(state.panelOpen);
    const rect = findViewSwitcherRect();
    const btnHeight = 36;
    const estWidth = 104;
    const safeLeft = rect ? Math.max(12, Math.min(window.innerWidth - estWidth - 12, Math.round(rect.left - estWidth - 14))) : null;

    Object.assign(btn.style, {
      position: 'fixed',
      top: rect ? Math.max(8, Math.round(rect.top + (rect.height - btnHeight) / 2)) + 'px' : '14px',
      left: safeLeft !== null ? safeLeft + 'px' : 'auto',
      right: safeLeft === null ? '16px' : 'auto',
      zIndex: '2147483647',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '7px',
      height: btnHeight + 'px',
      padding: '0 12px',
      borderRadius: '999px',
      border: isOpen ? '1.5px solid ' + accent : isDark ? '1px solid rgba(148,163,184,0.3)' : '1px solid rgba(15,23,42,0.16)',
      background: isDark ? 'rgba(15,23,42,0.94)' : 'rgba(255,255,255,0.96)',
      color: isDark ? '#F1F5F9' : '#0F172A',
      fontSize: '13px',
      fontWeight: '600',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      cursor: 'pointer',
      boxShadow: isOpen ? '0 0 0 2px ' + chronaRgba(accent, 0.22) : '0 1px 4px rgba(15,23,42,0.1)',
      whiteSpace: 'nowrap',
    });
  }

  function ensureToolbarButton() {
    if (toolbarBtnRef) applyToolbarPosition(toolbarBtnRef);
    if (!resizeBound && typeof window !== 'undefined' && window.addEventListener) {
      resizeBound = true;
      window.addEventListener('resize', () => { if (toolbarBtnRef) applyToolbarPosition(toolbarBtnRef); });
    }
    return true;
  }

  function clearNode(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function render() {
    if (!contentRoot) return;
    // Preserve exact scroll position across re-renders so toggling controls near the bottom NEVER jumps to the top
    const prevBody = contentRoot.querySelector('.body');
    if (prevBody) lastBodyScrollTop = prevBody.scrollTop;
    const prevStrip = contentRoot.querySelector('.preset-strip');
    if (prevStrip) carouselOffset = prevStrip.scrollLeft;

    clearNode(contentRoot);

    const isDark = window.ChronaStyleManager && window.ChronaStyleManager.isDark(state);
    const accent = state.accentColor || '#0F766E';
    const dock = state.panelDock === 'left' ? 'left' : 'right';
    const isOpen = Boolean(state.panelOpen);

    const btn = el('button', {
      type: 'button',
      id: 'chrona-shadow-toolbar-btn',
      title: 'Chrona — Toggle Studio (Alt+S)',
      'aria-expanded': String(isOpen),
      onClick: () => onUpdate && onUpdate({ panelOpen: !state.panelOpen }),
    }, [
      el('span', { style: { width: '20px', height: '20px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: accent, color: '#FFFFFF', fontSize: '11px', fontWeight: '700' } }, 'C'),
      el('span', {}, 'Chrona'),
    ]);
    toolbarBtnRef = btn;
    applyToolbarPosition(btn);
    contentRoot.appendChild(btn);

    const bodyNodes = activeTab === 'look' ? buildLookContent() : buildLayoutContent();
    if (storageError) {
      bodyNodes.unshift(el('p', { className: 'note err', role: 'alert', style: { marginBottom: '8px' } }, storageError));
    }
    const bodyEl = el('div', { className: 'body' }, bodyNodes);
    bodyEl.addEventListener('scroll', () => { lastBodyScrollTop = bodyEl.scrollTop; });

    const panel = el('div', { className: 'panel ' + dock + (isDark ? ' dark' : '') + (isOpen ? '' : ' hidden'), role: 'dialog', 'aria-label': 'Chrona Studio' }, [
      el('div', { className: 'header' }, [
        el('div', { className: 'brand' }, [
          el('div', { className: 'logo', style: { background: accent } }, 'C'),
          el('span', { className: 'brand-name' }, 'Chrona'),
        ]),
        el('div', { className: 'icon-actions' }, [
          el('button', { type: 'button', className: 'icon-btn', 'aria-label': dock === 'right' ? 'Dock panel left' : 'Dock panel right', title: dock === 'right' ? 'Dock left' : 'Dock right', onClick: () => onUpdate({ panelDock: dock === 'right' ? 'left' : 'right' }) }, '◫'),
          el('button', { type: 'button', className: 'icon-btn', 'aria-label': 'Close Chrona Studio', title: 'Close (Alt+S)', onClick: () => onUpdate({ panelOpen: false }) }, '×'),
        ]),
      ]),
      el('div', { className: 'top-tabs', role: 'tablist' }, [
        el('button', { type: 'button', role: 'tab', 'aria-selected': String(activeTab === 'look'), className: 'top-tab' + (activeTab === 'look' ? ' active' : ''), onClick: () => { activeTab = 'look'; openSection = 'cards'; lastBodyScrollTop = 0; render(); } }, 'Look'),
        el('button', { type: 'button', role: 'tab', 'aria-selected': String(activeTab === 'layout'), className: 'top-tab' + (activeTab === 'layout' ? ' active' : ''), onClick: () => { activeTab = 'layout'; openSection = 'hours'; lastBodyScrollTop = 0; render(); } }, 'Layout'),
      ]),
      bodyEl,
      el('div', { className: 'footer' }, [
        el('span', {}, ['Toggle: ', el('span', { className: 'kbd' }, 'Alt+S')]),
        el('button', { type: 'button', className: 'link-btn', style: { color: accent }, onClick: () => onResetAll && onResetAll() }, 'Reset all'),
      ]),
    ]);
    contentRoot.appendChild(panel);
    bodyEl.scrollTop = lastBodyScrollTop;
  }

  return {
    mount(initialState, handlers) {
      const existingHost = document.getElementById('chrona-studio-host');
      if (existingHost && existingHost.parentElement) existingHost.parentElement.removeChild(existingHost);
      state = { ...initialState };
      onUpdate = handlers.onUpdate;
      onResetAll = handlers.onResetAll;
      onJumpNow = handlers.onJumpNow;

      host = document.createElement('div');
      host.id = 'chrona-studio-host';
      host.setAttribute('data-chrona-version', '${CHRONA_VERSION}');
      shadow = host.attachShadow({ mode: 'open' });
      const style = document.createElement('style');
      style.textContent = PANEL_CSS;
      contentRoot = document.createElement('div');
      shadow.appendChild(style);
      shadow.appendChild(contentRoot);
      document.body.appendChild(host);
      render();
    },
    update(nextState, skipRender) {
      state = { ...nextState };
      if (skipRender) {
        ensureToolbarButton();
        return;
      }
      render();
    },
    setStorageError(msg) {
      storageError = msg || '';
      render();
    },
    ensureToolbarButton,
  };
})();
`;

const CONTENT_INDEX_JS = `// Chrona Content Script Entry Point (v${CHRONA_VERSION}, hot-upgrade safe)
(function initChrona() {
  const CHRONA_VERSION = '${CHRONA_VERSION}';
  if (!window.ChronaAdapter || !window.ChronaAdapter.isCalendarPage()) return;
  if (window.__CHRONA_INITIALIZED__ && window.__CHRONA_VERSION__ === CHRONA_VERSION) {
    chrome.storage.local.get(['chronaSettings'], (res) => {
      const next = { ...(res && res.chronaSettings ? res.chronaSettings : {}), panelOpen: true };
      chrome.storage.local.set({ chronaSettings: next });
    });
    return;
  }

  if (window.ChronaObserver && window.ChronaObserver.stop) window.ChronaObserver.stop();
  const prevHost = document.getElementById('chrona-studio-host');
  if (prevHost && prevHost.parentElement) prevHost.parentElement.removeChild(prevHost);

  window.__CHRONA_INITIALIZED__ = true;
  window.__CHRONA_VERSION__ = CHRONA_VERSION;

  const DEFAULT_STATE = ${JSON.stringify(DEFAULT_SETTINGS, null, 2)};
  let state = { ...DEFAULT_STATE };
  let lastSavedJson = '';
  let saveTimer = null;
  let isSyncing = false;

  function syncStyles() {
    if (isSyncing) return;
    isSyncing = true;
    try {
      window.ChronaAdapter.tagRegions();
      window.ChronaAdapter.syncHourHeight(state.weekHourHeight, state.enabled !== false);
      window.ChronaStyleManager.apply(state);
      if (window.ChronaStudioUI && window.ChronaStudioUI.ensureToolbarButton) {
        window.ChronaStudioUI.ensureToolbarButton();
      }
    } finally {
      isSyncing = false;
    }
  }

  function flushSave() {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    const serialized = JSON.stringify(state);
    if (serialized === lastSavedJson) return;
    lastSavedJson = serialized;
    chrome.storage.local.set({ chronaSettings: state }, () => {
      if (chrome.runtime && chrome.runtime.lastError) {
        if (window.ChronaStudioUI && window.ChronaStudioUI.setStorageError) {
          window.ChronaStudioUI.setStorageError('Storage limit reached. Try removing or using a smaller background photo.');
        }
      } else if (window.ChronaStudioUI && window.ChronaStudioUI.setStorageError) {
        window.ChronaStudioUI.setStorageError('');
      }
    });
  }

  function commit(patch, skipRender) {
    state = { ...state, ...patch };
    syncStyles();
    window.ChronaStudioUI.update(state, Boolean(skipRender));
    if (skipRender) {
      if (saveTimer) clearTimeout(saveTimer);
      saveTimer = setTimeout(flushSave, 120);
    } else {
      flushSave();
    }
  }

  function resetAll() {
    state = { ...DEFAULT_STATE, panelOpen: true };
    syncStyles();
    window.ChronaStudioUI.update(state, false);
    flushSave();
  }

  function jumpToNow() {
    const btn = window.ChronaAdapter.findTodayButton();
    if (btn) btn.click();
  }

  chrome.storage.local.get(['chronaSettings'], (res) => {
    if (res && res.chronaSettings) {
      state = { ...DEFAULT_STATE, ...res.chronaSettings };
      lastSavedJson = JSON.stringify(state);
    }
    syncStyles();
    window.ChronaStudioUI.mount(state, { onUpdate: commit, onResetAll: resetAll, onJumpNow: jumpToNow });
    window.ChronaObserver.start(syncStyles);
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.chronaSettings && changes.chronaSettings.newValue) {
      const incoming = JSON.stringify(changes.chronaSettings.newValue);
      if (incoming === lastSavedJson) return;
      lastSavedJson = incoming;
      state = { ...DEFAULT_STATE, ...changes.chronaSettings.newValue };
      syncStyles();
      window.ChronaStudioUI.update(state, false);
    }
  });

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg || msg.type !== 'CHRONA_COMMAND') return;
    if (msg.command === 'open-studio') commit({ panelOpen: true }, false);
    else if (msg.command === 'toggle-studio') commit({ panelOpen: !state.panelOpen }, false);
    else if (msg.command === 'toggle-clean-view') commit({ cleanView: !state.cleanView }, false);
    else if (msg.command === 'jump-to-now') jumpToNow();
    sendResponse({ ok: true });
  });

  window.addEventListener('wheel', (e) => {
    if (!state.enabled || state.mouseWheelZoom === false || !e.altKey) return;
    const grid = document.querySelector('[data-chrona-role="grid"]') || document.querySelector('[role="main"]');
    if (!grid || !grid.contains(e.target)) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 4 : -4;
    const next = Math.max(36, Math.min(120, (Number(state.weekHourHeight) || 56) + delta));
    commit({ weekHourHeight: next }, true);
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(flushSave, 180);
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'Escape' && state.panelOpen) {
      commit({ panelOpen: false }, false);
    } else if (e.altKey && e.key.toLowerCase() === 's') {
      e.preventDefault();
      commit({ panelOpen: !state.panelOpen }, false);
    } else if (e.altKey && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      commit({ cleanView: !state.cleanView }, false);
    } else if (e.altKey && e.key.toLowerCase() === 'n') {
      e.preventDefault();
      jumpToNow();
    }
  });
})();
`;

const README_MD = `# Chrona — Your Calendar, Your Space (Chrome MV3 Extension v${CHRONA_VERSION})

## What's Fixed in v${CHRONA_VERSION}
- Preserves Studio panel scroll position on every change (no more jumping back to the top).
- Real Google Calendar Hour spacing scaling (keeps grid rows, events, and time line aligned).
- Real past-event detection via local datekey/aria-label parsing (zero data leaves the page).
- Styles both the current-time bar and circular dot with custom color, thickness, and glow.
- Added Grid lines opacity slider, Alt + wheel zoom, and exact 1% slider steps.
- Full Dark / Light / System parity inside both Calendar and Studio.
- Complete lossless Look Code (\`CHRONA1:...\`) import/export with inline validation.
- Bundled valid PNG icons (\`icons/icon16.png\`, \`icons/icon48.png\`, \`icons/icon128.png\`).

## Install Locally
1. Unzip this archive to a local folder.
2. Open \`chrome://extensions\` in Chrome, Edge, or Brave.
3. Enable **Developer mode** (top right).
4. Click **Load unpacked** and select the extracted folder (containing \`manifest.json\`).
5. Click the **Chrona** toolbar icon (or open \`https://calendar.google.com\` and press \`Alt+S\`).
`;

export function getExtensionEntries(): ZipEntry[] {
  return [
    { name: 'manifest.json', content: MANIFEST_JSON },
    { name: 'popup.html', content: POPUP_HTML },
    { name: 'popup.js', content: POPUP_JS },
    { name: 'service-worker.js', content: SERVICE_WORKER_JS },
    { name: 'styles/chrona.css', content: CHRONA_CSS },
    { name: 'content/calendar-adapter.js', content: CALENDAR_ADAPTER_JS },
    { name: 'content/dom-observer.js', content: DOM_OBSERVER_JS },
    { name: 'content/style-manager.js', content: STYLE_MANAGER_JS },
    { name: 'content/studio-ui.js', content: STUDIO_UI_JS },
    { name: 'content/index.js', content: CONTENT_INDEX_JS },
    { name: 'README.md', content: README_MD },
    { name: 'icons/icon16.png', content: generateChronaIconPng(16) },
    { name: 'icons/icon48.png', content: generateChronaIconPng(48) },
    { name: 'icons/icon128.png', content: generateChronaIconPng(128) },
  ];
}

export function buildExtensionZipBytes(): Uint8Array {
  return buildZip(getExtensionEntries());
}
