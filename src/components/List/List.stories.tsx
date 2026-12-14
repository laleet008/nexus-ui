import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { ChevronRightIcon, FileIcon, FolderIcon, InboxIcon, TrashIcon } from '../../icons';
import { Avatar } from '../Avatar';
import { Badge } from '../Badge';
import { EmptyState } from '../EmptyState';
import { IconButton } from '../IconButton';
import { List, ListItem } from './List';

const meta = {
  title: 'Data display/List',
  component: List,
  subcomponents: { ListItem },
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A semantic list (`ul`, or `ol` with `ordered`) of rows with leading media, a description and trailing content. A row with `href` or `onClick` becomes a link or button that covers the whole row.',
          whenToUse: [
            'Inboxes, files, people and settings rows.',
            'Short ranked results with `ordered`.',
          ],
          whenNotToUse: [
            'Data people compare across columns: use Table or DataGrid.',
            'Choosing options: use RadioGroup, Checkbox or a Listbox-based Select.',
          ],
          keyboard: [
            ['Tab', 'Moves between interactive rows and their trailing actions'],
            ['Enter', 'Follows a row link or presses a row button'],
            ['Space', 'Presses a row button'],
          ],
          accessibility: [
            'Lists keep native list semantics, so screen readers announce how many items there are.',
            'An interactive row is named by its main text only; the description and trailing text are read as surrounding content, not as part of the link name.',
            'Trailing controls are raised above the row link, so they are separate tab stops with their own names.',
            '`current` sets `aria-current` (`page` for links), and is shown with an edge bar as well as colour.',
            'A disabled link keeps the link role with `aria-disabled` and loses its `href`.',
          ],
        }),
      },
    },
  },
} satisfies Meta<typeof List>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <List aria-label="Files" style={{ maxInlineSize: '28rem' }}>
      <ListItem start={<FolderIcon />} description="14 files" end="Yesterday">
        Brand assets
      </ListItem>
      <ListItem start={<FileIcon />} description="PDF · 2.4 MB" end="Mon">
        Q3 report.pdf
      </ListItem>
      <ListItem start={<FileIcon />} description="Figma · 18 MB" end="12 Nov">
        Onboarding flow.fig
      </ListItem>
    </List>
  ),
};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '2rem', maxInlineSize: '28rem' }}>
      {(['plain', 'divided', 'bordered'] as const).map((variant) => (
        <List key={variant} aria-label={`${variant} list`} variant={variant}>
          <ListItem description={`variant="${variant}"`}>First item</ListItem>
          <ListItem>Second item</ListItem>
          <ListItem>Third item</ListItem>
        </List>
      ))}
    </div>
  ),
};

const people = [
  { name: 'Ada Lovelace', role: 'Analyst', unread: 3 },
  { name: 'Grace Hopper', role: 'Compiler lead', unread: 0 },
  { name: 'Alan Turing', role: 'Research', unread: 12 },
];

function ConversationList() {
  const [current, setCurrent] = useState('Ada Lovelace');
  return (
    <List aria-label="Conversations" variant="bordered" style={{ maxInlineSize: '24rem' }}>
      {people.map((person) => (
        <ListItem
          key={person.name}
          start={<Avatar name={person.name} size="sm" decorative />}
          description={person.role}
          current={current === person.name}
          onClick={() => {
            setCurrent(person.name);
          }}
          end={
            person.unread > 0 ? (
              <Badge
                tone="accent"
                variant="solid"
                count={person.unread}
                label={`${String(person.unread)} unread`}
              />
            ) : undefined
          }
        >
          {person.name}
        </ListItem>
      ))}
    </List>
  );
}

export const InteractiveRows: Story = { render: () => <ConversationList /> };

export const LinksWithActions: Story = {
  render: () => (
    <List aria-label="Projects" variant="divided" style={{ maxInlineSize: '28rem' }}>
      {['Website redesign', 'Mobile app', 'Billing migration'].map((project) => (
        <ListItem
          key={project}
          href="#project"
          start={<FolderIcon />}
          end={
            <>
              <IconButton label={`Delete ${project}`} icon={<TrashIcon />} size="sm" />
              <ChevronRightIcon aria-hidden="true" />
            </>
          }
        >
          {project}
        </ListItem>
      ))}
      <ListItem href="#archived" disabled start={<FolderIcon />} description="Archived">
        Legacy portal
      </ListItem>
    </List>
  ),
};

export const Ordered: Story = {
  render: () => (
    <List
      ordered
      aria-label="Top pages"
      density="compact"
      variant="divided"
      style={{ maxInlineSize: '24rem' }}
    >
      <ListItem end="12,400">/pricing</ListItem>
      <ListItem end="9,120">/docs/getting-started</ListItem>
      <ListItem end="4,870">/blog/release-notes</ListItem>
    </List>
  ),
};

export const Empty: Story = {
  render: () => (
    <List
      aria-label="Inbox"
      emptyState={
        <EmptyState
          icon={<InboxIcon />}
          title="Inbox zero"
          description="New messages show up here."
        />
      }
    />
  ),
};
