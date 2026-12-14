import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { Button } from '../Button';
import { HStack, VStack } from '../Stack';
import { Progress, ProgressCircle } from './Progress';

const meta = {
  title: 'Feedback/Progress',
  component: Progress,
  subcomponents: { ProgressCircle },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Shows how far a task has got, as a bar or a circle. Without a value it shows an indeterminate animation.',
          whenToUse: [
            'Uploads, exports, imports and other tasks that take more than a second or two.',
            'Quota or completion figures, such as “7 of 10 steps done”.',
          ],
          whenNotToUse: [
            'Short waits with no measurable progress: use Spinner.',
            'Placeholder layout while content loads: use Skeleton.',
            'Moving between steps of a flow: use Stepper.',
          ],
          keyboard: [['—', 'Not interactive']],
          accessibility: [
            '`role="progressbar"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `aria-valuetext`; it is named by `label` or `aria-label`.',
            'Indeterminate bars omit `aria-valuenow`, which tells assistive technology the amount is unknown.',
            'Use `formatValue` for meaningful text such as “3 of 8 files”.',
            'Screen readers do not announce each change; announce completion separately (for example with a Toast).',
            'Animations stop under reduced motion; forced-colors mode uses system colours.',
          ],
        }),
      },
    },
  },
  args: { label: 'Uploading photos', value: 64, showValue: true },
} satisfies Meta<typeof Progress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Indeterminate: Story = {
  args: { label: 'Preparing your export', value: undefined },
};

export const Sizes: Story = {
  render: () => (
    <VStack gap="4" align="stretch">
      <Progress label="Small" size="sm" value={30} />
      <Progress label="Medium" value={55} />
      <Progress label="Large" size="lg" value={80} />
    </VStack>
  ),
};

export const Tones: Story = {
  render: () => (
    <VStack gap="4" align="stretch">
      <Progress label="Storage used" value={42} showValue tone="success" />
      <Progress label="Monthly emails" value={87} showValue tone="warning" />
      <Progress label="API quota" value={99} showValue tone="danger" />
    </VStack>
  ),
};

export const CustomFormat: Story = {
  args: {
    label: 'Files imported',
    value: 3,
    max: 8,
    formatValue: (value: number) => `${String(value)} of 8 files`,
  },
};

export const Circle: Story = {
  render: () => (
    <HStack gap="6">
      <ProgressCircle aria-label="Small" size="sm" value={40} />
      <ProgressCircle label="Syncing" value={65} showValue />
      <ProgressCircle label="Backup" size="lg" value={90} showValue tone="success" />
      <ProgressCircle label="Connecting" />
    </HStack>
  ),
};

function SimulatedExample() {
  const [value, setValue] = useState(0);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setValue((current) => {
        const next = Math.min(current + Math.random() * 12, 100);
        if (next >= 100) setRunning(false);
        return next;
      });
    }, 300);
    return () => {
      window.clearInterval(timer);
    };
  }, [running]);
  return (
    <VStack gap="3" align="stretch">
      <Progress
        label="Uploading video.mp4"
        value={value}
        showValue
        tone={value >= 100 ? 'success' : 'accent'}
      />
      <HStack gap="2">
        <Button
          size="sm"
          onClick={() => {
            setValue(0);
            setRunning(true);
          }}
        >
          Start
        </Button>
      </HStack>
    </VStack>
  );
}

export const Animated: Story = {
  render: () => <SimulatedExample />,
};

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <VStack gap="4" align="stretch">
        <Progress label="جارٍ الرفع" value={40} showValue />
        <Progress label="جارٍ التحضير" />
      </VStack>
    </div>
  ),
};
