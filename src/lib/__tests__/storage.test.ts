import { describe, it, expect } from 'vitest';
import { readJsonStorage, writeJsonStorage } from '../storage';

function createMemoryStorage(initial: Record<string, string> = {}): Storage {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, value);
    }
  };
}

describe('storage helpers', () => {
  it('reads and parses valid JSON and falls back across multiple keys', () => {
    const storage = createMemoryStorage({ legacy_key: JSON.stringify([1, 2, 3]) });
    expect(readJsonStorage(['new_key', 'legacy_key'], [], storage)).toEqual([1, 2, 3]);
  });

  it('returns fallback when JSON is malformed without throwing', () => {
    const storage = createMemoryStorage({ bad_key: '{invalid-json' });
    expect(readJsonStorage('bad_key', { ok: false }, storage)).toEqual({ ok: false });
  });

  it('writes JSON safely and ignores storage quota errors', () => {
    const throwingStorage = {
      ...createMemoryStorage(),
      setItem: () => {
        throw new Error('QuotaExceededError');
      }
    };
    expect(() => writeJsonStorage('k', { a: 1 }, throwingStorage)).not.toThrow();

    const normalStorage = createMemoryStorage();
    writeJsonStorage('k', { a: 1 }, normalStorage);
    expect(readJsonStorage('k', null, normalStorage)).toEqual({ a: 1 });
  });
});
