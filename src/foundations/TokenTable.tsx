import { useEffect, useState, type ReactNode } from 'react';
import styles from './foundations.module.css';

/** Reads a custom property's current value from the document root. */
export function useTokenValue(name: string): string {
  const [value, setValue] = useState('');
  useEffect(() => {
    const read = () =>
      setValue(getComputedStyle(document.documentElement).getPropertyValue(name).trim());
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, [name]);
  return value;
}

function TokenValue({ name }: { name: string }) {
  const value = useTokenValue(name);
  return <code className={styles.value}>{value || '—'}</code>;
}

export interface TokenRow {
  name: string;
  usage?: string | undefined;
}

export interface TokenTableProps {
  caption: string;
  tokens: readonly TokenRow[];
  preview: (name: string) => ReactNode;
  showValue?: boolean;
}

/** Table of tokens with a live preview, the CSS variable and its resolved value. */
export function TokenTable({ caption, tokens, preview, showValue = true }: TokenTableProps) {
  const hasUsage = tokens.some((token) => token.usage);
  return (
    <table className={styles.table}>
      <caption className={styles.caption}>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Preview</th>
          <th scope="col">Token</th>
          {showValue && <th scope="col">Value</th>}
          {hasUsage && <th scope="col">Use for</th>}
        </tr>
      </thead>
      <tbody>
        {tokens.map((token) => (
          <tr key={token.name}>
            <td className={styles.previewCell}>{preview(token.name)}</td>
            <td>
              <code className={styles.name}>{token.name}</code>
            </td>
            {showValue && (
              <td>
                <TokenValue name={token.name} />
              </td>
            )}
            {hasUsage && <td className={styles.usage}>{token.usage}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function FoundationPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className={styles.page}>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.intro}>{intro}</p>
      {children}
    </article>
  );
}
