import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { StarIcon } from '../../icons';
import { HStack, VStack } from '../Stack';
import { Text } from '../Typography';
import { Badge } from './Badge';

const meta = {
  title: 'Data display/Badge',
  component: Badge,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary: 'A short, non-interactive label for status, category or a count.',
          whenToUse: [
            'Statuses in tables and cards: Active, Pending, Failed.',
            'Counts next to navigation items or tabs.',
          ],
          whenNotToUse: [
            'Filters people can toggle or remove: use Tag.',
            'Long text: badges are one or two words.',
          ],
          keyboard: [['—', 'Not interactive']],
          accessibility: [
            'Text is read as part of the surrounding content; make sure it makes sense in context (“Status: Pending”).',
            'A bare number is ambiguous: pass `label` (“12 unread messages”), which is read instead of the visible number.',
            'Tone is never the only signal: the text carries the meaning, and every tone meets contrast in light and dark themes.',
          ],
        }),
      },
    },
  },
  args: { children: 'Active', tone: 'success' },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const tones = ['neutral', 'accent', 'info', 'success', 'warning', 'danger'] as const;

export const TonesAndVariants: Story = {
  render: () => (
    <VStack gap="3" align="start">
      {(['subtle', 'solid', 'outline'] as const).map((variant) => (
        <HStack key={variant} gap="2" wrap>
          {tones.map((tone) => (
            <Badge key={tone} tone={tone} variant={variant}>
              {tone}
            </Badge>
          ))}
        </HStack>
      ))}
    </VStack>
  ),
};

export const WithDotAndIcon: Story = {
  render: () => (
    <HStack gap="2">
      <Badge tone="success" dot>
        Online
      </Badge>
      <Badge tone="warning" dot>
        Degraded
      </Badge>
      <Badge tone="accent" icon={<StarIcon />}>
        Featured
      </Badge>
    </HStack>
  ),
};

export const Counts: Story = {
  render: () => (
    <HStack gap="3">
      <Badge count={3} tone="accent" variant="solid" label="3 new messages" />
      <Badge count={42} tone="danger" variant="solid" label="42 errors" />
      <Badge count={1280} tone="neutral" label="1,280 items" />
    </HStack>
  ),
};

export const Sizes: Story = {
  render: () => (
    <HStack gap="2">
      <Badge size="sm">Small</Badge>
      <Badge>Medium</Badge>
    </HStack>
  ),
};

export const InContext: Story = {
  render: () => (
    <Text>
      Invoice #1042 <Badge tone="warning">Overdue</Badge>
    </Text>
  ),
};
