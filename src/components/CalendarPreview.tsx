import React, { useEffect, useMemo, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Menu,
} from 'lucide-react';
import {
  type CalendarViewMode,
  type ChronaSettings,
  type ComputedCalendarTheme,
  rgba,
} from '../lib/chronaTheme';
import {
  type CalendarSource,
  type DemoEvent,
  addDays,
  formatHourLabel,
  formatTimeRange,
  getStartOfWeek,
  isSameDay,
} from '../lib/demoEvents';

interface CalendarPreviewProps {
  settings: ChronaSettings;
  theme: ComputedCalendarTheme;
  viewMode: CalendarViewMode;
  onChangeViewMode: (mode: CalendarViewMode) => void;
  anchorDate: Date;
  todayDate: Date;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  calendars: CalendarSource[];
  onToggleCalendar: (id: string) => void;
  events: DemoEvent[];
  onToggleStudio: () => void;
  onToggleCleanView: () => void;
  onZoomHourHeight?: (nextHeight: number) => void;
  onOpenExtension: () => void;
  selectedEvent: DemoEvent | null;
  onSelectEvent: (ev: DemoEvent | null) => void;
}

const DAY_NAMES_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const HOURS = Array.from({ length: 12 }, (_, i) => i + 8); // 8 AM .. 7 PM
const CURRENT_DECIMAL_HOUR = 11.4; // 11:24 AM indicator for clean, predictable preview

export const CalendarPreview: React.FC<CalendarPreviewProps> = ({
  settings,
  theme,
  viewMode,
  onChangeViewMode,
  anchorDate,
  todayDate,
  onPrev,
  onNext,
  onToday,
  calendars,
  onToggleCalendar,
  events,
  onToggleStudio,
  onToggleCleanView,
  onZoomHourHeight,
  onOpenExtension,
  selectedEvent,
  onSelectEvent,
}) => {
  const hourGridScrollRef = useRef<HTMLDivElement>(null);
  const accent = settings.enabled ? settings.accentColor : '#1A73E8';
  const showSidebar = !(settings.enabled && settings.cleanView);
  const weekStart = useMemo(() => getStartOfWeek(anchorDate), [anchorDate]);

  useEffect(() => {
    const el = hourGridScrollRef.current;
    if (!el || !onZoomHourHeight) return;
    const handleWheel = (e: WheelEvent) => {
      if (!settings.enabled || !settings.mouseWheelZoom || !e.altKey) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 4 : -4;
      onZoomHourHeight(Math.max(36, Math.min(120, settings.weekHourHeight + delta)));
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleWheel);
    };
  }, [onZoomHourHeight, settings.enabled, settings.mouseWheelZoom, settings.weekHourHeight, viewMode]);

  const calendarMap = useMemo(() => {
    const map = new Map<string, CalendarSource>();
    for (const cal of calendars) map.set(cal.id, cal);
    return map;
  }, [calendars]);

  const visibleWeekDays = useMemo(() => {
    if (viewMode === 'day') return [anchorDate];
    const all = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
    if (settings.enabled && !settings.showWeekends) {
      return all.filter((d) => d.getDay() !== 0 && d.getDay() !== 6);
    }
    return all;
  }, [anchorDate, settings.enabled, settings.showWeekends, viewMode, weekStart]);

  const monthCells = useMemo(() => {
    const firstOfMonth = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), 1);
    const gridStart = getStartOfWeek(firstOfMonth);
    const days = Array.from({ length: 35 }, (_, i) => addDays(gridStart, i));
    return days;
  }, [anchorDate]);

  const miniMonthCells = useMemo(() => {
    const firstOfMonth = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), 1);
    const gridStart = getStartOfWeek(firstOfMonth);
    return Array.from({ length: 35 }, (_, i) => addDays(gridStart, i));
  }, [anchorDate]);

  const monthLabel = useMemo(
    () => anchorDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    [anchorDate]
  );

  const shortMonthLabel = useMemo(
    () => anchorDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    [anchorDate]
  );

  const visibleEvents = useMemo(
    () =>
      events.filter((ev) => {
        const cal = calendarMap.get(ev.calendarId);
        return cal ? cal.visible : false;
      }),
    [calendarMap, events]
  );

  const hourHeight = settings.enabled ? settings.weekHourHeight : 56;
  const startHourBase = HOURS[0];

  const getEventCardStyle = (cal: CalendarSource, isPast: boolean): React.CSSProperties => {
    const baseColor = theme.isDark ? cal.darkColor : cal.color;
    if (!settings.enabled) {
      return {
        backgroundColor: baseColor,
        color: '#FFFFFF',
        borderRadius: '4px',
        fontSize: '12px',
        opacity: 1,
      };
    }

    const shadows: string[] = [];
    if (settings.crispRim) shadows.push('inset 0 0 0 1px rgba(255,255,255,0.28)');
    if (settings.softShadow) shadows.push('0 3px 10px rgba(15,23,42,0.18)');
    if (settings.accentBar) shadows.push(`inset 3px 0 0 ${accent}`);

    const alpha = settings.frostedGlass
      ? Math.max(theme.isDark ? 0.62 : 0.8, settings.cardOpacity - 0.04)
      : settings.cardOpacity;
    const isLightCard = false;
    const cardOpacityFinal = isPast && settings.pastEventDimming ? settings.pastEventOpacity : 1;

    return {
      backgroundColor: rgba(baseColor, alpha),
      color: isLightCard ? '#0F172A' : '#FFFFFF',
      borderRadius: `${settings.cornerRadius}px`,
      fontSize: `${settings.eventTitleSize}px`,
      backdropFilter: settings.frostedGlass ? 'blur(8px)' : undefined,
      WebkitBackdropFilter: settings.frostedGlass ? 'blur(8px)' : undefined,
      boxShadow: shadows.length > 0 ? shadows.join(', ') : undefined,
      outline: settings.outlined ? `1.5px solid ${accent}` : undefined,
      outlineOffset: settings.outlined ? '-1px' : undefined,
      opacity: cardOpacityFinal,
      fontFamily: theme.fontStack,
    };
  };

  return (
    <div
      className="relative flex flex-1 min-w-0 h-full flex-col overflow-hidden"
      style={{ fontFamily: theme.fontStack, color: theme.textPrimary }}
    >
      {/* Dynamic Canvas Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 transition-all duration-200"
        style={theme.backgroundStyle}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{ backgroundColor: theme.overlayColor }}
      />

      {/* Calendar Top Header */}
      <header
        className="relative z-20 flex h-16 shrink-0 items-center justify-between gap-2 px-3 sm:px-5 border-b"
        style={{
          backgroundColor: theme.headerBg,
          borderColor: theme.borderColor,
          backdropFilter: theme.backdropBlur,
          WebkitBackdropFilter: theme.backdropBlur,
        }}
      >
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleCleanView}
            aria-label={showSidebar ? 'Hide calendar sidebar' : 'Show calendar sidebar'}
            title="Toggle sidebar (Alt+Z)"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-black/5 dark:hover:bg-white/10"
            style={{ color: theme.textPrimary }}
          >
            <Menu className="h-5 w-5" />
          </button>

          <span
            className="hidden sm:inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white"
            style={{ backgroundColor: accent }}
            aria-hidden="true"
          >
            {todayDate.getDate()}
          </span>
          <span className="hidden md:inline text-base font-semibold tracking-tight whitespace-nowrap shrink-0">
            Calendar
          </span>

          <button
            type="button"
            onClick={onToday}
            className="ml-0 sm:ml-2 h-9 shrink-0 rounded-lg border px-3 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors hover:bg-black/5 dark:hover:bg-white/10"
            style={{ borderColor: theme.borderColor, color: theme.textPrimary }}
          >
            Today
          </button>

          <div className="hidden sm:flex items-center shrink-0">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous period"
              className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              style={{ color: theme.textMuted }}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next period"
              className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              style={{ color: theme.textMuted }}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <h1 className="text-sm sm:text-base font-semibold tracking-tight truncate">
            <span className="sm:hidden">{shortMonthLabel}</span>
            <span className="hidden sm:inline">{monthLabel}</span>
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* View Switcher */}
          <div
            className="hidden sm:flex items-center rounded-lg p-0.5 border"
            style={{ borderColor: theme.borderColor, backgroundColor: rgba(theme.isDark ? '#0F172A' : '#FFFFFF', 0.45) }}
            role="group"
            aria-label="Calendar view"
          >
            {(['day', 'week', 'month'] as CalendarViewMode[]).map((mode) => {
              const active = viewMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChangeViewMode(mode)}
                  aria-pressed={active}
                  className="h-7 rounded-md px-2.5 text-xs font-semibold capitalize whitespace-nowrap transition-colors"
                  style={
                    active
                      ? { backgroundColor: accent, color: '#FFFFFF' }
                      : { color: theme.textMuted }
                  }
                >
                  {mode}
                </button>
              );
            })}
          </div>

          {/* Inline Chrona Studio Toggle (matches the Chrome extension pill) */}
          <button
            type="button"
            onClick={onToggleStudio}
            aria-expanded={settings.panelOpen}
            aria-label="Toggle Chrona Studio"
            className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3 text-xs sm:text-sm font-semibold whitespace-nowrap transition-all"
            style={{
              backgroundColor: theme.isDark ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.96)',
              color: theme.textPrimary,
              borderColor: settings.panelOpen ? accent : theme.borderColor,
              boxShadow: settings.panelOpen ? `0 0 0 2px ${rgba(accent, 0.2)}` : undefined,
            }}
          >
            <span
              className="flex h-5 w-5 items-center justify-center rounded-md text-[11px] font-bold text-white"
              style={{ backgroundColor: accent }}
              aria-hidden="true"
            >
              C
            </span>
            <span>Chrona</span>
          </button>

          {/* Extension Download / Preview button */}
          <button
            type="button"
            onClick={onOpenExtension}
            aria-label="Get Chrome extension"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 sm:px-3 text-xs font-semibold whitespace-nowrap transition-colors hover:opacity-90"
            style={{
              backgroundColor: accent,
              borderColor: accent,
              color: '#FFFFFF',
            }}
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Extension</span>
          </button>
        </div>
      </header>

      {/* Main Content Body */}
      <div className="relative z-10 flex flex-1 min-h-0 overflow-hidden">
        {/* Collapsible Sidebar */}
        {showSidebar && (
          <aside
            aria-label="Calendars sidebar"
            className="hidden lg:flex w-56 shrink-0 flex-col border-r p-4 overflow-y-auto chrona-scroll"
            style={{
              backgroundColor: theme.sidebarBg,
              borderColor: theme.borderColor,
              backdropFilter: theme.backdropBlur,
              WebkitBackdropFilter: theme.backdropBlur,
            }}
          >
            {/* Mini Month Calendar */}
            <div className="mb-6 pt-1">
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-xs font-semibold">{monthLabel}</span>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={onPrev}
                    aria-label="Previous week"
                    className="flex h-6 w-6 items-center justify-center rounded hover:bg-black/5 dark:hover:bg-white/10"
                    style={{ color: theme.textMuted }}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={onNext}
                    aria-label="Next week"
                    className="flex h-6 w-6 items-center justify-center rounded hover:bg-black/5 dark:hover:bg-white/10"
                    style={{ color: theme.textMuted }}
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-y-1 text-center text-[11px]">
                {DAY_LETTERS.map((lbl, idx) => (
                  <span key={`${lbl}-${idx}`} className="font-medium py-0.5" style={{ color: theme.textMuted }}>
                    {lbl}
                  </span>
                ))}
                {miniMonthCells.map((day, idx) => {
                  const isTodayCell = isSameDay(day, todayDate);
                  const inCurrentMonth = day.getMonth() === anchorDate.getMonth();
                  return (
                    <span
                      key={idx}
                      className="mx-auto flex h-6 w-6 items-center justify-center rounded-full tabular-nums text-[11px]"
                      style={
                        isTodayCell
                          ? { backgroundColor: accent, color: '#FFFFFF', fontWeight: 700 }
                          : { color: inCurrentMonth ? theme.textPrimary : theme.textMuted, opacity: inCurrentMonth ? 1 : 0.5 }
                      }
                    >
                      {day.getDate()}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Calendars List */}
            <div>
              <h2 className="mb-2 px-1 text-xs font-semibold" style={{ color: theme.textMuted }}>
                My calendars
              </h2>
              <ul className="space-y-1">
                {calendars.map((cal) => {
                  const cColor = theme.isDark ? cal.darkColor : cal.color;
                  return (
                    <li key={cal.id}>
                      <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] transition-colors hover:bg-black/5 dark:hover:bg-white/5">
                        <input
                          type="checkbox"
                          checked={cal.visible}
                          onChange={() => onToggleCalendar(cal.id)}
                          className="h-4 w-4 rounded cursor-pointer"
                          style={{ accentColor: cColor }}
                        />
                        <span className="truncate font-medium">{cal.name}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>
        )}

        {/* Calendar Grid Area */}
        <main
          className="flex-1 min-w-0 flex flex-col overflow-hidden"
          style={{ backgroundColor: theme.gridBg }}
          aria-label="Google Calendar live preview"
        >
          {/* Compact Mobile View Switcher */}
          <div
            className="flex sm:hidden items-center justify-between gap-2 px-3 py-1.5 border-b"
            style={{ borderColor: theme.borderColor, backgroundColor: theme.headerBg }}
          >
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous period mobile"
                className="flex h-7 w-7 items-center justify-center rounded-md"
                style={{ color: theme.textMuted }}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Next period mobile"
                className="flex h-7 w-7 items-center justify-center rounded-md"
                style={{ color: theme.textMuted }}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div
              className="flex items-center rounded-lg p-0.5 border"
              style={{ borderColor: theme.borderColor }}
              role="group"
              aria-label="Mobile calendar view"
            >
              {(['day', 'week', 'month'] as CalendarViewMode[]).map((mode) => {
                const active = viewMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onChangeViewMode(mode)}
                    aria-pressed={active}
                    className="h-6 rounded-md px-2.5 text-[11px] font-semibold capitalize whitespace-nowrap"
                    style={
                      active
                        ? { backgroundColor: accent, color: '#FFFFFF' }
                        : { color: theme.textMuted }
                    }
                  >
                    {mode}
                  </button>
                );
              })}
            </div>
          </div>

          {viewMode === 'month' ? (
            <div className="flex flex-1 flex-col min-h-0 overflow-y-auto chrona-scroll">
              <div
                className="grid shrink-0 border-b text-center text-xs font-semibold"
                style={{
                  gridTemplateColumns: `repeat(${settings.enabled && !settings.showWeekends ? 5 : 7}, minmax(0, 1fr))`,
                  borderColor: theme.borderColor,
                }}
              >
                {DAY_NAMES_SHORT.filter((_, i) =>
                  !(settings.enabled && !settings.showWeekends) || (i !== 0 && i !== 6)
                ).map((d) => (
                  <div key={d} className="py-2.5" style={{ color: theme.textMuted }}>
                    {d}
                  </div>
                ))}
              </div>
              <div
                className="grid flex-1 auto-rows-fr"
                style={{
                  gridTemplateColumns: `repeat(${settings.enabled && !settings.showWeekends ? 5 : 7}, minmax(0, 1fr))`,
                }}
              >
                {monthCells
                  .filter((d) => !(settings.enabled && !settings.showWeekends) || (d.getDay() !== 0 && d.getDay() !== 6))
                  .map((day, idx) => {
                    const isWeekend = day.getDay() === 0 || day.getDay() === 6;
                    const isTodayCell = isSameDay(day, todayDate);
                    const dayEvts = visibleEvents.filter((ev) => ev.dayOffset === day.getDay()).slice(0, 2);
                    return (
                      <div
                        key={idx}
                        className="min-h-[96px] border-b border-r p-1.5"
                        style={{
                          borderColor: theme.borderColor,
                          backgroundColor: isWeekend ? theme.weekendBg : undefined,
                        }}
                      >
                        <div className="mb-1 flex justify-end">
                          <span
                            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-xs tabular-nums font-medium"
                            style={
                              isTodayCell
                                ? { backgroundColor: accent, color: '#FFFFFF', fontWeight: 700 }
                                : { color: day.getMonth() === anchorDate.getMonth() ? theme.textPrimary : theme.textMuted }
                            }
                          >
                            {day.getDate()}
                          </span>
                        </div>
                        <div className="space-y-1">
                          {dayEvts.map((ev) => {
                            const cal = calendarMap.get(ev.calendarId);
                            if (!cal) return null;
                            return (
                              <button
                                key={ev.id}
                                type="button"
                                onClick={() => onSelectEvent(ev)}
                                className="block w-full truncate px-1.5 py-0.5 text-left font-medium transition-opacity hover:opacity-90"
                                style={getEventCardStyle(cal, false)}
                              >
                                {ev.title}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
              {/* Day Column Headers */}
              <div className="flex shrink-0 border-b" style={{ borderColor: theme.borderColor }}>
                <div className="w-14 sm:w-16 shrink-0" />
                <div
                  className="grid flex-1 min-w-0"
                  style={{ gridTemplateColumns: `repeat(${visibleWeekDays.length}, minmax(0, 1fr))` }}
                >
                  {visibleWeekDays.map((day, idx) => {
                    const isWeekend = day.getDay() === 0 || day.getDay() === 6;
                    const isTodayCol = isSameDay(day, todayDate);
                    return (
                      <div
                        key={idx}
                        className="flex flex-col items-center justify-center py-2.5 border-l"
                        style={{
                          borderColor: theme.borderColor,
                          backgroundColor: isWeekend ? theme.weekendBg : undefined,
                        }}
                      >
                        <span
                          className="text-[11px] font-semibold uppercase tracking-wide"
                          style={{ color: isTodayCol ? accent : theme.textMuted }}
                        >
                          {DAY_NAMES_SHORT[day.getDay()]}
                        </span>
                        <span
                          className="mt-1 inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold tabular-nums"
                          style={
                            isTodayCol
                              ? { backgroundColor: accent, color: '#FFFFFF' }
                              : { color: theme.textPrimary }
                          }
                        >
                          {day.getDate()}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Scrollable Hour Grid */}
              <div
                ref={hourGridScrollRef}
                className="flex-1 min-h-0 overflow-y-auto chrona-scroll"
              >
                <div className="flex relative" style={{ height: `${HOURS.length * hourHeight}px` }}>
                  {/* Time Axis */}
                  <div className="w-14 sm:w-16 shrink-0 select-none">
                    {HOURS.map((h) => (
                      <div
                        key={h}
                        className="relative pr-2 text-right text-[11px] tabular-nums"
                        style={{ height: `${hourHeight}px`, color: theme.textMuted }}
                      >
                        <span className={`relative ${h === startHourBase ? 'top-0.5' : '-top-2'}`}>
                          {formatHourLabel(h)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Day Columns */}
                  <div
                    className="grid flex-1 min-w-0 relative"
                    style={{ gridTemplateColumns: `repeat(${visibleWeekDays.length}, minmax(0, 1fr))` }}
                    data-testid="calendar-grid"
                    data-hour-height={hourHeight}
                    data-columns={visibleWeekDays.length}
                    data-grid-line-opacity={settings.gridLineOpacity}
                    data-clean-view={settings.cleanView}
                  >
                    {visibleWeekDays.map((day, colIdx) => {
                      const dayOfWeek = day.getDay();
                      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
                      const isTodayCol = isSameDay(day, todayDate);
                      const colEvents = visibleEvents.filter((ev) => ev.dayOffset === dayOfWeek);
                      const nowTop = (CURRENT_DECIMAL_HOUR - startHourBase) * hourHeight;

                      return (
                        <div
                          key={colIdx}
                          className="relative border-l"
                          style={{
                            borderColor: theme.borderColor,
                            backgroundColor: isWeekend ? theme.weekendBg : undefined,
                          }}
                        >
                          {/* Hour Lines */}
                          {HOURS.map((h) => (
                            <div
                              key={h}
                              className="border-b"
                              style={{ height: `${hourHeight}px`, borderColor: theme.borderColor }}
                            />
                          ))}

                          {/* Events */}
                          {colEvents.map((ev) => {
                            const cal = calendarMap.get(ev.calendarId);
                            if (!cal) return null;
                            const top = (ev.startHour - startHourBase) * hourHeight + 1;
                            const height = Math.max(24, ev.durationHours * hourHeight - 3);
                            const isPast =
                              day < new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate()) ||
                              (isTodayCol && ev.startHour + ev.durationHours <= CURRENT_DECIMAL_HOUR);

                            return (
                              <button
                                key={ev.id}
                                type="button"
                                onClick={() => onSelectEvent(selectedEvent?.id === ev.id ? null : ev)}
                                className="absolute left-1 right-1 z-10 flex flex-col overflow-hidden px-2 py-1 text-left transition-transform duration-150 hover:z-20 hover:brightness-105 focus-visible:outline-2"
                                style={{
                                  top: `${top}px`,
                                  height: `${height}px`,
                                  ...getEventCardStyle(cal, isPast),
                                }}
                                data-testid={`event-chip-${ev.id}`}
                              >
                                <span className="font-semibold leading-tight truncate">{ev.title}</span>
                                {height >= 38 && (
                                  <span className="text-[10.5px] opacity-90 truncate tabular-nums">
                                    {formatTimeRange(ev.startHour, ev.durationHours)}
                                  </span>
                                )}
                                {height >= 58 && ev.location && (
                                  <span className="text-[10.5px] opacity-80 truncate">{ev.location}</span>
                                )}
                              </button>
                            );
                          })}

                          {/* Current Time Indicator */}
                          {isTodayCol && nowTop >= 0 && nowTop <= HOURS.length * hourHeight && (
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute left-0 right-0 z-20 flex items-center"
                              style={{ top: `${nowTop}px` }}
                            >
                              <span
                                className="h-2.5 w-2.5 -ml-1.5 rounded-full shrink-0"
                                style={{
                                  backgroundColor: settings.enabled ? settings.currentTimeColor : '#EA4335',
                                }}
                              />
                              <div
                                className="flex-1"
                                style={{
                                  borderTopWidth: `${settings.enabled ? settings.currentTimeThickness : 2}px`,
                                  borderTopStyle: 'solid',
                                  borderTopColor: settings.enabled ? settings.currentTimeColor : '#EA4335',
                                  boxShadow:
                                    settings.enabled && settings.currentTimeGlow
                                      ? `0 0 8px ${rgba(settings.currentTimeColor, 0.55)}`
                                      : 'none',
                                }}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Selected Event Popover */}
      {selectedEvent && (
        <div
          role="dialog"
          aria-label="Event details"
          className="absolute bottom-4 left-4 z-30 w-72 rounded-xl border p-4 shadow-lg"
          style={{
            backgroundColor: theme.isDark ? '#0F172A' : '#FFFFFF',
            borderColor: theme.borderColor,
            color: theme.textPrimary,
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-semibold leading-snug">{selectedEvent.title}</h3>
            <button
              type="button"
              onClick={() => onSelectEvent(null)}
              aria-label="Close event details"
              className="rounded px-1.5 text-sm hover:bg-black/5 dark:hover:bg-white/10"
              style={{ color: theme.textMuted }}
            >
              ×
            </button>
          </div>
          <p className="mt-1 text-xs tabular-nums" style={{ color: theme.textMuted }}>
            {DAY_NAMES_SHORT[selectedEvent.dayOffset]} · {formatTimeRange(selectedEvent.startHour, selectedEvent.durationHours)}
          </p>
          {selectedEvent.location && (
            <p className="mt-1 text-xs" style={{ color: theme.textMuted }}>
              {selectedEvent.location}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
