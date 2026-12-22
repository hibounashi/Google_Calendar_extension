const statusEl = document.getElementById('status');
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

let current = {"enabled":true,"panelOpen":true,"panelDock":"right","activePresetId":"coastal-glass","appearanceMode":"light","accentColor":"#0F766E","canvasTab":"gradients","tintId":"default","tintRichness":100,"gradientId":"coastal-dawn","gradientAngle":135,"customBgColor":"#EEF4F5","customGridOpacity":0.72,"photoDataUrl":"","photoBrightness":100,"photoBlur":0,"photoOverlayOpacity":0.25,"cardCornerPreset":"soft","cornerRadius":8,"cardOpacity":0.92,"frostedGlass":true,"accentBar":true,"crispRim":true,"softShadow":false,"outlined":false,"fontFamily":"default","eventTitleSize":12,"weekHourHeight":56,"mouseWheelZoom":true,"showWeekends":true,"weekendTintOpacity":0.06,"gridLineOpacity":0.6,"pastEventDimming":true,"pastEventOpacity":0.56,"currentTimeColor":"#DC2626","currentTimeThickness":2,"currentTimeGlow":true,"cleanView":false};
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
