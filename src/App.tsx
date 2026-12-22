import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CalendarPreview } from './components/CalendarPreview';
import { ExtensionModal } from './components/ExtensionModal';
import { StudioPanel } from './components/StudioPanel';
import {
  type CalendarViewMode,
  type ChronaSettings,
  DEFAULT_SETTINGS,
  computeCalendarTheme,
  sanitizeSettings,
} from './lib/chronaTheme';
import {
  DEMO_EVENTS,
  type DemoEvent,
  INITIAL_CALENDARS,
  addDays,
} from './lib/demoEvents';

const STORAGE_KEY = 'chronaStudioSettings_v1';

function loadInitialSettings(): ChronaSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<ChronaSettings>;
    return sanitizeSettings(parsed);
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export default function App() {
  const [settings, setSettings] = useState<ChronaSettings>(() => loadInitialSettings());
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const todayDate = useMemo(() => new Date(), []);
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());
  const [viewMode, setViewMode] = useState<CalendarViewMode>('week');
  const [calendars, setCalendars] = useState(INITIAL_CALENDARS);
  const [selectedEvent, setSelectedEvent] = useState<DemoEvent | null>(null);
  const [extensionModalOpen, setExtensionModalOpen] = useState(false);

  const [undoSnapshot, setUndoSnapshot] = useState<ChronaSettings | null>(null);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  // Respect mobile viewport on initial load so calendar is readable right away
  useEffect(() => {
    if (window.innerWidth < 768) {
      setSettings((prev) => ({ ...prev, panelOpen: false }));
    }
    if (window.innerWidth < 640) {
      setViewMode('day');
    }
  }, []);

  // Track system dark-mode preference (with fallback for older browsers)
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    if (mq.addEventListener) {
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
    mq.addListener(handler);
    return () => mq.removeListener(handler);
  }, []);

  const theme = useMemo(
    () => computeCalendarTheme(settings, systemPrefersDark),
    [settings, systemPrefersDark]
  );

  // Keep <html> .dark class synchronized with computed theme
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme.isDark);
  }, [theme.isDark]);

  // Persist settings safely (handles quota exceeded if user uploads huge image)
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      if (storageWarning) setStorageWarning(null);
    } catch {
      setStorageWarning('Browser storage is full. Try removing or using a smaller photo.');
    }
  }, [settings, storageWarning]);

  const updateSettings = useCallback((patch: Partial<ChronaSettings>) => {
    setSettings((prev) => sanitizeSettings({ ...prev, ...patch }));
  }, []);

  const handleResetAll = useCallback(() => {
    setUndoSnapshot(settings);
    setSettings({ ...DEFAULT_SETTINGS, panelOpen: true });
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    undoTimerRef.current = window.setTimeout(() => setUndoSnapshot(null), 7000);
  }, [settings]);

  const handleUndoReset = useCallback(() => {
    if (!undoSnapshot) return;
    setSettings(undoSnapshot);
    setUndoSnapshot(null);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
  }, [undoSnapshot]);

  const handleJumpToday = useCallback(() => {
    setAnchorDate(new Date());
  }, []);

  const handlePrev = useCallback(() => {
    setAnchorDate((d) => {
      if (viewMode === 'day') return addDays(d, -1);
      if (viewMode === 'month') return new Date(d.getFullYear(), d.getMonth() - 1, 1);
      return addDays(d, -7);
    });
  }, [viewMode]);

  const handleNext = useCallback(() => {
    setAnchorDate((d) => {
      if (viewMode === 'day') return addDays(d, 1);
      if (viewMode === 'month') return new Date(d.getFullYear(), d.getMonth() + 1, 1);
      return addDays(d, 7);
    });
  }, [viewMode]);

  const handleToggleCalendar = useCallback((id: string) => {
    setCalendars((prev) =>
      prev.map((c) => (c.id === id ? { ...c, visible: !c.visible } : c))
    );
  }, []);

  // Global keyboard shortcuts matching the Chrome extension
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape') {
        if (extensionModalOpen) {
          setExtensionModalOpen(false);
        } else if (selectedEvent) {
          setSelectedEvent(null);
        } else if (settings.panelOpen) {
          updateSettings({ panelOpen: false });
        }
        return;
      }

      if (e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        updateSettings({ panelOpen: !settings.panelOpen });
      } else if (e.altKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        updateSettings({ cleanView: !settings.cleanView });
      } else if (e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleJumpToday();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [extensionModalOpen, handleJumpToday, selectedEvent, settings.cleanView, settings.panelOpen, updateSettings]);

  // Clean up undo timer on unmount
  useEffect(() => {
    return () => {
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    };
  }, []);

  const panelNode = settings.panelOpen ? (
    <>
      {/* Mobile backdrop */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-30 bg-slate-950/35 sm:hidden"
        onClick={() => updateSettings({ panelOpen: false })}
      />
      <div
        className={`fixed inset-y-0 right-0 z-40 w-[min(348px,92vw)] sm:static sm:z-auto sm:w-auto sm:h-full ${
          settings.panelDock === 'left' ? 'left-0 right-auto sm:order-first' : 'sm:order-last'
        }`}
      >
        <StudioPanel
          settings={settings}
          isDark={theme.isDark}
          onUpdate={updateSettings}
          onResetAll={handleResetAll}
          onJumpToday={handleJumpToday}
          onClose={() => updateSettings({ panelOpen: false })}
        />
      </div>
    </>
  ) : null;

  return (
    <div
      className="relative flex h-screen w-screen overflow-hidden"
      data-theme={theme.isDark ? 'dark' : 'light'}
    >
      <CalendarPreview
        settings={settings}
        theme={theme}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        anchorDate={anchorDate}
        todayDate={todayDate}
        onPrev={handlePrev}
        onNext={handleNext}
        onToday={handleJumpToday}
        calendars={calendars}
        onToggleCalendar={handleToggleCalendar}
        events={DEMO_EVENTS}
        onToggleStudio={() => updateSettings({ panelOpen: !settings.panelOpen })}
        onToggleCleanView={() => updateSettings({ cleanView: !settings.cleanView })}
        onZoomHourHeight={(nextHeight) => updateSettings({ weekHourHeight: nextHeight })}
        onOpenExtension={() => setExtensionModalOpen(true)}
        selectedEvent={selectedEvent}
        onSelectEvent={setSelectedEvent}
      />

      {panelNode}

      {/* Inline Storage Warning */}
      {storageWarning && (
        <div
          role="alert"
          className="fixed bottom-4 left-4 z-50 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900 shadow-lg"
        >
          {storageWarning}
        </div>
      )}

      {/* Undo Reset Toast */}
      {undoSnapshot && (
        <div
          role="status"
          className={`fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-xl border px-4 py-2.5 text-xs font-medium shadow-lg ${
            theme.isDark
              ? 'border-slate-700 bg-slate-900 text-slate-100'
              : 'border-slate-200 bg-white text-slate-900'
          }`}
        >
          <span>Settings reset to default.</span>
          <button
            type="button"
            onClick={handleUndoReset}
            className="font-semibold hover:underline"
            style={{ color: settings.accentColor }}
          >
            Undo
          </button>
        </div>
      )}

      <ExtensionModal
        open={extensionModalOpen}
        onClose={() => setExtensionModalOpen(false)}
        settings={settings}
        isDark={theme.isDark}
        onUpdate={updateSettings}
        onJumpToday={handleJumpToday}
        onOpenStudio={() => updateSettings({ panelOpen: true })}
      />
    </div>
  );
}
