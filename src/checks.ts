/** Checks for untrusted data. */

export type Fields = Record<string, unknown>;
/** JSON knows two kinds of objects, and only lists are not made of fields. */
export const hasFields = (v: unknown): v is Fields => v instanceof Object && !Array.isArray(v);
/** Has these fields and no others. */
export const hasOnly = (v: unknown, ...names: string[]): v is Fields => hasFields(v) && Object.keys(v).sort().join() === names.sort().join();

/** A list in which every item is right. */
export function parseList<T>(v: unknown, parse: (item: unknown) => T | null, most: number): T[] | null {
  if (!Array.isArray(v) || v.length > most) return null;
  const all: T[] = [];
  for (const item of v) {
    const parsed = parse(item);
    if (parsed === null) return null;
    all.push(parsed);
  }
  return all;
}
