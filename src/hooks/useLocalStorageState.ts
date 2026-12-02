import { useEffect, useState } from "react";

function read<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored === null ? fallback : (JSON.parse(stored) as T);
  } catch {
    // Unavailable storage or a value that is not JSON: start from the fallback
    return fallback;
  }
}

/** State mirrored to localStorage under `key`. */
export function useLocalStorageState<T>(initialState: T, key: string) {
  const [value, setValue] = useState<T>(() => read(key, initialState));

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage full or blocked: keep the in-memory value
    }
  }, [value, key]);

  return [value, setValue] as const;
}
