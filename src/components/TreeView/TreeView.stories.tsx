import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { componentDocs } from '../../docs/componentDocs';
import { FileIcon, FolderIcon } from '../../icons';
import { VStack } from '../Stack';
import { Text } from '../Typography';
import { TreeView } from './TreeView';
import type { TreeNode } from './treeUtils';

const meta = {
  title: 'Navigation/TreeView',
  component: TreeView,
  parameters: {
    docs: {
      description: {
        component: componentDocs({
          summary:
            'A hierarchical list such as files and folders, following the WAI-ARIA tree view pattern. Single or multiple selection, lazy loading and typeahead.',
          whenToUse: [
            'Browsing and choosing from nested data: file systems, categories, org charts.',
          ],
          whenNotToUse: [
            'Site navigation with links: use Sidebar with groups.',
            'Two levels or fewer that people rarely collapse: a grouped List is simpler.',
          ],
          keyboard: [
            ['↓ / ↑', 'Next or previous visible node'],
            ['→ (← in RTL)', 'Expand a closed parent, or move to its first child'],
            ['← (→ in RTL)', 'Collapse an open parent, or move to the parent'],
            ['Home / End', 'First or last visible node'],
            ['Enter', 'Select (single mode) and run `onAction`'],
            ['Space', 'Select, or toggle selection in multiple mode'],
            ['Shift + ↓ / ↑', 'Move and toggle selection (multiple mode)'],
            ['Ctrl/⌘ + A', 'Select every node (multiple mode)'],
            ['*', 'Expand all siblings of the focused node'],
            ['Letters', 'Jump to the next node starting with the typed text'],
          ],
          accessibility: [
            '`role="tree"` with `treeitem`s that carry `aria-level`, `aria-posinset`, `aria-setsize`, `aria-expanded` and `aria-selected`; children sit in `role="group"`.',
            'Each item is named by its own label, not by the text of its open children.',
            'One item is in the tab order (roving tabindex); it starts at the first selected node.',
            'Nodes loading children have `aria-busy="true"` and a spinner.',
            'Name the tree with `aria-label` or `aria-labelledby`.',
          ],
        }),
      },
    },
  },
  args: { items: [], 'aria-label': 'Files' },
} satisfies Meta<typeof TreeView>;

export default meta;
type Story = StoryObj<typeof meta>;

const folder = (id: string, label: string, children: TreeNode[]): TreeNode => ({
  id,
  label,
  icon: <FolderIcon />,
  children,
});
const file = (id: string, label: string, disabled = false): TreeNode => ({
  id,
  label,
  icon: <FileIcon />,
  disabled,
});

const project: TreeNode[] = [
  folder('src', 'src', [
    folder('components', 'components', [
      file('button', 'Button.tsx'),
      file('card', 'Card.tsx'),
      file('dialog', 'Dialog.tsx'),
    ]),
    folder('hooks', 'hooks', [file('use-media', 'useMediaQuery.ts')]),
    file('index', 'index.ts'),
  ]),
  folder('docs', 'docs', [file('readme', 'README.md'), file('changelog', 'CHANGELOG.md')]),
  file('env', '.env (locked)', true),
  file('package', 'package.json'),
];

export const Default: Story = {
  args: { items: project, defaultExpanded: ['src'], defaultSelected: ['index'] },
};

function MultipleExample() {
  const [selected, setSelected] = useState<string[]>(['button', 'card']);
  return (
    <VStack gap="3" align="stretch" style={{ maxInlineSize: '22rem' }}>
      <TreeView
        aria-label="Files to export"
        items={project}
        selectionMode="multiple"
        selected={selected}
        onSelectedChange={setSelected}
        defaultExpanded={['src', 'components']}
      />
      <Text size="sm" tone="muted">
        {selected.length} selected: {selected.join(', ') || 'none'}
      </Text>
    </VStack>
  );
}

export const MultipleSelection: Story = {
  render: () => <MultipleExample />,
};

export const NoSelection: Story = {
  args: { items: project, selectionMode: 'none', defaultExpanded: ['docs'] },
};

export const Small: Story = {
  args: { items: project, size: 'sm', defaultExpanded: ['src', 'components'] },
};

export const WithoutGuides: Story = {
  args: { items: project, showGuides: false, defaultExpanded: ['src', 'components'] },
};

function LazyExample() {
  const [items, setItems] = useState<TreeNode[]>([
    { id: 'eu', label: 'Europe', icon: <FolderIcon />, hasChildren: true },
    { id: 'asia', label: 'Asia', icon: <FolderIcon />, hasChildren: true },
  ]);
  const load = async (node: TreeNode) => {
    // Stands in for a network request.
    await new Promise((resolve) => setTimeout(resolve, 900));
    const children =
      node.id === 'eu'
        ? [file('lisbon', 'Lisbon'), file('berlin', 'Berlin'), file('oslo', 'Oslo')]
        : [file('tokyo', 'Tokyo'), file('seoul', 'Seoul')];
    setItems((current) =>
      current.map((item) => (item.id === node.id ? { ...item, children } : item)),
    );
  };
  return <TreeView aria-label="Offices" items={items} onLoadChildren={load} />;
}

export const LazyLoading: Story = {
  render: () => <LazyExample />,
};

function ActionExample() {
  const [opened, setOpened] = useState('nothing yet');
  return (
    <VStack gap="3" align="stretch" style={{ maxInlineSize: '22rem' }}>
      <TreeView
        aria-label="Project files"
        items={project}
        defaultExpanded={['src']}
        onAction={(node) => {
          if (!node.children) setOpened(node.label);
        }}
      />
      <Text size="sm" tone="muted">
        Opened: {opened}
      </Text>
    </VStack>
  );
}

export const OpenOnAction: Story = {
  render: () => <ActionExample />,
};

export const CustomLabels: Story = {
  args: {
    items: project,
    defaultExpanded: ['src'],
    renderLabel: (node, state) =>
      node.children
        ? `${node.label} (${String(node.children.length)})`
        : `${node.label}${state.selected ? ' ✓' : ''}`,
  },
};

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <TreeView
        aria-label="الملفات"
        defaultExpanded={['a']}
        items={[
          folder('a', 'المستندات', [file('b', 'تقرير.pdf'), file('c', 'ميزانية.xlsx')]),
          folder('d', 'الصور', [file('e', 'شعار.png')]),
        ]}
      />
    </div>
  ),
};
