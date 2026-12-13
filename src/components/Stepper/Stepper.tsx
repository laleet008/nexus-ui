import {
  Children,
  createContext,
  isValidElement,
  useContext,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { CheckIcon, ErrorIcon } from '../../icons';
import { cx } from '../../utils/cx';
import { VisuallyHidden } from '../VisuallyHidden';
import styles from './Stepper.module.css';

export type StepStatus = 'complete' | 'current' | 'upcoming' | 'error';
export type StepperSize = 'sm' | 'md';

export interface StepperLabels {
  /** Spoken before each title, e.g. "Step 2 of 4". */
  position: (step: number, total: number) => string;
  status: Record<StepStatus, string>;
  optional: string;
}

const DEFAULT_LABELS: StepperLabels = {
  position: (step, total) => `Step ${String(step)} of ${String(total)}`,
  status: {
    complete: 'completed',
    current: 'current',
    upcoming: 'not started',
    error: 'has errors',
  },
  optional: 'Optional',
};

interface StepContextValue {
  index: number;
  total: number;
  status: StepStatus;
  /** The step at `activeStep`, even when its status is overridden (e.g. error). */
  isActive: boolean;
  clickable: boolean;
  onClick: () => void;
  labels: StepperLabels;
}

const StepContext = createContext<StepContextValue | null>(null);

export interface StepperProps extends Omit<HTMLAttributes<HTMLOListElement>, 'onChange'> {
  /** Index of the current step, from 0. Steps before it are complete. */
  activeStep: number;
  orientation?: 'horizontal' | 'vertical';
  size?: StepperSize;
  /** Makes steps buttons that call this with their index. */
  onStepClick?: (index: number) => void;
  /** With `onStepClick`, only allow going back to steps already reached. */
  linear?: boolean;
  labels?: Partial<StepperLabels>;
  ref?: Ref<HTMLOListElement>;
  children: ReactNode;
}

/**
 * Shows progress through a sequence of steps, such as a checkout. Name it
 * with `aria-label`; the current step has `aria-current="step"`.
 */
export function Stepper({
  activeStep,
  orientation = 'horizontal',
  size = 'md',
  onStepClick,
  linear = true,
  labels: labelsProp,
  className,
  children,
  ...props
}: StepperProps) {
  const labels = {
    ...DEFAULT_LABELS,
    ...labelsProp,
    status: { ...DEFAULT_LABELS.status, ...labelsProp?.status },
  };
  const steps = Children.toArray(children).filter(isValidElement);
  return (
    <ol
      {...props}
      className={cx(styles.stepper, className)}
      data-orientation={orientation}
      data-size={size}
    >
      {steps.map((step, index) => {
        const derived: StepStatus =
          index < activeStep ? 'complete' : index === activeStep ? 'current' : 'upcoming';
        const explicit = (step.props as StepProps).status;
        const status = explicit ?? derived;
        const reachable = !linear || index <= activeStep;
        const context: StepContextValue = {
          index,
          total: steps.length,
          status,
          isActive: index === activeStep,
          clickable: onStepClick !== undefined && reachable && index !== activeStep,
          onClick: () => onStepClick?.(index),
          labels,
        };
        return (
          <StepContext.Provider key={step.key ?? index} value={context}>
            {step}
          </StepContext.Provider>
        );
      })}
    </ol>
  );
}

export interface StepProps extends Omit<HTMLAttributes<HTMLLIElement>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  /** Overrides the status worked out from `activeStep`, e.g. `error`. */
  status?: StepStatus;
  optional?: boolean;
  /** Replaces the number inside the indicator. */
  icon?: ReactNode;
  ref?: Ref<HTMLLIElement>;
}

/** One step. Render inside Stepper. */
export function Step({
  title,
  description,
  optional = false,
  icon,
  // Read by Stepper from the element's props.
  status: _status,
  className,
  ...props
}: StepProps) {
  const step = useContext(StepContext);
  if (!step) throw new Error('Step must be rendered inside <Stepper>.');
  const { status, labels, index, total } = step;

  const indicator =
    status === 'complete' ? (
      <CheckIcon />
    ) : status === 'error' ? (
      <ErrorIcon />
    ) : (
      (icon ?? index + 1)
    );

  const body = (
    <>
      <span className={styles.indicator} aria-hidden="true">
        {indicator}
      </span>
      <span className={styles.text}>
        {/* Spaces sit between elements: accessible names trim them inside spans. */}
        <VisuallyHidden>{labels.position(index + 1, total)}:</VisuallyHidden>{' '}
        <span className={styles.title}>{title}</span>
        <VisuallyHidden>, {labels.status[status]}</VisuallyHidden>
        {optional && (
          <>
            {' '}
            <span className={styles.optional}>({labels.optional})</span>
          </>
        )}
        {description && (
          <>
            {' '}
            <span className={styles.description}>{description}</span>
          </>
        )}
      </span>
    </>
  );

  return (
    <li
      {...props}
      className={cx(styles.step, className)}
      data-status={status}
      aria-current={step.isActive ? 'step' : undefined}
    >
      {step.clickable ? (
        <button type="button" className={styles.content} onClick={step.onClick}>
          {body}
        </button>
      ) : (
        <span className={styles.content}>{body}</span>
      )}
      {index < total - 1 && <span className={styles.connector} aria-hidden="true" />}
    </li>
  );
}
