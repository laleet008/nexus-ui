import {
  createContext,
  useContext,
  useId,
  useMemo,
  type ComponentPropsWithRef,
  type ReactNode,
} from 'react';
import { ErrorIcon } from '../../icons';
import { cx } from '../../utils/cx';
import { VisuallyHidden } from '../VisuallyHidden';
import styles from './FormField.module.css';

export interface FormFieldContextValue {
  controlId: string;
  labelId: string;
  descriptionId: string | undefined;
  errorId: string | undefined;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
  readOnly: boolean;
  /** True when the field wraps a group of controls (fieldset + legend). */
  isGroup: boolean;
}

const FormFieldContext = createContext<FormFieldContextValue | null>(null);
FormFieldContext.displayName = 'FormFieldContext';

/** Field context for custom controls, or null outside a FormField. */
export function useFormField(): FormFieldContextValue | null {
  return useContext(FormFieldContext);
}

export interface FieldControlOptions {
  id?: string | undefined;
  invalid?: boolean | undefined;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
  readOnly?: boolean | undefined;
  /** Extra ids to add to aria-describedby. */
  describedBy?: string | undefined;
}

export interface FieldControlState {
  id: string;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
  readOnly: boolean;
  describedBy: string | undefined;
  labelledBy: string | undefined;
}

function joinIds(...ids: (string | undefined)[]): string | undefined {
  const joined = ids.filter(Boolean).join(' ');
  return joined || undefined;
}

/**
 * Resolves id, validity and description wiring for a form control.
 * Explicit props win over the surrounding FormField. Used by every input.
 */
export function useFieldControl({
  id,
  invalid,
  required,
  disabled,
  readOnly,
  describedBy,
}: FieldControlOptions = {}): FieldControlState {
  const field = useFormField();
  const fallbackId = useId();
  const isInvalid = invalid ?? field?.invalid ?? false;
  return {
    id: id ?? (field && !field.isGroup ? field.controlId : fallbackId),
    invalid: isInvalid,
    required: required ?? field?.required ?? false,
    disabled: disabled ?? field?.disabled ?? false,
    readOnly: readOnly ?? field?.readOnly ?? false,
    // In fieldset groups the description and error are linked on the fieldset,
    // so child controls do not repeat them.
    describedBy:
      field && !field.isGroup
        ? joinIds(describedBy, field.descriptionId, isInvalid ? field.errorId : undefined)
        : joinIds(describedBy),
    labelledBy: field?.labelId,
  };
}

export type NecessityIndicator = 'required' | 'optional' | 'none';

export interface FormFieldProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Visible label. Required for accessibility; hide it visually with `hideLabel`. */
  label: ReactNode;
  /** Help text shown under the label and linked with aria-describedby. */
  description?: ReactNode;
  /** Error message. Its presence marks the control invalid. */
  error?: ReactNode;
  /** Marks the control as required. */
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** Mark required fields with "*" (default) or optional fields with "(optional)". */
  necessityIndicator?: NecessityIndicator;
  /** Keep the label for assistive technology but hide it visually. */
  hideLabel?: boolean;
  /** Render as fieldset + legend, for radio groups and checkbox groups. */
  group?: boolean;
  /** Stack the label above the control, or place it beside (from the md breakpoint). */
  layout?: 'vertical' | 'horizontal';
  /** Content aligned to the end of the label row, e.g. a "Forgot password?" link. */
  labelAction?: ReactNode;
  /** Id for the control. Generated when omitted. */
  controlId?: string;
  children: ReactNode;
}

/**
 * Labels a form control and wires up help text and errors. Controls inside
 * read the context, so ids, aria-describedby, aria-invalid and required
 * are set without manual plumbing.
 */
export function FormField({
  label,
  description,
  error,
  required = false,
  disabled = false,
  readOnly = false,
  necessityIndicator = 'required',
  hideLabel = false,
  group = false,
  layout = 'vertical',
  labelAction,
  controlId,
  className,
  children,
  ...props
}: FormFieldProps) {
  const baseId = useId();
  const hasError = error !== undefined && error !== null && error !== false && error !== '';
  const context = useMemo<FormFieldContextValue>(
    () => ({
      controlId: controlId ?? `${baseId}-control`,
      labelId: `${baseId}-label`,
      descriptionId: description ? `${baseId}-description` : undefined,
      errorId: hasError ? `${baseId}-error` : undefined,
      invalid: hasError,
      required,
      disabled,
      readOnly,
      isGroup: group,
    }),
    [baseId, controlId, description, disabled, group, hasError, readOnly, required],
  );

  const indicator =
    necessityIndicator === 'required' && required ? (
      <span className={styles.required} aria-hidden="true">
        *
      </span>
    ) : necessityIndicator === 'optional' && !required ? (
      <>
        {' '}
        <span className={styles.optional}>(optional)</span>
      </>
    ) : null;

  const labelContent = (
    <>
      {label}
      {indicator}
    </>
  );
  const LabelTag = group ? 'legend' : 'label';
  const labelElement = (
    <LabelTag
      id={context.labelId}
      className={styles.label}
      {...(group ? {} : { htmlFor: context.controlId })}
    >
      {labelContent}
    </LabelTag>
  );

  const body = (
    <>
      {hideLabel ? (
        <VisuallyHidden
          as={LabelTag}
          id={context.labelId}
          {...(group ? {} : { htmlFor: context.controlId })}
        >
          {labelContent}
        </VisuallyHidden>
      ) : labelAction ? (
        <div className={styles.labelRow}>
          {labelElement}
          <span className={styles.labelAction}>{labelAction}</span>
        </div>
      ) : (
        labelElement
      )}
      <div className={styles.body}>
        {description && (
          <p id={context.descriptionId} className={styles.description}>
            {description}
          </p>
        )}
        {children}
        {hasError && (
          <p id={context.errorId} className={styles.error}>
            <ErrorIcon className={styles.errorIcon} />
            <span>{error}</span>
          </p>
        )}
      </div>
    </>
  );

  const shared = {
    className: cx(styles.root, className),
    'data-layout': layout,
    'data-invalid': hasError || undefined,
    'data-disabled': disabled || undefined,
  };

  return (
    <FormFieldContext.Provider value={context}>
      {group ? (
        <fieldset
          {...shared}
          disabled={disabled}
          aria-describedby={joinIds(context.descriptionId, context.errorId)}
          {...(props as ComponentPropsWithRef<'fieldset'>)}
        >
          {body}
        </fieldset>
      ) : (
        <div {...shared} {...props}>
          {body}
        </div>
      )}
    </FormFieldContext.Provider>
  );
}
