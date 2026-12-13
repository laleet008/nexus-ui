import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type CSSProperties,
  type DragEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { CheckIcon, CloseIcon, ErrorIcon, FileIcon, UploadIcon } from '../../icons';
import shared from '../../styles/shared.module.css';
import { cx } from '../../utils/cx';
import { formatBytes } from '../../utils/number';
import { useMergedRefs } from '../../utils/refs';
import { useFieldControl } from '../FormField';
import { IconButton } from '../IconButton';
import { VisuallyHidden } from '../VisuallyHidden';
import { describeAccept, fileKey, validateFiles, type FileRejection } from './fileValidation';
import styles from './FileUpload.module.css';

export interface FileUploadProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'value' | 'defaultValue' | 'onChange' | 'size' | 'title' | 'children'
> {
  /** Selected files (controlled). */
  value?: File[];
  /** Initially selected files (uncontrolled). */
  defaultValue?: File[];
  /** Called with the full list whenever files are added or removed. */
  onFilesChange?: (files: File[]) => void;
  /** Called with files that failed validation. They are also listed under the drop zone. */
  onReject?: (rejections: FileRejection[]) => void;
  /** Largest allowed file size in bytes. */
  maxSize?: number;
  /** Smallest allowed file size in bytes. */
  minSize?: number;
  /** Most files that can be selected in total (only with `multiple`). */
  maxFiles?: number;
  /** Extra validation: return an error message to reject a file. */
  validate?: (file: File) => string | undefined;
  invalid?: boolean;
  /** Main drop zone text. */
  title?: ReactNode;
  /** Secondary drop zone text. Defaults to a summary of accepted types and the size limit. */
  hint?: ReactNode;
  /** Upload progress from 0 to 100 for a file, if it is uploading. */
  getFileProgress?: (file: File) => number | undefined;
  /** An upload error for a file, shown in its row. */
  getFileError?: (file: File) => string | undefined;
  /** Show thumbnails for image files. */
  showPreviews?: boolean;
  /** Hide the built-in list when rendering selected files elsewhere. */
  hideFileList?: boolean;
  /** Compact drop zone. */
  size?: 'sm' | 'md';
  className?: string;
}

function FilePreview({ file, show }: { file: File; show: boolean }) {
  const [url, setUrl] = useState<string>();
  const canPreview =
    show && file.type.startsWith('image/') && typeof URL.createObjectURL === 'function';

  useEffect(() => {
    if (!canPreview) return undefined;
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
      setUrl(undefined);
    };
  }, [file, canPreview]);

  if (canPreview && url) {
    return <img className={styles.preview} src={url} alt="" />;
  }
  return (
    <span className={styles.fileIcon} aria-hidden="true">
      <FileIcon />
    </span>
  );
}

function hasFiles(event: DragEvent): boolean {
  return Array.from(event.dataTransfer.types).includes('Files');
}

/**
 * File picker with a drag-and-drop zone. The native file input stays in the
 * tab order, so keyboard and screen reader users get the platform dialog.
 */
export function FileUpload({
  value,
  defaultValue = [],
  onFilesChange,
  onReject,
  accept,
  multiple = false,
  maxSize,
  minSize,
  maxFiles,
  validate,
  invalid,
  title,
  hint,
  getFileProgress,
  getFileError,
  showPreviews = false,
  hideFileList = false,
  size = 'md',
  className,
  id,
  required,
  disabled,
  ref,
  'aria-describedby': ariaDescribedBy,
  'aria-label': ariaLabel,
  ...props
}: FileUploadProps) {
  const [files, setFiles] = useControllableState<File[]>({
    value,
    defaultValue,
    onChange: onFilesChange,
  });
  const [rejections, setRejections] = useState<FileRejection[]>([]);
  const [announcement, setAnnouncement] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const dragDepth = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const mergedRef = useMergedRefs(inputRef, ref);
  const titleId = useId();
  const hintId = useId();
  const rejectionsId = useId();

  const field = useFieldControl({
    id,
    invalid: invalid ?? (rejections.length > 0 ? true : undefined),
    required,
    disabled,
    describedBy: [ariaDescribedBy, hintId, rejections.length > 0 ? rejectionsId : undefined]
      .filter(Boolean)
      .join(' '),
  });

  // Mirror the selection into the native input so it submits with a form.
  useEffect(() => {
    const input = inputRef.current;
    if (!input || typeof DataTransfer !== 'function') return;
    const transfer = new DataTransfer();
    for (const file of files) transfer.items.add(file);
    input.files = transfer.files;
  }, [files]);

  const acceptSummary = describeAccept(accept);
  const defaultHint = [
    acceptSummary,
    maxSize !== undefined ? `up to ${formatBytes(maxSize)}` : undefined,
    multiple && maxFiles !== undefined ? `max ${String(maxFiles)} files` : undefined,
  ]
    .filter(Boolean)
    .join(', ');

  function addFiles(incoming: readonly File[]) {
    if (incoming.length === 0) return;
    const existing = multiple ? files : [];
    const known = new Set(existing.map(fileKey));
    const fresh = incoming.filter((file) => !known.has(fileKey(file)));
    const result = validateFiles(fresh, {
      accept,
      maxSize,
      minSize,
      validate,
      maxFiles: multiple ? maxFiles : 1,
      existingCount: existing.length,
    });
    setRejections(result.rejected);
    if (result.rejected.length > 0) onReject?.(result.rejected);
    if (result.accepted.length > 0) {
      setFiles([...existing, ...result.accepted]);
      const [only] = result.accepted;
      setAnnouncement(
        result.accepted.length === 1 && only
          ? `Added ${only.name}.`
          : `Added ${String(result.accepted.length)} files.`,
      );
    } else {
      setAnnouncement('');
    }
  }

  function removeFile(index: number) {
    const file = files[index];
    if (!file) return;
    const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>('[data-remove]');
    const nextFocus = buttons?.[index + 1] ?? buttons?.[index - 1] ?? inputRef.current;
    setFiles(files.filter((_, position) => position !== index));
    setRejections([]);
    setAnnouncement(`Removed ${file.name}.`);
    nextFocus?.focus();
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    if (typeof DataTransfer !== 'function') event.target.value = '';
    addFiles(selected);
  }

  function handleZoneClick(event: MouseEvent<HTMLDivElement>) {
    if (field.disabled || event.target === inputRef.current) return;
    inputRef.current?.click();
  }

  function handleDragEnter(event: DragEvent<HTMLDivElement>) {
    if (field.disabled || !hasFiles(event)) return;
    event.preventDefault();
    dragDepth.current += 1;
    setIsDragging(true);
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    if (field.disabled || !hasFiles(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  }

  function handleDragLeave() {
    if (dragDepth.current === 0) return;
    dragDepth.current -= 1;
    if (dragDepth.current === 0) setIsDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    if (field.disabled) return;
    event.preventDefault();
    dragDepth.current = 0;
    setIsDragging(false);
    const dropped = Array.from(event.dataTransfer.files);
    if (!multiple && dropped.length > 1) {
      const [first, ...rest] = dropped;
      addFiles(first ? [first] : []);
      const extra = rest.map((file) => ({
        file,
        code: 'too-many-files' as const,
        message: `${file.name} was not added: only one file can be selected.`,
      }));
      setRejections((previous) => [...previous, ...extra]);
      onReject?.(extra);
      return;
    }
    addFiles(dropped);
  }

  return (
    <div className={cx(styles.root, className)} data-size={size}>
      {/* Pointer convenience only: the input inside is the keyboard and screen reader control. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
      <div
        className={styles.zone}
        data-dragging={isDragging || undefined}
        data-disabled={field.disabled || undefined}
        data-invalid={field.invalid || undefined}
        onClick={handleZoneClick}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <span className={styles.zoneIcon} aria-hidden="true">
          <UploadIcon />
        </span>
        <span className={styles.title} id={titleId}>
          {title ?? (
            <>
              <span className={styles.browse}>{multiple ? 'Choose files' : 'Choose a file'}</span>{' '}
              or drag {multiple ? 'them' : 'it'} here
            </>
          )}
        </span>
        <span className={styles.hint} id={hintId}>
          {hint ?? defaultHint}
        </span>
        <input
          {...props}
          ref={mergedRef}
          id={field.id}
          type="file"
          className={shared.srOnly}
          accept={accept}
          multiple={multiple}
          required={field.required && files.length === 0}
          disabled={field.disabled}
          aria-invalid={field.invalid || undefined}
          aria-describedby={field.describedBy}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabel || field.labelledBy ? undefined : titleId}
          onChange={handleChange}
        />
      </div>

      {rejections.length > 0 && (
        <div id={rejectionsId} role="alert">
          <ul className={styles.rejections}>
            {rejections.map((rejection) => (
              <li key={`${fileKey(rejection.file)}:${rejection.code}`} className={styles.rejection}>
                <ErrorIcon aria-hidden="true" />
                {rejection.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {!hideFileList && files.length > 0 && (
        <ul ref={listRef} className={styles.list} aria-label="Selected files">
          {files.map((file, index) => {
            const progress = getFileProgress?.(file);
            const error = getFileError?.(file);
            const isComplete = progress !== undefined && progress >= 100 && !error;
            return (
              <li key={fileKey(file)} className={styles.item} data-error={error ? '' : undefined}>
                <FilePreview file={file} show={showPreviews} />
                <span className={styles.meta}>
                  <span className={styles.name} title={file.name}>
                    {file.name}
                  </span>
                  <span className={styles.details}>
                    {formatBytes(file.size)}
                    {error && (
                      <span className={styles.fileError}>
                        <ErrorIcon aria-hidden="true" /> {error}
                      </span>
                    )}
                    {isComplete && (
                      <span className={styles.complete}>
                        <CheckIcon aria-hidden="true" /> Uploaded
                      </span>
                    )}
                  </span>
                  {progress !== undefined && !isComplete && !error && (
                    <span
                      className={styles.progress}
                      role="progressbar"
                      aria-label={`Uploading ${file.name}`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(progress)}
                      style={{ '--nx-upload-progress': `${String(progress)}%` } as CSSProperties}
                    />
                  )}
                </span>
                <IconButton
                  size="sm"
                  label={`Remove ${file.name}`}
                  icon={<CloseIcon />}
                  data-remove=""
                  disabled={field.disabled}
                  onClick={() => {
                    removeFile(index);
                  }}
                />
              </li>
            );
          })}
        </ul>
      )}

      <VisuallyHidden aria-live="polite" aria-atomic="true">
        {announcement}
      </VisuallyHidden>
    </div>
  );
}
