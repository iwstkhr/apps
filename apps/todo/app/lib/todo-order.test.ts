import { describe, expect, it } from 'vitest';
import { applyFilters, DEFAULT_FILTERS } from '~/lib/todo-filters';
import { appendTodo, compareCustomOrder, reorderTodos } from '~/lib/todo-order';
import { createTodoFixture } from '~/test/fixtures';

const a = createTodoFixture({ id: 'a', customOrder: 0 });
const hidden = createTodoFixture({ id: 'hidden', customOrder: 1 });
const b = createTodoFixture({ id: 'b', customOrder: 2, status: 'done' });
const c = createTodoFixture({ id: 'c', customOrder: 3 });
const ids = (todos: ReturnType<typeof reorderTodos>) =>
  [...todos].sort(compareCustomOrder).map((todo) => todo.id);

describe('custom order', () => {
  it('moves visible tasks while keeping hidden slots and saving changed timestamps', () => {
    const now = new Date('2026-10-10T12:00:00Z');
    const next = reorderTodos([a, hidden, b, c], ['a', 'b', 'c'], 'c', 'a', 'before', now);
    expect(ids(next)).toEqual(['c', 'hidden', 'a', 'b']);
    expect(next[1]).toBe(hidden);
    expect(next.find((todo) => todo.id === 'c')?.updatedAt).toBe(now.toISOString());
    expect(ids(reorderTodos(next, ['a', 'b', 'c'], 'c', 'b', 'after'))).toEqual([
      'a',
      'hidden',
      'b',
      'c',
    ]);
  });

  it('ignores invalid, hidden, self, and unchanged moves', () => {
    for (const [moved, target] of [
      ['a', 'a'],
      ['missing', 'b'],
      ['hidden', 'b'],
      ['a', 'hidden'],
      ['a', 'b'],
    ]) {
      expect(reorderTodos([a, hidden, b], ['a', 'b'], moved, target, 'before')).toEqual([
        a,
        hidden,
        b,
      ]);
    }
  });

  it('honors a custom order across statuses, without changing other sorts', () => {
    const todos = [
      { ...b, customOrder: 0 },
      { ...a, customOrder: 1 },
    ];
    expect(
      applyFilters(todos, { ...DEFAULT_FILTERS, sort: 'custom' }).map((todo) => todo.id),
    ).toEqual(['b', 'a']);
    expect(applyFilters(todos, DEFAULT_FILTERS).map((todo) => todo.id)).toEqual(['a', 'b']);
  });

  it('initializes legacy records in a deterministic order and does not mutate them', () => {
    const legacy = [a, b, c].map((todo) => ({ ...todo, customOrder: null }));
    const next = reorderTodos(legacy, ['a', 'b', 'c'], 'c', 'a', 'before');
    expect(ids(next)).toEqual(['c', 'a', 'b']);
    expect(legacy.every((todo) => todo.customOrder === null)).toBe(true);
  });

  it('leaves hidden and trashed todos untouched once orders are set', () => {
    const now = new Date('2026-10-11T00:00:00.000Z');
    // Gaps in the numbers, as after deleting forever from the trash
    const first = createTodoFixture({ id: 'first', customOrder: 0 });
    const other = createTodoFixture({ id: 'other', customOrder: 3 });
    const trashed = createTodoFixture({
      id: 'trashed',
      customOrder: 5,
      deletedAt: '2026-10-01T00:00:00.000Z',
    });
    const last = createTodoFixture({ id: 'last', customOrder: 8 });
    const todos = [first, other, trashed, last];

    const next = reorderTodos(todos, ['first', 'last'], 'last', 'first', 'before', now);
    // The two shown items swap numbers; the others stay the same objects (their update times do not change)
    expect(next.find((todo) => todo.id === 'last')).toMatchObject({
      customOrder: 0,
      updatedAt: now.toISOString(),
    });
    expect(next.find((todo) => todo.id === 'first')?.customOrder).toBe(8);
    expect(next[1]).toBe(other);
    expect(next[2]).toBe(trashed);
  });

  it('renumbers everything once when orders are duplicated', () => {
    const x = createTodoFixture({ id: 'x', customOrder: 1 });
    const y = createTodoFixture({ id: 'y', customOrder: 1, createdAt: '2026-09-01T00:00:00.000Z' });
    const z = createTodoFixture({ id: 'z', customOrder: 2 });
    const next = reorderTodos([x, y, z], ['x', 'y', 'z'], 'z', 'x', 'before');
    expect(
      [...next].sort((a, b) => (a.customOrder ?? 0) - (b.customOrder ?? 0)).map((t) => t.id),
    ).toEqual(['z', 'x', 'y']);
    expect(new Set(next.map((todo) => todo.customOrder)).size).toBe(3);
  });
});

describe('appendTodo', () => {
  const added = createTodoFixture({ id: 'new', createdAt: '2026-11-01T00:00:00.000Z' });

  it('only adds the task while the custom order is not in use', () => {
    const current = [createTodoFixture(), createTodoFixture()];
    const { next, changed } = appendTodo(current, added);
    expect(next).toEqual([...current, added]);
    expect(changed).toEqual([added]);
  });

  it('gives the last number and rewrites only the tasks whose number changes', () => {
    const { next, changed } = appendTodo([a, hidden, c], added);
    expect(ids(next)).toEqual(['a', 'hidden', 'c', 'new']);
    expect(next.map((todo) => todo.customOrder)).toEqual([0, 1, 2, 3]);
    expect(next[0]).toBe(a);
    expect(changed.map((todo) => todo.id)).toEqual(['c', 'new']);
    expect(changed[0]?.updatedAt).toBe(added.createdAt);
  });
});
