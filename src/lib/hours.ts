import { useSyncExternalStore } from 'react';
import { openingHours } from '../data/content';

type Clock = { time: string; open: boolean; year: number };

/** India is 5½ hours ahead of UTC all year round. */
const read = (): Clock => {
  const india = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  const hours = openingHours[india.getUTCDay()];
  const now = india.getUTCHours() + india.getUTCMinutes() / 60;
  const time = india.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC' });
  return { time: time.toUpperCase(), open: hours !== null && now >= hours[0] && now < hours[1], year: india.getUTCFullYear() };
};

let clock: Clock | null = null;

const subscribe = (changed: () => void) => {
  const update = () => {
    clock = read();
    changed();
  };
  update();
  const timer = window.setInterval(update, 15_000);
  return () => window.clearInterval(timer);
};

/** The time at the office, and whether someone is there. Pages are written in advance, so at first it isn't known. */
export const useOfficeClock = () =>
  useSyncExternalStore(
    subscribe,
    () => (clock ??= read()),
    () => null,
  );
