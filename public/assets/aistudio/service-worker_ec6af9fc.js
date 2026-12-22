// Chrona MV3 Background Service Worker
// Local-first: uses chrome.storage.local only. Zero external network requests.

const DEFAULT_SETTINGS = {
  "enabled": true,
  "panelOpen": true,
  "panelDock": "right",
  "activePresetId": "coastal-glass",
  "appearanceMode": "light",
  "accentColor": "#0F766E",
  "canvasTab": "tints",
  "tintId": "default",
  "tintRichness": 100,
  "gradientId": "soft-aurora",
  "gradientAngle": 135,
  "customBgColor": "#EEF4F5",
  "customGridOpacity": 0.72,
  "photoDataUrl": "",
  "photoBrightness": 100,
  "photoBlur": 0,
  "photoOverlayOpacity": 0.25,
  "cardCornerPreset": "soft",
  "cornerRadius": 8,
  "cardOpacity": 0.9,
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
  "quietHoursEnabled": true,
  "quietStartHour": 8,
  "quietEndHour": 19,
  "pastEventDimming": true,
  "pastEventOpacity": 0.56,
  "currentTimeColor": "#DC2626",
  "currentTimeThickness": 2,
  "currentTimeGlow": true,
  "cleanView": false
};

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
    // Content script may not be loaded on this tab yet; ignore safely.
  }
});
