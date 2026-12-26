import { useCallback, useSyncExternalStore } from 'react';

/** Tailwind's `sm` breakpoint: wider than phones, so the map and the list fit together. */
export const SM_MEDIA_QUERY = '(min-width: 40rem)';
/** Tailwind's `lg` breakpoint: wide enough to show the list beside the map. */
export const LG_MEDIA_QUERY = '(min-width: 64rem)';

export function useMediaQuery(query: string, serverValue = false): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mediaQueryList = window.matchMedia(query);
      mediaQueryList.addEventListener('change', onChange);
      return () => mediaQueryList.removeEventListener('change', onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

/** phone: one tab at a time / tablet: map and list stacked / wide: the list beside the map. */
export type ScreenSize = 'phone' | 'tablet' | 'wide';

export function useScreenSize(): ScreenSize {
  const isSm = useMediaQuery(SM_MEDIA_QUERY, true);
  const isLg = useMediaQuery(LG_MEDIA_QUERY);
  if (isLg) {
    return 'wide';
  }
  return isSm ? 'tablet' : 'phone';
}
