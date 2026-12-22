import React, { useState } from 'react';
import { Check, Download, X } from 'lucide-react';
import {
  CHRONA_VERSION,
  type ChronaSettings,
  PRESETS,
} from '../lib/chronaTheme';
import { EXTENSION_FIXES } from '../lib/extensionBundle';

interface ExtensionModalProps {
  open: boolean;
  onClose: () => void;
  settings: ChronaSettings;
  isDark: boolean;
  onUpdate: (patch: Partial<ChronaSettings>) => void;
  onJumpToday: () => void;
  onOpenStudio: () => void;
}

const POPUP_QUICK_IDS = ['coastal-glass', 'midnight-glass', 'warm-paper', 'lavender'];

export const ExtensionModal: React.FC<ExtensionModalProps> = ({
  open,
  onClose,
  settings,
  isDark,
  onUpdate,
  onJumpToday,
  onOpenStudio,
}) => {
  const [tab, setTab] = useState<'download' | 'popup'>('download');
  const [downloaded, setDownloaded] = useState(false);

  if (!open) return null;

  const accent = settings.accentColor || '#0F766E';
  const popupPresets = POPUP_QUICK_IDS.map((id) => PRESETS.find((p) => p.id === id)!).filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Chrona Chrome Extension"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border shadow-2xl ${
          isDark ? 'border-slate-800 bg-slate-900 text-slate-100' : 'border-slate-200 bg-white text-slate-900'
        }`}
      >
        <div className={`flex items-center justify-between border-b px-5 py-4 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
          <div>
            <h2 className="text-base font-bold tracking-tight">Chrona Chrome Extension</h2>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Fixed MV3 package v{CHRONA_VERSION} · Includes icons &amp; tested scripts
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close extension dialog"
            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
              isDark ? 'text-slate-400 hover:bg-slate-800 hover:text-white' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className={`mx-5 mt-4 grid grid-cols-2 gap-1 rounded-xl p-1 ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`} role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'download'}
            onClick={() => setTab('download')}
            className={`rounded-lg py-2 text-xs font-semibold transition-all ${
              tab === 'download'
                ? isDark ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-900 shadow-sm'
                : isDark ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            Download &amp; Fixes
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'popup'}
            onClick={() => setTab('popup')}
            className={`rounded-lg py-2 text-xs font-semibold transition-all ${
              tab === 'popup'
                ? isDark ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-900 shadow-sm'
                : isDark ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            Popup Preview
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 chrona-scroll">
          {tab === 'download' ? (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border p-4" style={{ borderColor: isDark ? '#334155' : '#E2E8F0' }}>
                <div>
                  <p className="text-sm font-semibold">Ready-to-load Chrome package</p>
                  <p className={`mt-0.5 text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Works in Chrome, Edge, and Brave · Zero tracking
                  </p>
                </div>
                <a
                  href={`/chrona-extension-v${CHRONA_VERSION}.zip`}
                  download={`chrona-extension-v${CHRONA_VERSION}.zip`}
                  onClick={() => {
                    setDownloaded(true);
                    window.setTimeout(() => setDownloaded(false), 3000);
                  }}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg px-4 text-xs font-semibold text-white transition-opacity hover:opacity-90 whitespace-nowrap"
                  style={{ backgroundColor: accent }}
                >
                  {downloaded ? <Check className="h-4 w-4" /> : <Download className="h-4 w-4" />}
                  <span>{downloaded ? 'Downloaded' : 'Download .zip'}</span>
                </a>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-semibold" style={{ color: isDark ? '#94A3B8' : '#64748B' }}>
                  Install in 4 steps
                </h3>
                <ol className={`space-y-1.5 text-xs leading-relaxed list-decimal list-inside ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  <li>Unzip <span className="font-mono">chrona-extension-v{CHRONA_VERSION}.zip</span> to a folder.</li>
                  <li>Open <span className="font-mono">chrome://extensions</span> and turn on <strong>Developer mode</strong>.</li>
                  <li>Click <strong>Load unpacked</strong> and choose the extracted folder.</li>
                  <li>Open Google Calendar and click the <strong>Chrona</strong> button or press <span className="font-mono">Alt+S</span>.</li>
                </ol>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-semibold" style={{ color: isDark ? '#94A3B8' : '#64748B' }}>
                  What was fixed
                </h3>
                <ul className={`divide-y rounded-xl border ${isDark ? 'divide-slate-800 border-slate-800' : 'divide-slate-100 border-slate-200'}`}>
                  {EXTENSION_FIXES.map((fix) => (
                    <li key={fix.id} className="px-3.5 py-2.5">
                      <p className="text-xs font-semibold">{fix.title}</p>
                      <p className={`mt-0.5 text-[11.5px] leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        {fix.detail}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center py-2">
              <p className={`mb-4 text-xs text-center ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Try the redesigned extension popup below — every toggle updates the live calendar behind this dialog.
              </p>

              {/* Interactive Popup Mock */}
              <div
                className={`w-[288px] rounded-2xl border p-4 shadow-lg ${
                  isDark ? 'border-slate-700 bg-slate-900 text-slate-100' : 'border-slate-200 bg-white text-slate-900'
                }`}
              >
                <div className="mb-3 flex items-center gap-2.5">
                  <div
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-sm font-bold text-white"
                    style={{ backgroundColor: accent }}
                  >
                    C
                  </div>
                  <div>
                    <p className="text-sm font-bold leading-tight">Chrona</p>
                    <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Your Calendar, Your Space</p>
                  </div>
                </div>

                <div
                  className={`mb-3 rounded-lg px-2.5 py-2 text-[11.5px] font-medium ${
                    isDark ? 'bg-emerald-950/70 text-emerald-200' : 'bg-emerald-50 text-emerald-800'
                  }`}
                >
                  Ready on Google Calendar
                </div>

                <div className="mb-3 grid grid-cols-2 gap-1.5">
                  {popupPresets.map((p) => {
                    const active = settings.activePresetId === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onUpdate({ ...p.patch, activePresetId: p.id, enabled: true })}
                        className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-all ${
                          isDark ? 'border-slate-700 bg-slate-800 hover:bg-slate-700' : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                        style={active ? { borderColor: accent, boxShadow: `0 0 0 1px ${accent}` } : undefined}
                      >
                        <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: p.dot }} />
                        <span>{p.name.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>

                {([
                  ['Enable Chrona', settings.enabled, (v: boolean) => onUpdate({ enabled: v })],
                  ['Clean View (Alt+Z)', settings.cleanView, (v: boolean) => onUpdate({ cleanView: v })],
                  ['Show Weekends', settings.showWeekends, (v: boolean) => onUpdate({ showWeekends: v })],
                ] as const).map(([label, checked, setter]) => (
                  <div
                    key={label}
                    className={`flex items-center justify-between border-t py-2 text-xs ${isDark ? 'border-slate-800' : 'border-slate-100'}`}
                  >
                    <span>{label}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={checked}
                      aria-label={`Popup ${label}`}
                      onClick={() => setter(!checked)}
                      className={`relative h-5 w-9 rounded-full transition-colors ${isDark ? 'bg-slate-700' : 'bg-slate-300'}`}
                      style={checked ? { backgroundColor: accent } : undefined}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                          checked ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    onOpenStudio();
                    onClose();
                  }}
                  className="mt-2.5 w-full rounded-lg py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                  style={{ backgroundColor: accent }}
                >
                  Open Chrona Studio (Alt+S)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onJumpToday();
                    onClose();
                  }}
                  className={`mt-1.5 w-full rounded-lg py-2 text-xs font-semibold transition-colors ${
                    isDark ? 'bg-slate-800 text-slate-100 hover:bg-slate-700' : 'bg-slate-100 text-slate-900 hover:bg-slate-200'
                  }`}
                >
                  Jump to Today (Alt+N)
                </button>
                <p className={`mt-2.5 text-center text-[10.5px] ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                  v{CHRONA_VERSION} · Local-first · Zero calendar data collected
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
