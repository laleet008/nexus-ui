import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentDocs } from '../../docs/componentDocs';
import { FolderIcon, InboxIcon, PlusIcon, SearchIcon, UploadIcon } from '../../icons';
import { Button } from '../Button';
import { Link } from '../Link';
import { EmptyState } from './EmptyState';

const meta = {
  title: 'Feedback/EmptyState',
  component: EmptyState,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'Fills the space where content would be when there is none: a first-run screen, an empty list or a search with no results. Explains why, and offers the next step.',
          whenToUse: [
            'Lists, tables and dashboards with nothing to show yet.',
            'Searches and filters that match nothing (suggest clearing filters).',
          ],
          whenNotToUse: [
            'Content still loading: use Skeleton.',
            'Errors that stopped the content loading: use Alert with a retry action.',
          ],
          keyboard: [['Tab', 'Reach the actions']],
          accessibility: [
            'The title is a real heading; set `headingLevel` to fit the page outline (default 2).',
            'The icon or illustration is decorative and hidden from assistive technology.',
            'When results empty out after a search, announce it with a live region (CommandPalette and Combobox do this).',
          ],
        }),
      },
    },
  },
  args: {
    title: 'No projects yet',
    description: 'Projects keep tasks, files and conversations for one piece of work together.',
    icon: <FolderIcon />,
    actions: <Button startIcon={<PlusIcon />}>Create project</Button>,
  },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NoResults: Story = {
  args: {
    title: 'No results for “quarterly”',
    description: 'Check the spelling, or try fewer filters.',
    icon: <SearchIcon />,
    actions: (
      <Button variant="secondary" size="sm">
        Clear filters
      </Button>
    ),
  },
};

export const AllDone: Story = {
  args: {
    title: 'You’re all caught up',
    description: 'New notifications will appear here.',
    icon: <InboxIcon />,
    actions: undefined,
    size: 'sm',
  },
};

export const DropZone: Story = {
  args: {
    variant: 'dashed',
    title: 'Upload your first file',
    description:
      'Drag files here, or choose them from your computer. PDF, PNG and JPG up to 20 MB.',
    icon: <UploadIcon />,
    actions: (
      <>
        <Button>Choose files</Button>
        <Button variant="ghost">Import from Drive</Button>
      </>
    ),
  },
};

export const Large: Story = {
  args: {
    size: 'lg',
    children: (
      <Link href="#guide" variant="standalone">
        Read the getting started guide
      </Link>
    ),
  },
};
