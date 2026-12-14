import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { FilterIcon, GlobeIcon } from '../../icons';
import { Button } from '../Button';
import { HStack, VStack } from '../Stack';
import { Text } from '../Typography';
import { Tag, TagGroup } from './Tag';

const meta = {
  title: 'Data display/Tag',
  component: Tag,
  subcomponents: { TagGroup },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A compact label people can act on. Give it `onRemove` for a remove button, or `selected`/`defaultSelected` to make it a toggle. Wrap related tags in `TagGroup` so focus is kept when one is removed.',
          whenToUse: [
            'Applied filters, recipients or keywords that can be removed.',
            'Filter chips that switch a facet on and off.',
          ],
          whenNotToUse: [
            'Read-only status or counts: use Badge.',
            'Choosing one option from many: use RadioGroup or a segmented ButtonGroup.',
          ],
          keyboard: [
            ['Tab', 'Moves between toggles and remove buttons'],
            ['Enter / Space', 'Toggles a selectable tag, or presses its remove button'],
            ['Backspace / Delete', 'Removes the focused tag'],
          ],
          accessibility: [
            'The remove button is named “Remove” plus the tag text, so every button in a group has a unique name. Change the word with `removeLabel`.',
            'Selectable tags are toggle buttons with `aria-pressed`; a check mark also shows the state, so colour is not the only cue.',
            'TagGroup is a list, so screen readers announce how many tags there are. After a removal, focus moves to the next tag, the previous one, or the list.',
          ],
        }),
      },
    },
  },
  args: { children: 'Design' },
} satisfies Meta<typeof Tag>;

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
            <Tag key={tone} tone={tone} variant={variant}>
              {tone}
            </Tag>
          ))}
        </HStack>
      ))}
    </VStack>
  ),
};

export const Sizes: Story = {
  render: () => (
    <HStack gap="2" align="center">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Tag key={size} size={size} icon={<GlobeIcon />} onRemove={() => undefined}>
          {size}
        </Tag>
      ))}
    </HStack>
  ),
};

function RemovableDemo() {
  const initial = ['React', 'TypeScript', 'Accessibility', 'Design systems', 'Testing'];
  const [tags, setTags] = useState(initial);
  return (
    <VStack gap="3" align="start">
      <TagGroup aria-label="Skills" emptyText="No skills added.">
        {tags.map((tag) => (
          <Tag
            key={tag}
            tone="accent"
            onRemove={() => {
              setTags((current) => current.filter((item) => item !== tag));
            }}
          >
            {tag}
          </Tag>
        ))}
      </TagGroup>
      <Button
        size="sm"
        variant="secondary"
        onClick={() => {
          setTags(initial);
        }}
      >
        Reset
      </Button>
    </VStack>
  );
}

export const Removable: Story = { render: () => <RemovableDemo /> };

function FilterChipsDemo() {
  const facets = ['Open', 'In review', 'Blocked', 'Done'];
  const [active, setActive] = useState<string[]>(['Open']);
  return (
    <VStack gap="3" align="start">
      <TagGroup aria-label="Status filters">
        {facets.map((facet) => (
          <Tag
            key={facet}
            icon={<FilterIcon />}
            selected={active.includes(facet)}
            onSelectedChange={(selected) => {
              setActive((current) =>
                selected ? [...current, facet] : current.filter((item) => item !== facet),
              );
            }}
          >
            {facet}
          </Tag>
        ))}
      </TagGroup>
      <Text size="sm" tone="muted" aria-live="polite">
        Showing: {active.length > 0 ? active.join(', ') : 'everything'}
      </Text>
    </VStack>
  );
}

export const Selectable: Story = { render: () => <FilterChipsDemo /> };

export const Disabled: Story = {
  render: () => (
    <HStack gap="2">
      <Tag disabled onRemove={() => undefined}>
        Locked filter
      </Tag>
      <Tag disabled defaultSelected onSelectedChange={() => undefined}>
        Unavailable
      </Tag>
    </HStack>
  ),
};

export const LongText: Story = {
  render: () => (
    <div style={{ maxInlineSize: '12rem' }}>
      <Tag onRemove={() => undefined} title="A very long tag label that does not fit">
        A very long tag label that does not fit
      </Tag>
    </div>
  ),
};

export const EmptyGroup: Story = {
  render: () => <TagGroup aria-label="Recipients" emptyText="No recipients yet." />,
};
