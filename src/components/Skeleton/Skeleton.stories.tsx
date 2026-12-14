import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { Button } from '../Button';
import { HStack, VStack } from '../Stack';
import { Text } from '../Typography';
import { Skeleton, SkeletonGroup, SkeletonText } from './Skeleton';

const meta = {
  title: 'Feedback/Skeleton',
  component: Skeleton,
  subcomponents: { SkeletonText, SkeletonGroup },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Placeholder shapes that hint at the layout of content while it loads, reducing layout shift and perceived wait.',
          whenToUse: ['First load of cards, lists and profiles whose shape is known in advance.'],
          whenNotToUse: [
            'Actions in progress, such as saving: use a loading Button or Spinner.',
            'Long tasks with measurable progress: use Progress.',
            'Loads under about 300 ms: show nothing to avoid flicker.',
          ],
          keyboard: [['—', 'Not interactive']],
          accessibility: [
            'Every shape is `aria-hidden`; wrap them in `SkeletonGroup`, which sets `aria-busy` and provides a spoken `label`.',
            'Move focus or announce when the content arrives only if the person asked for it.',
            'Animations stop under reduced motion; forced-colors mode shows dashed outlines.',
          ],
        }),
      },
    },
  },
  args: { variant: 'text', width: '16rem' },
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <VStack gap="4" align="stretch" style={{ maxInlineSize: '24rem' }}>
      <Skeleton variant="text" width="60%" />
      <Skeleton variant="circle" />
      <Skeleton variant="rect" height={120} />
    </VStack>
  ),
};

export const Animations: Story = {
  render: () => (
    <VStack gap="3" align="stretch" style={{ maxInlineSize: '24rem' }}>
      <Skeleton animation="wave" />
      <Skeleton animation="pulse" />
      <Skeleton animation="none" />
    </VStack>
  ),
};

export const Paragraph: Story = {
  render: () => <SkeletonText lines={4} width="28rem" />,
};

function ProfilePlaceholder() {
  return (
    <HStack gap="3" align="start">
      <Skeleton variant="circle" width={48} height={48} />
      <VStack gap="1" align="stretch" style={{ flex: 1 }}>
        <Skeleton width="40%" />
        <SkeletonText lines={2} />
      </VStack>
    </HStack>
  );
}

function LoadingExample() {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => setLoading(false), 2000);
    return () => {
      window.clearTimeout(timer);
    };
  }, [loading]);
  return (
    <VStack gap="4" align="stretch" style={{ maxInlineSize: '28rem' }}>
      <SkeletonGroup
        loading={loading}
        label="Loading profile"
        content={
          <VStack gap="1" align="start">
            <Text weight="semibold">Ana Lima</Text>
            <Text size="sm" tone="muted">
              Product designer in Lisbon. Works on the design system and onboarding.
            </Text>
          </VStack>
        }
      >
        <ProfilePlaceholder />
      </SkeletonGroup>
      <Button size="sm" variant="secondary" onClick={() => setLoading(true)}>
        Reload
      </Button>
    </VStack>
  );
}

export const LoadingThenContent: Story = {
  render: () => <LoadingExample />,
};

export const CardGrid: Story = {
  render: () => (
    <SkeletonGroup label="Loading projects">
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(12rem, 1fr))',
          gap: '1rem',
        }}
      >
        {Array.from({ length: 6 }, (_, index) => (
          <VStack key={index} gap="2" align="stretch">
            <Skeleton variant="rect" height={96} />
            <Skeleton width="70%" />
            <Skeleton width="40%" />
          </VStack>
        ))}
      </div>
    </SkeletonGroup>
  ),
};
