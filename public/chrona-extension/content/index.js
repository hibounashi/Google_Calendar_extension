// Chrona Content Script Entry Point (v1.4.1, hot-upgrade safe)
(function initChrona() {
  const CHRONA_VERSION = '1.4.1';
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

  const DEFAULT_STATE = {
  "enabled": true,
  "panelOpen": true,
  "panelDock": "right",
  "activePresetId": "coastal-glass",
  "appearanceMode": "light",
  "accentColor": "#0F766E",
  "canvasTab": "gradients",
  "tintId": "default",
  "tintRichness": 100,
  "gradientId": "coastal-dawn",
  "gradientAngle": 135,
  "customBgColor": "#EEF4F5",
  "customGridOpacity": 0.72,
  "photoDataUrl": "",
  "photoBrightness": 100,
  "photoBlur": 0,
  "photoOverlayOpacity": 0.25,
  "cardCornerPreset": "soft",
  "cornerRadius": 8,
  "cardOpacity": 0.92,
  "frostedGlass": true,
  "accentBar": true,
  "crispRim": true,
  "softShadow": false,
  "outlined": false,
  "fontFamily": "default",
  "eventTitleSize": 12,
  "weekHourHeight": 56,
  "mouseWheelZoom": true,
  "showWeekends": true,
  "weekendTintOpacity": 0.06,
  "gridLineOpacity": 0.6,
  "pastEventDimming": true,
  "pastEventOpacity": 0.56,
  "currentTimeColor": "#DC2626",
  "currentTimeThickness": 2,
  "currentTimeGlow": true,
  "cleanView": false
};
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
