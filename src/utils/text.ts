/** Escapes a string for use inside a RegExp. */
export const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Whole-text match that ignores surrounding white space (and the "*" OrangeHRM adds to required labels). */
export const exact = (s: string) =>
  new RegExp(`^\\s*${escapeRegExp(s.trim()).replace(/\s+/g, '\\s+')}\\s*\\*?\\s*$`); // "Meera  Iyer" (empty middle name) matches "Meera Iyer"

/** Today's date in the demo's display format yyyy-dd-mm. */
export function todayDemoFormat(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getDate())}-${p(d.getMonth() + 1)}`;
}

/**
 * Date and time of this run as yyyyMMdd-HHmmss, for names OrangeHRM never frees again
 * (a deleted leave type name stays "Already exists" forever).
 */
export function runStamp(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}
