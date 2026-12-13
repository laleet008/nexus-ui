export type StrengthLevel = 0 | 1 | 2 | 3 | 4;

export interface PasswordStrength {
  score: StrengthLevel;
  label: string;
  /** Requirements the password does not meet yet. */
  suggestions: string[];
}

const LABELS = ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong'] as const;

/**
 * A transparent, dependency-free strength heuristic based on length and
 * character variety, with a penalty for repeated characters and common words.
 * Replace with a dedicated estimator (e.g. zxcvbn) through `getStrength`.
 */
export function estimatePasswordStrength(password: string): PasswordStrength {
  const suggestions: string[] = [];
  if (password.length < 12) suggestions.push('Use at least 12 characters');
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
    suggestions.push('Mix upper and lower case letters');
  }
  if (!/\d/.test(password)) suggestions.push('Add a number');
  if (!/[^A-Za-z0-9]/.test(password)) suggestions.push('Add a symbol');

  let points = 0;
  if (password.length >= 8) points += 1;
  if (password.length >= 12) points += 1;
  if (password.length >= 16) points += 1;
  const variety = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) => re.test(password)).length;
  points += Math.max(0, variety - 1);
  if (/(.)\1{2,}/.test(password)) points -= 1;
  if (/password|qwerty|letmein|123456|admin/i.test(password)) points -= 2;

  const score = Math.max(0, Math.min(4, Math.floor(points * (4 / 6) + 0.5))) as StrengthLevel;
  return { score: password.length === 0 ? 0 : score, label: LABELS[score], suggestions };
}
