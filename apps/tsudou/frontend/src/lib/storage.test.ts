import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { purgeLegacyTokens, readStored, writeStored } from './storage';

const blocked = () => {
  throw new Error('Blocked');
};

describe('storage', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('値を保存して読み出し、null で消す', () => {
    expect(readStored('key')).toBeNull();
    expect(writeStored('key', 'value')).toBe(true);
    expect(readStored('key')).toBe('value');
    expect(writeStored('key', null)).toBe(true);
    expect(localStorage.length).toBe(0);
  });

  it('ストレージが使えなくても例外を出さず、書き込みの失敗は false で伝える', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(blocked);

    expect(readStored('key')).toBeNull();
    expect(writeStored('key', 'value')).toBe(false);
    expect(writeStored('key', null)).toBe(false);
    expect(purgeLegacyTokens).not.toThrow();
  });

  it('以前の版が保存したトークンだけを消す', () => {
    localStorage.setItem('tsudou:hosted', 'old');
    localStorage.setItem('tsudou:answered', 'old');
    localStorage.setItem('tsudou:theme', 'dark');
    purgeLegacyTokens();
    expect(Object.keys(localStorage)).toEqual(['tsudou:theme']);
  });
});
