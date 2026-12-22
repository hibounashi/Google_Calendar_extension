export interface CalendarSource {
  id: string;
  name: string;
  color: string;
  darkColor: string;
  visible: boolean;
}

export interface DemoEvent {
  id: string;
  calendarId: string;
  title: string;
  dayOffset: number; // 0 = Sunday .. 6 = Saturday in the displayed week
  startHour: number; // decimal hour, e.g. 9.5 = 9:30
  durationHours: number;
  location?: string;
}

export const INITIAL_CALENDARS: CalendarSource[] = [
  { id: 'work', name: 'Product Work', color: '#0F766E', darkColor: '#14B8A6', visible: true },
  { id: 'team', name: 'Design & Sync', color: '#2563EB', darkColor: '#60A5FA', visible: true },
  { id: 'personal', name: 'Personal', color: '#7C3AED', darkColor: '#A78BFA', visible: true },
  { id: 'focus', name: 'Focus Blocks', color: '#B45309', darkColor: '#F59E0B', visible: true },
];

export const DEMO_EVENTS: DemoEvent[] = [
  { id: 'e1', calendarId: 'personal', title: 'Morning walk', dayOffset: 0, startHour: 9, durationHours: 1.5, location: 'Riverfront Trail' },
  { id: 'e2', calendarId: 'personal', title: 'Sunday brunch', dayOffset: 0, startHour: 11.5, durationHours: 1.5, location: 'Corner Bakery' },

  { id: 'e3', calendarId: 'team', title: 'Weekly kickoff', dayOffset: 1, startHour: 9.5, durationHours: 1, location: 'Meet' },
  { id: 'e4', calendarId: 'focus', title: 'Deep work: roadmap', dayOffset: 1, startHour: 11, durationHours: 2 },
  { id: 'e5', calendarId: 'work', title: 'Design critique', dayOffset: 1, startHour: 14, durationHours: 1, location: 'Studio B' },
  { id: 'e6', calendarId: 'personal', title: 'Pilates class', dayOffset: 1, startHour: 17, durationHours: 1 },

  { id: 'e7', calendarId: 'work', title: 'User interviews', dayOffset: 2, startHour: 9, durationHours: 1.5, location: 'Meet' },
  { id: 'e8', calendarId: 'team', title: 'Sync with Hannah', dayOffset: 2, startHour: 11.5, durationHours: 0.75 },
  { id: 'e9', calendarId: 'focus', title: 'Write release notes', dayOffset: 2, startHour: 13.5, durationHours: 1.5 },
  { id: 'e10', calendarId: 'work', title: 'QA walkthrough', dayOffset: 2, startHour: 16, durationHours: 1 },

  { id: 'e11', calendarId: 'focus', title: 'No-meeting focus', dayOffset: 3, startHour: 9, durationHours: 2.5 },
  { id: 'e12', calendarId: 'personal', title: 'Lunch with Alex', dayOffset: 3, startHour: 12.5, durationHours: 1, location: 'Harbor Cafe' },
  { id: 'e13', calendarId: 'team', title: 'Sprint check-in', dayOffset: 3, startHour: 14.5, durationHours: 1 },

  { id: 'e14', calendarId: 'work', title: 'Ship v1.4 review', dayOffset: 4, startHour: 10, durationHours: 1.25, location: 'Meet' },
  { id: 'e15', calendarId: 'personal', title: 'Dentist appointment', dayOffset: 4, startHour: 13, durationHours: 1 },
  { id: 'e16', calendarId: 'team', title: 'Customer demo', dayOffset: 4, startHour: 15, durationHours: 1, location: 'Main Room' },

  { id: 'e17', calendarId: 'focus', title: 'Tidy inbox & tasks', dayOffset: 5, startHour: 9.5, durationHours: 1 },
  { id: 'e18', calendarId: 'team', title: 'Friday demo hour', dayOffset: 5, startHour: 11, durationHours: 1 },
  { id: 'e19', calendarId: 'work', title: 'Plan next week', dayOffset: 5, startHour: 14, durationHours: 1.5 },

  { id: 'e20', calendarId: 'personal', title: 'Farmers market', dayOffset: 6, startHour: 10, durationHours: 1.5 },
  { id: 'e21', calendarId: 'personal', title: 'Dinner at Noor', dayOffset: 6, startHour: 18, durationHours: 1.5 },
];

export function formatHourLabel(hour: number): string {
  if (hour === 0) return '12 AM';
  if (hour === 12) return '12 PM';
  return hour < 12 ? `${hour} AM` : `${hour - 12} PM`;
}

export function formatTimeRange(startHour: number, durationHours: number): string {
  const fmt = (h: number) => {
    const whole = Math.floor(h);
    const mins = Math.round((h - whole) * 60);
    const suffix = whole < 12 ? 'a' : 'p';
    const h12 = whole % 12 === 0 ? 12 : whole % 12;
    return mins === 0 ? `${h12}${suffix}` : `${h12}:${String(mins).padStart(2, '0')}${suffix}`;
  };
  return `${fmt(startHour)} – ${fmt(startHour + durationHours)}`;
}

export function getStartOfWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() - d.getDay());
  return d;
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  d.setDate(d.getDate() + days);
  return d;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
