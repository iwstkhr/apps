// @vitest-environment happy-dom

import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LG_MEDIA_QUERY, SM_MEDIA_QUERY, useScreenSize } from '~/hooks/use-media-query';

function stubMatchingQueries(...queries: string[]) {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query) =>
      ({
        matches: queries.includes(query),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }) as unknown as MediaQueryList,
  );
}

describe('useScreenSize', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    { expected: 'phone', queries: [] },
    { expected: 'tablet', queries: [SM_MEDIA_QUERY] },
    { expected: 'wide', queries: [SM_MEDIA_QUERY, LG_MEDIA_QUERY] },
  ])('returns $expected for its breakpoints', ({ expected, queries }) => {
    stubMatchingQueries(...queries);

    const { result } = renderHook(() => useScreenSize());

    expect(result.current).toBe(expected);
  });
});
