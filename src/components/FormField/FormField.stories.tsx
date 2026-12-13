import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import shared from '../../styles/shared.module.css';
import { FormField, useFieldControl } from './FormField';

/** A minimal control that consumes FormField context, as library inputs do. */
function DemoInput({ placeholder }: { placeholder?: string }) {
  const field = useFieldControl();
  return (
    <div
      className={shared.control}
      data-invalid={field.invalid || undefined}
      data-disabled={field.disabled || undefined}
    >
      <input
        className={shared.controlInput}
        id={field.id}
        placeholder={placeholder}
        aria-describedby={field.describedBy}
        aria-invalid={field.invalid || undefined}
        required={field.required}
        disabled={field.disabled}
      />
    </div>
  );
}

const meta = {
  title: 'Utilities/FormField',
  component: FormField,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Wraps a control with a label, help text and an error message. Nexus inputs read the field context, so ids, `aria-describedby`, `aria-invalid` and `required` are wired automatically.',
          whenToUse: [
            'Every form control that needs a visible label, hint or validation message.',
            'Groups of radios or checkboxes (`group` renders fieldset + legend).',
          ],
          whenNotToUse: [
            'Controls that are labelled by surrounding content, such as a table-row checkbox: use `aria-label` instead.',
          ],
          accessibility: [
            'The label is a real `<label for>` so clicking it focuses the control (WCAG 1.3.1, 2.5.3).',
            'Help text and errors are linked with `aria-describedby`; errors are only linked while present.',
            'Errors use text and an icon, not colour alone (WCAG 1.4.1).',
            'The required asterisk is hidden from screen readers; the control’s `required` attribute is announced instead.',
            'Move focus to the first invalid field after a failed submit; error text is not a live region to avoid repeated announcements while typing.',
          ],
        }),
      },
    },
  },
  args: {
    label: 'Email address',
    description: 'We send receipts to this address.',
    children: <DemoInput placeholder="name@company.com" />,
  },
} satisfies Meta<typeof FormField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Required: Story = { args: { required: true } };

export const Optional: Story = { args: { necessityIndicator: 'optional', label: 'Company' } };

export const WithError: Story = {
  args: { required: true, error: 'Enter an email address in the format name@example.com' },
};

export const Disabled: Story = { args: { disabled: true } };

export const HiddenLabel: Story = {
  args: {
    hideLabel: true,
    description: undefined,
    label: 'Search',
    children: <DemoInput placeholder="Search…" />,
  },
};

export const WithLabelAction: Story = {
  args: {
    label: 'Password',
    description: undefined,
    labelAction: <a href="#reset">Forgot password?</a>,
  },
};

export const HorizontalLayout: Story = {
  args: { layout: 'horizontal' },
  parameters: {
    docs: {
      description: {
        story: 'Label beside the control from 48rem upward; stacked on small screens.',
      },
    },
  },
};

export const Group: Story = {
  args: {
    group: true,
    label: 'Notification channel',
    description: 'Choose one.',
    children: (
      <div style={{ display: 'grid', gap: 'var(--nx-space-2)' }}>
        <label>
          <input type="radio" name="channel" defaultChecked /> Email
        </label>
        <label>
          <input type="radio" name="channel" /> SMS
        </label>
      </div>
    ),
  },
};
