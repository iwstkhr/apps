// @vitest-environment happy-dom

import { afterEach, describe, expect, it, vi } from 'vitest';
import { readStored, writeStored } from '~/lib/storage';

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('readStored / writeStored', () => {
  it('saves a value and reads it back', () => {
    expect(readStored('todo:test')).toBeNull();
    expect(writeStored('todo:test', 'value')).toBe(true);
    expect(readStored('todo:test')).toBe('value');
  });

  it('does not throw when storage is unavailable, and reports the failed write', () => {
    const blocked = () => {
      throw new Error('blocked');
    };
    vi.spyOn(localStorage, 'getItem').mockImplementation(blocked);
    vi.spyOn(localStorage, 'setItem').mockImplementation(blocked);
    expect(readStored('todo:test')).toBeNull();
    expect(writeStored('todo:test', 'value')).toBe(false);
  });
});
