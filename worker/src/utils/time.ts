// The panel takes schedule times as Italian wall-clock time, so the cron
// compares them in that zone, daylight saving included.
const ZONE = 'Europe/Rome';

const format = new Intl.DateTimeFormat('en-GB', {
  timeZone: ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export interface LocalTime {
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  day: number; // 0 = Sunday
}

export function romeTime(instant: Date): LocalTime {
  const part = Object.fromEntries(format.formatToParts(instant).map((p) => [p.type, p.value]));
  const date = `${part.year}-${part.month}-${part.day}`;
  return { date, time: `${part.hour}:${part.minute}`, day: new Date(`${date}T00:00:00Z`).getUTCDay() };
}
