/**
 * Safely read and parse JSON from Web Storage (localStorage / sessionStorage).
 * Returns `fallback` if running in SSR, if storage is inaccessible, or if JSON is malformed.
 */
export function readJsonStorage<T>(
  keys: string | string[],
  fallback: T,
  storage: Storage | undefined = typeof window !== 'undefined' ? window.localStorage : undefined
): T {
  if (!storage) return fallback;
  const keyList = Array.isArray(keys) ? keys : [keys];
  for (const key of keyList) {
    try {
      const raw = storage.getItem(key);
      if (raw !== null) {
        return JSON.parse(raw) as T;
      }
    } catch {
      // Ignore malformed JSON or restricted storage access
    }
  }
  return fallback;
}

/**
 * Safely serialize and write JSON to Web Storage.
 */
export function writeJsonStorage<T>(
  key: string,
  value: T,
  storage: Storage | undefined = typeof window !== 'undefined' ? window.localStorage : undefined
): void {
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota exceeded or restricted storage errors
  }
}
