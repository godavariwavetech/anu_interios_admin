import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

/**
 * Loads a screen's data when it opens and each time it is shown again.
 *
 * `data` stays null until the first load succeeds, so a screen shows its
 * skeleton while there is neither data nor an error. Later loads keep the old
 * data on screen. Leaving the screen does not throw away a running request.
 *
 * Pass a stable `fetcher` (module function or useCallback).
 */
export function useLoad<T>(fetcher: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const latest = useRef(0);
  const startedAt = useRef(0);
  const failed = useRef(false);

  const load = useCallback(async () => {
    const run = ++latest.current;
    startedAt.current = Date.now();
    failed.current = false;
    setError(null);
    try {
      const result = await fetcher();
      if (run === latest.current) setData(result);
    } catch (e) {
      if (run !== latest.current) return;
      failed.current = true;
      setError(e instanceof Error ? e : new Error('Something went wrong'));
    }
  }, [fetcher]);

  useFocusEffect(
    useCallback(() => {
      // A new screen can open and get the focus a moment later: one request is enough.
      if (Date.now() - startedAt.current > 500) load();
    }, [load]),
  );

  useEffect(() => {
    // In case the screen was not marked as focused yet when it opened.
    if (latest.current === 0) load();
    // Try again when the user returns to the app, e.g. after turning on mobile data.
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && failed.current) load();
    });
    return () => sub.remove();
  }, [load]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  return { data, error, load, refresh, refreshing };
}
