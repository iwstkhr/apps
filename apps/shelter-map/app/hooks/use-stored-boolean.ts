import { useCallback, useEffect, useState } from 'react';

function readStoredBoolean(key: string): boolean | null {
  try {
    const value = window.localStorage.getItem(key);
    return value === null ? null : value === 'true';
  } catch {
    return null;
  }
}

function storeBoolean(key: string, value: boolean): void {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // Storage can be unavailable (private mode, blocked site data); the default applies next time.
  }
}

/** A boolean kept in localStorage; null until it is read, or when nothing is stored. */
export function useStoredBoolean(key: string): [boolean | null, (value: boolean) => void] {
  const [value, setValue] = useState<boolean | null>(null);

  useEffect(() => {
    setValue(readStoredBoolean(key));
  }, [key]);

  const updateValue = useCallback(
    (nextValue: boolean) => {
      setValue(nextValue);
      storeBoolean(key, nextValue);
    },
    [key],
  );

  return [value, updateValue];
}
