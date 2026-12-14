import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { HStack, VStack } from '../Stack';
import { Text } from '../Typography';
import { Avatar, AvatarGroup } from './Avatar';

/** A self-contained portrait so the stories work offline. */
function portrait(hue: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="hsl(${String(hue)} 55% 55%)"/><circle cx="40" cy="32" r="14" fill="hsl(${String(hue)} 40% 88%)"/><path d="M14 80c2-16 13-24 26-24s24 8 26 24z" fill="hsl(${String(hue)} 40% 88%)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const meta = {
  title: 'Data display/Avatar',
  component: Avatar,
  subcomponents: { AvatarGroup },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A picture of a person or organisation. While the image loads, or if it fails, it shows initials from `name` (on a colour derived from the name), then a person icon.',
          whenToUse: [
            'Identifying people in lists, comments, menus and headers.',
            'Showing who is involved with `AvatarGroup`.',
          ],
          whenNotToUse: ['Decorative illustration or product imagery: use a plain image.'],
          accessibility: [
            'The avatar is one image named after the person; a status is added to the name (“Ada Lovelace, Online”).',
            'When the name is printed next to it, set `decorative` so it is not read twice.',
            'Status dots differ in shape as well as colour: busy has a bar and offline is hollow.',
            'AvatarGroup is a group; give it an `aria-label`. The “+N” counter is named “N more” (`moreLabel` to translate).',
          ],
        }),
      },
    },
  },
  args: { name: 'Ada Lovelace' },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithImage: Story = { args: { src: portrait(210) } };

export const Fallbacks: Story = {
  render: () => (
    <HStack gap="3">
      <Avatar name="Grace Hopper" src="/missing-avatar.png" />
      <Avatar name="Alan Turing" />
      <Avatar name="Acme Inc" fallback="A" shape="square" color="accent" />
      <Avatar />
    </HStack>
  ),
};

export const Sizes: Story = {
  render: () => (
    <HStack gap="3" align="center">
      {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((size) => (
        <Avatar key={size} name="Katherine Johnson" size={size} status="online" />
      ))}
    </HStack>
  ),
};

export const Shapes: Story = {
  render: () => (
    <HStack gap="3">
      <Avatar name="Ada Lovelace" src={portrait(20)} />
      <Avatar name="Nexus Labs" shape="square" />
    </HStack>
  ),
};

export const Statuses: Story = {
  render: () => (
    <HStack gap="4">
      {(['online', 'away', 'busy', 'offline'] as const).map((status, index) => (
        <Avatar
          key={status}
          name="Linus Pauling"
          src={portrait(90 * index)}
          status={status}
          size="lg"
        />
      ))}
    </HStack>
  ),
};

export const Colours: Story = {
  render: () => (
    <HStack gap="2" wrap>
      {[
        'Ada Lovelace',
        'Grace Hopper',
        'Alan Turing',
        'Margaret Hamilton',
        'Ken Thompson',
        'Barbara Liskov',
      ].map((name) => (
        <Avatar key={name} name={name} />
      ))}
    </HStack>
  ),
};

export const Group: Story = {
  render: () => (
    <VStack gap="4" align="start">
      <AvatarGroup aria-label="Project members" max={4}>
        {['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Margaret Hamilton', 'Ken Thompson'].map(
          (name, index) => (
            <Avatar
              key={name}
              name={name}
              src={index % 2 === 0 ? portrait(index * 60) : undefined}
            />
          ),
        )}
      </AvatarGroup>
      <AvatarGroup aria-label="Attendees" size="sm" total={128}>
        <Avatar name="Barbara Liskov" />
        <Avatar name="Donald Knuth" />
        <Avatar name="Frances Allen" />
      </AvatarGroup>
    </VStack>
  ),
};

export const WithName: Story = {
  render: () => (
    <HStack gap="3" align="center">
      <Avatar name="Grace Hopper" src={portrait(300)} decorative />
      <div>
        <Text weight="semibold">Grace Hopper</Text>
        <Text size="sm" tone="muted">
          Rear admiral
        </Text>
      </div>
    </HStack>
  ),
};
