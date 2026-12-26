// @vitest-environment happy-dom

import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useStoredBoolean } from '~/hooks/use-stored-boolean';

const KEY = 'test:flag';

describe('useStoredBoolean', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    window.localStorage.clear();
  });

  it('is null until a value is stored', () => {
    const { result } = renderHook(() => useStoredBoolean(KEY));

    expect(result.current[0]).toBeNull();
  });

  it('stores a value and restores it on the next mount', () => {
    const { result, unmount } = renderHook(() => useStoredBoolean(KEY));

    act(() => result.current[1](false));
    expect(result.current[0]).toBe(false);
    expect(window.localStorage.getItem(KEY)).toBe('false');
    unmount();

    const { result: restored } = renderHook(() => useStoredBoolean(KEY));
    expect(restored.current[0]).toBe(false);
  });

  it('still updates the value when storage is unavailable', () => {
    const unavailable = () => {
      throw new Error('storage is blocked');
    };
    vi.stubGlobal('localStorage', { getItem: unavailable, setItem: unavailable, clear: vi.fn() });
    const { result } = renderHook(() => useStoredBoolean(KEY));
    expect(result.current[0]).toBeNull();

    act(() => result.current[1](true));

    expect(result.current[0]).toBe(true);
  });
});
