import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { Button } from '../Button';
import { FormField } from '../FormField';
import { VStack } from '../Stack';
import { PinInput } from './PinInput';

const meta = {
  title: 'Inputs/PinInput',
  component: PinInput,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A row of single-character boxes for one-time codes and PINs. Typing advances, Backspace steps back, and a pasted or autofilled code fills every box.',
          whenToUse: ['Verification codes sent by SMS or email.', 'Short numeric PINs.'],
          whenNotToUse: [
            'Passwords or codes longer than about 8 characters: use PasswordInput or Input.',
            'Codes with a variable length.',
          ],
          keyboard: [
            ['Tab', 'Focus the first empty box (one tab stop for the whole code)'],
            ['0–9 / letters', 'Enter a character and move to the next box'],
            ['Backspace', 'Clear the box, or the previous box if this one is empty'],
            ['Delete', 'Clear the current box'],
            ['← / →', 'Move between filled boxes (mirrored in RTL)'],
            ['Home / End', 'Move to the first box / the first empty box'],
            ['Ctrl/⌘ + V', 'Paste a whole code'],
          ],
          accessibility: [
            'Boxes are grouped with `role="group"` named by the FormField label; each box has its own name, e.g. "Digit 2 of 6".',
            'With `otp`, the first box has `autocomplete="one-time-code"` so the platform can offer the code from SMS or email (WCAG 3.3.8 Accessible Authentication).',
            'Pasting is always allowed: never block it for codes.',
            'Avoid auto-submitting on completion without warning; if you do, keep the code editable afterwards.',
          ],
        }),
      },
    },
  },
  args: { 'aria-label': 'Verification code' },
} satisfies Meta<typeof PinInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const OneTimeCode: Story = {
  render: function OneTimeCodeStory() {
    const [code, setCode] = useState('');
    const [status, setStatus] = useState<'idle' | 'checking' | 'error'>('idle');
    return (
      <VStack gap="4" align="start">
        <FormField
          label="Enter the 6-digit code"
          description="We sent it to •••• 4821. It expires in 10 minutes."
          error={status === 'error' ? 'That code is not right. Check it and try again.' : undefined}
        >
          <PinInput
            otp
            value={code}
            onValueChange={(next) => {
              setCode(next);
              setStatus('idle');
            }}
          />
        </FormField>
        <Button
          disabled={code.length < 6}
          loading={status === 'checking'}
          onClick={() => {
            setStatus('checking');
            window.setTimeout(() => {
              setStatus(code === '123456' ? 'idle' : 'error');
            }, 800);
          }}
        >
          Verify
        </Button>
      </VStack>
    );
  },
};

export const MaskedPin: Story = {
  args: { 'aria-label': 'PIN', length: 4, mask: true, placeholder: '•' },
};

export const Alphanumeric: Story = {
  args: { 'aria-label': 'Recovery code', type: 'alphanumeric', length: 8, size: 'sm' },
};

export const Sizes: Story = {
  render: () => (
    <VStack gap="4" align="start">
      <PinInput aria-label="Small code" size="sm" length={4} defaultValue="12" />
      <PinInput aria-label="Medium code" size="md" length={4} defaultValue="12" />
      <PinInput aria-label="Large code" size="lg" length={4} defaultValue="12" />
    </VStack>
  ),
};

export const Invalid: Story = { args: { invalid: true, defaultValue: '482' } };

export const Disabled: Story = { args: { disabled: true, defaultValue: '123456' } };
