import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { FormField } from '../FormField';
import { Link } from '../Link';
import { PasswordInput } from './PasswordInput';

const meta = {
  title: 'Inputs/PasswordInput',
  component: PasswordInput,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A password field with a show/hide toggle, Caps Lock warning and an optional strength meter for new passwords.',
          whenToUse: ['Sign-in, sign-up and change-password forms.'],
          whenNotToUse: ['One-time codes: use PinInput.'],
          keyboard: [
            ['Tab', 'Moves between the field and the show/hide button'],
            ['Enter / Space', 'On the toggle: shows or hides the password'],
          ],
          accessibility: [
            'The toggle is a real button with a constant name ("Show password") and `aria-pressed`, the recommended pattern for toggle buttons.',
            'Paste is never blocked, so password managers work (WCAG 3.3.8 Accessible Authentication).',
            'Caps Lock and strength messages are linked with `aria-describedby` and announced politely.',
            '`autoComplete` defaults to `current-password`, or `new-password` when the strength meter is shown.',
          ],
        }),
      },
    },
  },
  args: {},
  render: (args) => (
    <div style={{ maxInlineSize: '22rem' }}>
      <FormField label="Password" labelAction={<Link href="#reset">Forgot password?</Link>}>
        <PasswordInput {...args} />
      </FormField>
    </div>
  ),
} satisfies Meta<typeof PasswordInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SignIn: Story = {};

export const NewPassword: Story = {
  args: { showStrength: true },
  render: (args) => (
    <div style={{ maxInlineSize: '22rem' }}>
      <FormField label="Create a password" description="Use 12 or more characters.">
        <PasswordInput {...args} />
      </FormField>
    </div>
  ),
};

export const InitiallyVisible: Story = {
  args: { defaultVisible: true, defaultValue: 'tr0ub4dor&3' },
};

export const Invalid: Story = {
  render: () => (
    <div style={{ maxInlineSize: '22rem' }}>
      <FormField label="Password" error="Incorrect password. 2 attempts remaining.">
        <PasswordInput defaultValue="wrong-one" />
      </FormField>
    </div>
  ),
};

export const Disabled: Story = { args: { disabled: true, defaultValue: 'secret' } };
