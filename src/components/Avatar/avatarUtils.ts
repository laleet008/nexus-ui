/** Up to two initials from a name: first and last word, one character each. */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/u).filter(Boolean);
  const first = words[0];
  if (first === undefined) return '';
  const firstChar = (word: string) => Array.from(word)[0]?.toLocaleUpperCase() ?? '';
  const last = words.length > 1 ? words[words.length - 1] : undefined;
  return firstChar(first) + (last === undefined ? '' : firstChar(last));
}

export const AVATAR_COLORS = ['accent', 'info', 'success', 'warning', 'danger', 'neutral'] as const;
export type AvatarColor = (typeof AVATAR_COLORS)[number];

/** A stable colour for a name, so the same person always gets the same fallback. */
export function colorFromName(name: string): AvatarColor {
  let hash = 0;
  for (const char of name) {
    hash = (hash * 31 + (char.codePointAt(0) ?? 0)) % 2_147_483_647;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length] ?? 'neutral';
}
