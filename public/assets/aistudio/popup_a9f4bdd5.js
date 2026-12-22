const statusEl = document.getElementById('status');
const enabled = document.getElementById('enabled');
const cleanView = document.getElementById('cleanView');
const showWeekends = document.getElementById('showWeekends');
const openStudio = document.getElementById('openStudio');
const jumpNow = document.getElementById('jumpNow');

const QUICK_PRESETS = {
  'coastal-glass': { appearanceMode: 'light', accentColor: '#0F766E', canvasTab: 'gradients', gradientId: 'coastal-dawn', activePresetId: 'coastal-glass' },
  'midnight-glass': { appearanceMode: 'dark', accentColor: '#60A5FA', canvasTab: 'gradients', gradientId: 'twilight-slate', activePresetId: 'midnight-glass' },
  'warm-paper': { appearanceMode: 'light', accentColor: '#8C6239', canvasTab: 'tints', tintId: 'warm-paper', activePresetId: 'warm-paper' },
  'lavender': { appearanceMode: 'light', accentColor: '#6D4AFF', canvasTab: 'tints', tintId: 'dusk-lilac', activePresetId: 'lavender' },
};

let current = { enabled: true, cleanView: false, showWeekends: true, panelOpen: true };
let activeTab = null;
let onCalendar = false;

function setStatus(text, kind) {
  statusEl.textContent = text;
  statusEl.className = 'status' + (kind ? ' ' + kind : '');
}

async function ensureInjectedAndSend(command) {
  if (!activeTab || !activeTab.id || !onCalendar) return false;
  try {
    await chrome.tabs.sendMessage(activeTab.id, { type: 'CHRONA_COMMAND', command });
    return true;
  } catch {
    // Tab was already open before install/reload — inject scripts live without requiring a page reload!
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
      await new Promise((r) => setTimeout(r, 120));
      await chrome.tabs.sendMessage(activeTab.id, { type: 'CHRONA_COMMAND', command });
      return true;
    } catch {
      return false;
    }
  }
}

async function init() {
  const res = await chrome.storage.local.get(['chronaSettings']);
  if (res && res.chronaSettings) current = { ...current, ...res.chronaSettings };
  enabled.checked = current.enabled !== false;
  cleanView.checked = Boolean(current.cleanView);
  showWeekends.checked = current.showWeekends !== false;

  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  activeTab = (tabs && tabs[0]) || null;
  onCalendar = Boolean(activeTab && activeTab.url && activeTab.url.startsWith('https://calendar.google.com/'));

  if (onCalendar) {
    setStatus('Ready on Google Calendar', 'ok');
    openStudio.textContent = 'Open Chrona Studio (Alt+S)';
  } else {
    setStatus('Open Google Calendar to customize it.', 'warn');
    openStudio.textContent = 'Open Google Calendar';
    jumpNow.style.display = 'none';
  }
}

async function persist(patch) {
  current = { ...current, ...patch };
  await chrome.storage.local.set({ chronaSettings: current });
}

enabled.addEventListener('change', () => persist({ enabled: enabled.checked }));
cleanView.addEventListener('change', () => persist({ cleanView: cleanView.checked }));
showWeekends.addEventListener('change', () => persist({ showWeekends: showWeekends.checked }));

document.querySelectorAll('[data-preset]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const id = btn.getAttribute('data-preset');
    const patch = QUICK_PRESETS[id];
    if (!patch) return;
    await persist({ ...patch, enabled: true });
    enabled.checked = true;
    if (onCalendar) {
      await ensureInjectedAndSend('open-studio');
      setStatus('Applied ' + btn.textContent + ' look', 'ok');
    } else {
      setStatus('Saved ' + btn.textContent + ' look', 'ok');
    }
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
