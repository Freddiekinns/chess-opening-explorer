import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

/**
 * Answers kept for the visit, each asked for once however many want it. A
 * failure isn't kept, so the next to ask asks again.
 */
export function answerCache<T>(ask: (key: string) => Promise<T>) {
  const answers = new Map<string, T>();
  const inFlight = new Map<string, Promise<T>>();
  const listeners = new Set<() => void>();

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  };
  const get = (key: string): T | undefined => answers.get(key);
  const set = (key: string, answer: T) => {
    answers.set(key, answer);
    listeners.forEach((listener) => listener());
  };

  function fetchAnswer(key: string): Promise<T> {
    const known = answers.get(key);
    if (known !== undefined) return Promise.resolve(known);
    const running = inFlight.get(key);
    if (running) return running;
    const request = ask(key)
      .then((answer) => {
        set(key, answer);
        return answer;
      })
      .finally(() => inFlight.delete(key));
    inFlight.set(key, request);
    return request;
  }

  /** The answer once it is here. Read through a store, so one that lands between
   *  the render and the effect still draws: it used to leave "Loading…" up. */
  function useAnswer(key: string | null) {
    const read = () => (key === null ? undefined : answers.get(key));
    const answer = useSyncExternalStore(subscribe, read, read);
    const [failedKey, setFailedKey] = useState<string | null>(null);
    const load = useCallback(() => {
      if (key === null) return;
      let live = true;
      setFailedKey(null);
      fetchAnswer(key).catch(() => live && setFailedKey(key));
      return () => {
        live = false;
      };
    }, [key]);
    useEffect(load, [load]);
    return {
      answer,
      failed: answer === undefined && key !== null && failedKey === key,
      retry: load as () => void,
    };
  }

  return { get, set, fetch: fetchAnswer, useAnswer };
}
