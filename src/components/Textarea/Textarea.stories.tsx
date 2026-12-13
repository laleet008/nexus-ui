import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { FormField } from '../FormField';
import { Textarea } from './Textarea';

const meta = {
  title: 'Inputs/Textarea',
  component: Textarea,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A multi-line text field with optional auto-resizing and a character counter that announces the remaining characters near the limit.',
          whenToUse: [
            'Comments, descriptions, messages and other free-form text longer than one line.',
          ],
          whenNotToUse: [
            'Short single-line values: use Input.',
            'Rich text formatting: use a dedicated editor.',
          ],
          keyboard: [
            ['Tab', 'Moves focus out of the field'],
            ['Enter', 'Inserts a new line'],
          ],
          accessibility: [
            'The counter is linked with `aria-describedby`; a polite live region announces the remaining characters only once the warning threshold is reached, avoiding chatter on every keystroke.',
            'Auto-resize keeps all text visible up to `maxRows`, then the field scrolls.',
            'Use FormField for the label and error message.',
          ],
        }),
      },
    },
  },
  args: { placeholder: 'Tell us about your project…' },
  render: (args) => (
    <div style={{ maxInlineSize: '28rem' }}>
      <FormField label="Project description" description="Shown on your public profile.">
        <Textarea {...args} />
      </FormField>
    </div>
  ),
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithCounter: Story = { args: { showCount: true, maxLength: 140 } };

export const AutoResize: Story = {
  args: {
    autoResize: true,
    minRows: 2,
    maxRows: 8,
    placeholder: 'Type several lines; the field grows up to 8 rows.',
  },
};

export const Invalid: Story = {
  render: () => (
    <div style={{ maxInlineSize: '28rem' }}>
      <FormField label="Reason for refund" required error="Please give at least 20 characters">
        <Textarea defaultValue="Too slow" showCount maxLength={500} />
      </FormField>
    </div>
  ),
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'Locked while the review is in progress.' },
};

export const NoResize: Story = { args: { resize: 'none' } };
