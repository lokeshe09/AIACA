import { useEffect, useState } from 'react';
import { openingHours } from '../data/content';

/** India is 5½ hours ahead of UTC all year round. */
const read = () => {
  const india = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  const hours = openingHours[india.getUTCDay()];
  const now = india.getUTCHours() + india.getUTCMinutes() / 60;
  const time = india.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC' });
  return { time: time.toUpperCase(), open: hours !== null && now >= hours[0] && now < hours[1] };
};

/** The time at the office, and whether someone is there. */
export const useOfficeClock = () => {
  const [clock, setClock] = useState(read);
  useEffect(() => {
    const timer = window.setInterval(() => setClock(read()), 15_000);
    return () => window.clearInterval(timer);
  }, []);
  return clock;
};
