import { call } from '@/content/offers';

const HOUR = 3_600_000;
/** Lahore is five hours ahead of UTC all year. */
const LAHORE = 5 * HOUR;

export interface Day {
  key: string;
  label: string;
  times: { at: number; label: string }[];
}

/** Times that can be asked for, grouped by the visitor's own days. */
export function slots(now: number): Day[] {
  const days = new Map<string, Day>();
  const dayName = new Intl.DateTimeFormat('en', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  const clock = new Intl.DateTimeFormat('en', {
    hour: 'numeric',
    minute: '2-digit',
  });
  const first = new Date(now + LAHORE);
  first.setUTCHours(0, 0, 0, 0);
  for (let d = 0; d <= call.ahead; d++) {
    const midnight = first.getTime() + d * 24 * HOUR;
    const week = new Date(midnight).getUTCDay() || 7;
    if (!(call.days as readonly number[]).includes(week)) continue;
    for (let h: number = call.from; h < call.to; h++) {
      const at = midnight + h * HOUR - LAHORE;
      if (at < now + call.notice * HOUR) continue;
      const date = new Date(at);
      const key = date.toDateString();
      if (!days.has(key))
        days.set(key, { key, label: dayName.format(date), times: [] });
      days.get(key)!.times.push({ at, label: clock.format(date) });
    }
  }
  return [...days.values()].slice(0, 8);
}

/** A time written for both sides: the visitor's clock and mine. */
export function both(at: number) {
  const write = (timeZone?: string) =>
    new Intl.DateTimeFormat('en', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      hour: 'numeric',
      minute: '2-digit',
      timeZone,
    }).format(at);
  return { mine: write('Asia/Karachi'), theirs: write() };
}

export const zone = () =>
  Intl.DateTimeFormat().resolvedOptions().timeZone.replaceAll('_', ' ');
