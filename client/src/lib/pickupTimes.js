export const PICKUP_HOURS = [10, 12, 14, 16, 18];
export const MIN_LEAD_MS = 30 * 60 * 1000;

export function pickupDays(count = 3) {
  const days = [];
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  for (let offset = 0; offset < count; offset += 1) {
    const day = new Date(start);
    day.setDate(start.getDate() + offset);
    days.push(day);
  }
  return days;
}

export function pickupDate(day, hour) {
  const date = new Date(day);
  date.setHours(hour, 0, 0, 0);
  return date;
}

export function dayLabel(date, t, language) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((new Date(date).setHours(0, 0, 0, 0) - today) / 86400000);
  if (diff === 0) return t('home.today');
  if (diff === 1) return t('home.tomorrow');
  return new Date(date).toLocaleDateString(language, { weekday: 'short' });
}

export function whenLabel(value, t, language) {
  const date = new Date(value);
  const time = date.toLocaleTimeString(language, {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((new Date(date).setHours(0, 0, 0, 0) - today) / 86400000);
  if (diff === 0 || diff === 1) return `${dayLabel(date, t, language)}, ${time}`;
  return `${date.toLocaleDateString(language, { weekday: 'short', day: 'numeric', month: 'short' })}, ${time}`;
}

export function calendarFile({ title, start, minutes = 30, location }) {
  const stamp = (date) =>
    date
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d{3}/, '');
  const begin = new Date(start);
  const end = new Date(begin.getTime() + minutes * 60 * 1000);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Student Marketplace//EN',
    'BEGIN:VEVENT',
    `UID:${stamp(begin)}-${Math.random().toString(36).slice(2)}@student-marketplace`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(begin)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${title}`,
    location ? `LOCATION:${location}` : null,
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean);
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'pickup.ics';
  link.click();
  URL.revokeObjectURL(link.href);
}
