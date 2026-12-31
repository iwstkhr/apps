/** The items of next that were replaced, compared by position. Unchanged items must be the same objects. */
export function getChangedItems<T>(current: readonly T[], next: readonly T[]): T[] {
  return next.filter((item, index) => item !== current[index]);
}
