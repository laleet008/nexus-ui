import { formatBytes } from '../../utils/number';

export type FileRejectionCode =
  'file-invalid-type' | 'file-too-large' | 'file-too-small' | 'too-many-files' | 'custom';

export interface FileRejection {
  file: File;
  code: FileRejectionCode;
  message: string;
}

export interface FileValidationOptions {
  /** Same syntax as the native `accept` attribute: `.pdf,image/*,text/csv`. */
  accept?: string;
  maxSize?: number;
  minSize?: number;
  maxFiles?: number;
  /** Files already selected, counted against `maxFiles`. */
  existingCount?: number;
  /** Extra check: return a message to reject the file, or undefined to accept it. */
  validate?: (file: File) => string | undefined;
}

export interface FileValidationResult {
  accepted: File[];
  rejected: FileRejection[];
}

function parseAccept(accept: string): string[] {
  return accept
    .split(',')
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
}

/** Checks a file against an `accept` string the way browsers do: extensions, exact MIME types and `type/*` wildcards. */
export function matchesAccept(file: File, accept: string | undefined): boolean {
  if (!accept) return true;
  const rules = parseAccept(accept);
  if (rules.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  const baseType = type.split('/')[0] ?? '';
  return rules.some((rule) => {
    if (rule.startsWith('.')) return name.endsWith(rule);
    if (rule.endsWith('/*')) return baseType === rule.slice(0, -2);
    return type === rule;
  });
}

/** Human-readable list of accepted types for help text: ".pdf, .png or images". */
export function describeAccept(accept: string | undefined): string | undefined {
  if (!accept) return undefined;
  const labels = parseAccept(accept).map((rule) => {
    if (rule.endsWith('/*')) return `${rule.slice(0, -2)} files`;
    if (rule.startsWith('.')) return rule.slice(1).toUpperCase();
    return rule.split('/')[1]?.toUpperCase() ?? rule;
  });
  if (labels.length <= 1) return labels[0];
  return `${labels.slice(0, -1).join(', ')} or ${labels[labels.length - 1] ?? ''}`;
}

export function validateFiles(
  files: readonly File[],
  options: FileValidationOptions,
): FileValidationResult {
  const { accept, maxSize, minSize, maxFiles, existingCount = 0, validate } = options;
  const accepted: File[] = [];
  const rejected: FileRejection[] = [];

  for (const file of files) {
    if (!matchesAccept(file, accept)) {
      rejected.push({
        file,
        code: 'file-invalid-type',
        message: `${file.name} is not an accepted file type.`,
      });
      continue;
    }
    if (maxSize !== undefined && file.size > maxSize) {
      rejected.push({
        file,
        code: 'file-too-large',
        message: `${file.name} is larger than ${formatBytes(maxSize)}.`,
      });
      continue;
    }
    if (minSize !== undefined && file.size < minSize) {
      rejected.push({
        file,
        code: 'file-too-small',
        message: `${file.name} is smaller than ${formatBytes(minSize)}.`,
      });
      continue;
    }
    const custom = validate?.(file);
    if (custom) {
      rejected.push({ file, code: 'custom', message: custom });
      continue;
    }
    if (maxFiles !== undefined && existingCount + accepted.length >= maxFiles) {
      rejected.push({
        file,
        code: 'too-many-files',
        message: `${file.name} was not added: the limit is ${String(maxFiles)} ${maxFiles === 1 ? 'file' : 'files'}.`,
      });
      continue;
    }
    accepted.push(file);
  }

  return { accepted, rejected };
}

/** Stable key for a File, used to de-duplicate repeat selections. */
export function fileKey(file: File): string {
  return `${file.name}:${String(file.size)}:${String(file.lastModified)}`;
}
