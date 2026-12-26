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

/** Save a value, or remove it with null. Returns false when storage cannot be written. */
export function writeStored(key: string, value: string | null): boolean {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Earlier versions saved manage tokens and response edit keys in localStorage.
 * Left on a shared PC, they could be used by the next person, so they are deleted on startup.
 * Both now live only in memory (keyring.ts).
 */
const LEGACY_KEYS = ['tsudou:hosted', 'tsudou:answered'];

export function purgeLegacyTokens(): void {
  for (const key of LEGACY_KEYS) writeStored(key, null);
}
