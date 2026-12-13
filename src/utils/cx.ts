export type ClassValue = string | false | null | undefined | 0;

/** Joins truthy class names with a single space. */
export function cx(...values: ClassValue[]): string {
  let result = '';
  for (const value of values) {
    if (!value) continue;
    result = result ? `${result} ${value}` : value;
  }
  return result;
}
