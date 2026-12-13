import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { Button } from '../Button';
import { HStack, VStack } from '../Stack';
import { Text } from '../Typography';
import { Step, Stepper } from './Stepper';

const meta = {
  title: 'Navigation/Stepper',
  component: Stepper,
  subcomponents: { Step },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Shows progress through an ordered set of steps, such as checkout or onboarding. Steps can link back to ones already reached.',
          whenToUse: [
            'Flows of three to seven steps that must be done in order.',
            'Long forms split into stages, so people know how much is left.',
          ],
          whenNotToUse: [
            'Sections that can be visited in any order: use Tabs.',
            'Showing a single percentage of progress: use Progress.',
          ],
          keyboard: [
            ['Tab', 'Move between steps that can be revisited'],
            ['Enter / Space', 'Go to the focused step'],
          ],
          accessibility: [
            'An ordered list; name it with `aria-label` (for example “Checkout progress”).',
            'Each step reads its position and status, e.g. “Step 2 of 4: Shipping, current”. Translate with `labels`.',
            'The current step has `aria-current="step"`, even when its status is `error`.',
            'Status is shown by icon, colour and text, never colour alone.',
            'In narrow containers only the current step shows its title; the others keep it for screen readers.',
          ],
        }),
      },
    },
  },
  args: { activeStep: 1, children: null },
} satisfies Meta<typeof Stepper>;

export default meta;
type Story = StoryObj<typeof meta>;

const checkoutSteps = (
  <>
    <Step title="Cart" />
    <Step title="Shipping" description="Address and delivery" />
    <Step title="Gift message" optional />
    <Step title="Payment" />
    <Step title="Review" />
  </>
);

export const Horizontal: Story = {
  render: (args) => (
    <Stepper {...args} aria-label="Checkout progress">
      {checkoutSteps}
    </Stepper>
  ),
};

export const Vertical: Story = {
  render: (args) => (
    <Stepper {...args} orientation="vertical" aria-label="Checkout progress">
      {checkoutSteps}
    </Stepper>
  ),
};

export const Small: Story = {
  args: { size: 'sm', activeStep: 3 },
  render: (args) => (
    <Stepper {...args} aria-label="Checkout progress">
      {checkoutSteps}
    </Stepper>
  ),
};

export const WithError: Story = {
  render: () => (
    <Stepper activeStep={2} aria-label="Account setup">
      <Step title="Account" />
      <Step title="Verify email" />
      <Step title="Payment" status="error" description="Card was declined" />
      <Step title="Done" />
    </Stepper>
  ),
};

function InteractiveExample() {
  const [active, setActive] = useState(1);
  const titles = ['Dates', 'Guests', 'Room', 'Payment'];
  return (
    <VStack gap="5" align="stretch">
      <Stepper activeStep={active} onStepClick={setActive} aria-label="Booking progress">
        {titles.map((title) => (
          <Step key={title} title={title} />
        ))}
      </Stepper>
      <Text>
        Step {active + 1}: {titles[active]}
      </Text>
      <HStack gap="2">
        <Button variant="secondary" disabled={active === 0} onClick={() => setActive(active - 1)}>
          Back
        </Button>
        <Button
          variant="primary"
          disabled={active === titles.length - 1}
          onClick={() => setActive(active + 1)}
        >
          Continue
        </Button>
      </HStack>
    </VStack>
  );
}

export const ClickableLinear: Story = {
  render: () => <InteractiveExample />,
};

export const ClickableNonLinear: Story = {
  render: () => (
    <Stepper activeStep={0} linear={false} onStepClick={() => undefined} aria-label="Profile">
      <Step title="Basics" />
      <Step title="Photo" />
      <Step title="Preferences" />
    </Stepper>
  ),
};

export const Narrow: Story = {
  render: (args) => (
    <div style={{ inlineSize: '22rem' }}>
      <Stepper {...args} aria-label="Checkout progress">
        {checkoutSteps}
      </Stepper>
    </div>
  ),
};

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <Stepper
        activeStep={1}
        aria-label="خطوات الدفع"
        labels={{
          position: (step, total) => `الخطوة ${String(step)} من ${String(total)}`,
          status: {
            complete: 'مكتملة',
            current: 'الحالية',
            upcoming: 'لم تبدأ',
            error: 'بها أخطاء',
          },
        }}
      >
        <Step title="السلة" />
        <Step title="الشحن" />
        <Step title="الدفع" />
      </Stepper>
    </div>
  ),
};
