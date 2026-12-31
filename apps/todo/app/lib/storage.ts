/**
 * localStorage access that never throws. Storage can be unavailable (private browsing, blocked by settings),
 * and the app has to keep working without it.
 */

/** The saved value, or null when nothing is saved or storage cannot be read. */
export function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Save a value. Returns false when storage cannot be written. */
export function writeStored(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
