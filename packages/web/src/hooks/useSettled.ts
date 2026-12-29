import { useEffect, useState } from 'react';

/** Resting on an opening this long is reading it, not stepping through. */
export const SETTLED_MS = 300;

/** A value once it has stopped changing; null until then. */
export function useSettled<T>(value: T, ms = SETTLED_MS): T | null {
  const [settled, setSettled] = useState<T | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return settled;
}
