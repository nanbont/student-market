import { useEffect, useState } from 'react';

export function useSecondsUntil(timestamp) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!timestamp) return 0;
  return Math.max(0, Math.ceil((new Date(timestamp).getTime() - now) / 1000));
}

export const formatMinutesSeconds = (totalSeconds) =>
  `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, '0')}`;
