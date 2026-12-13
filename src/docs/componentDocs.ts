export interface ComponentDocsInput {
  /** One-paragraph overview. */
  summary: string;
  /** When to use the component. */
  whenToUse?: readonly string[];
  /** When to use something else. */
  whenNotToUse?: readonly string[];
  /** Keyboard interactions as [keys, behaviour] pairs. */
  keyboard?: readonly (readonly [string, string])[];
  /** Accessibility notes. */
  accessibility: readonly string[];
}

function list(items: readonly string[]): string {
  return items.map((item) => `- ${item}`).join('\n');
}

/**
 * Builds the Markdown shown at the top of each component's Docs page:
 * usage guidance, keyboard table and accessibility notes.
 */
export function componentDocs({
  summary,
  whenToUse = [],
  whenNotToUse = [],
  keyboard = [],
  accessibility,
}: ComponentDocsInput): string {
  const sections = [summary];
  if (whenToUse.length > 0 || whenNotToUse.length > 0) {
    sections.push('### Usage');
    if (whenToUse.length > 0) sections.push(`**Use it to**\n\n${list(whenToUse)}`);
    if (whenNotToUse.length > 0) sections.push(`**Avoid it when**\n\n${list(whenNotToUse)}`);
  }
  if (keyboard.length > 0) {
    const rows = keyboard.map(([keys, action]) => `| ${keys} | ${action} |`).join('\n');
    sections.push(`### Keyboard\n\n| Key | Action |\n| --- | --- |\n${rows}`);
  }
  sections.push(`### Accessibility\n\n${list(accessibility)}`);
  return sections.join('\n\n');
}
