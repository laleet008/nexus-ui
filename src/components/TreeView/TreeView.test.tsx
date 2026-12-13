import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/axe';
import { TreeView, type TreeViewProps } from './TreeView';
import { flattenTree, getSiblingParentIds, getVisibleNodes, type TreeNode } from './treeUtils';

const files: TreeNode[] = [
  {
    id: 'src',
    label: 'src',
    children: [
      {
        id: 'components',
        label: 'components',
        children: [
          { id: 'button', label: 'Button.tsx' },
          { id: 'card', label: 'Card.tsx' },
        ],
      },
      { id: 'index', label: 'index.ts' },
    ],
  },
  { id: 'docs', label: 'docs', children: [{ id: 'readme', label: 'README.md' }] },
  { id: 'license', label: 'LICENSE', disabled: true },
  { id: 'package', label: 'package.json' },
];

function Example(props: Partial<TreeViewProps>) {
  return <TreeView aria-label="Files" items={files} {...props} />;
}

const item = (name: string) => screen.getByRole('treeitem', { name });

describe('treeUtils', () => {
  it('lists visible nodes with levels and positions', () => {
    const visible = getVisibleNodes(files, new Set(['src']));
    expect(visible.map((entry) => `${entry.node.id}:${String(entry.level)}`)).toEqual([
      'src:1',
      'components:2',
      'index:2',
      'docs:1',
      'license:1',
      'package:1',
    ]);
    expect(visible[2]).toMatchObject({ parentId: 'src', position: 2, siblingCount: 2 });
  });

  it('flattens the tree and finds sibling parents', () => {
    expect(flattenTree(files)).toHaveLength(9);
    expect(getSiblingParentIds(files, 'package')).toEqual(['src', 'docs']);
    expect(getSiblingParentIds(files, 'button')).toEqual([]);
    expect(getSiblingParentIds(files, 'index')).toEqual(['components']);
    expect(getSiblingParentIds(files, 'missing')).toEqual([]);
  });
});

describe('TreeView', () => {
  it('renders a tree with levels, positions and expansion state', () => {
    render(<Example defaultExpanded={['src']} />);
    const tree = screen.getByRole('tree', { name: 'Files' });
    expect(tree).not.toHaveAttribute('aria-multiselectable');
    const src = item('src');
    expect(src).toHaveAttribute('aria-expanded', 'true');
    expect(src).toHaveAttribute('aria-level', '1');
    expect(src).toHaveAttribute('aria-posinset', '1');
    expect(src).toHaveAttribute('aria-setsize', '4');
    expect(item('index.ts')).toHaveAttribute('aria-level', '2');
    expect(item('index.ts')).not.toHaveAttribute('aria-expanded');
    expect(item('index.ts')).toHaveAttribute('aria-selected', 'false');
    expect(item('docs')).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('treeitem', { name: 'README.md' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('group')).toHaveLength(1);
    expect(src).toHaveAttribute('tabindex', '0');
    expect(item('docs')).toHaveAttribute('tabindex', '-1');
    expect(item('LICENSE')).toHaveAttribute('aria-disabled', 'true');
  });

  it('moves, expands and collapses with the arrow keys', async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    render(<Example onExpandedChange={onExpandedChange} />);
    await user.tab();
    expect(item('src')).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(onExpandedChange).toHaveBeenLastCalledWith(['src']);
    expect(item('src')).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(item('components')).toHaveFocus();
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(item('Button.tsx')).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(item('Button.tsx')).toHaveFocus();
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(item('index.ts')).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(item('src')).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(item('src')).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard('{ArrowLeft}');
    expect(item('src')).toHaveFocus();
    await user.keyboard('{End}');
    expect(item('package.json')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(item('package.json')).toHaveFocus();
    await user.keyboard('{Home}{ArrowUp}');
    expect(item('src')).toHaveFocus();
  });

  it('mirrors left and right in RTL', async () => {
    const user = userEvent.setup();
    render(
      <div dir="rtl">
        <Example />
      </div>,
    );
    await user.tab();
    await user.keyboard('{ArrowLeft}');
    expect(item('src')).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{ArrowRight}');
    expect(item('src')).toHaveAttribute('aria-expanded', 'false');
  });

  it('expands all sibling parents with *', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.tab();
    await user.keyboard('*');
    expect(item('src')).toHaveAttribute('aria-expanded', 'true');
    expect(item('docs')).toHaveAttribute('aria-expanded', 'true');
    expect(item('components')).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard('*');
    expect(item('docs')).toHaveAttribute('aria-expanded', 'true');
  });

  it('selects one node with Enter, Space or a click, and runs the action', async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    const onAction = vi.fn();
    render(<Example onSelectedChange={onSelectedChange} onAction={onAction} />);
    await user.tab();
    await user.keyboard('{End}{Enter}');
    expect(onSelectedChange).toHaveBeenLastCalledWith(['package']);
    expect(onAction).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'package' }));
    expect(item('package.json')).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{Home} ');
    expect(onSelectedChange).toHaveBeenLastCalledWith(['src']);
    await user.click(screen.getByText('docs'));
    expect(onSelectedChange).toHaveBeenLastCalledWith(['docs']);
    expect(item('docs')).toHaveFocus();
    expect(item('docs')).toHaveAttribute('aria-expanded', 'false');
  });

  it('ignores disabled nodes', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(<Example onAction={onAction} />);
    await user.click(screen.getByText('LICENSE'));
    expect(item('LICENSE')).toHaveFocus();
    expect(item('LICENSE')).toHaveAttribute('aria-selected', 'false');
    await user.keyboard('{Enter} ');
    expect(onAction).not.toHaveBeenCalled();
    expect(item('LICENSE')).toHaveAttribute('aria-selected', 'false');
  });

  it('toggles from the chevron without selecting', async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    const { container } = render(<Example onSelectedChange={onSelectedChange} />);
    const chevron = container.querySelector('[data-id="docs"] [class~="toggle"]');
    if (!chevron) throw new Error('missing toggle');
    await user.click(chevron);
    expect(item('docs')).toHaveAttribute('aria-expanded', 'true');
    expect(item('docs')).toHaveFocus();
    expect(onSelectedChange).not.toHaveBeenCalled();
    const leafToggle = container.querySelector('[data-id="package"] [class~="toggle"]');
    if (!leafToggle) throw new Error('missing toggle');
    await user.click(leafToggle);
    expect(onSelectedChange).toHaveBeenLastCalledWith(['package']);
  });

  it('supports multiple selection with Space, Shift+arrows, Ctrl/Cmd+click and Ctrl+A', async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    render(<Example selectionMode="multiple" onSelectedChange={onSelectedChange} />);
    expect(screen.getByRole('tree')).toHaveAttribute('aria-multiselectable', 'true');
    await user.tab();
    await user.keyboard(' ');
    expect(onSelectedChange).toHaveBeenLastCalledWith(['src']);
    await user.keyboard('{Shift>}{ArrowDown}{/Shift}');
    expect(onSelectedChange).toHaveBeenLastCalledWith(['src', 'docs']);
    await user.keyboard(' ');
    expect(onSelectedChange).toHaveBeenLastCalledWith(['src']);
    await user.keyboard('{Enter}');
    expect(item('docs')).toHaveAttribute('aria-selected', 'false');
    await user.keyboard('{Control>}');
    await user.click(screen.getByText('package.json'));
    await user.keyboard('{/Control}');
    expect(onSelectedChange).toHaveBeenLastCalledWith(['src', 'package']);
    await user.click(screen.getByText('docs'));
    expect(onSelectedChange).toHaveBeenLastCalledWith(['docs']);
    item('docs').focus();
    await user.keyboard('{Control>}a{/Control}');
    expect(onSelectedChange).toHaveBeenLastCalledWith([
      'src',
      'components',
      'button',
      'card',
      'index',
      'docs',
      'readme',
      'package',
    ]);
  });

  it('expands parents on click when nothing can be selected', async () => {
    const user = userEvent.setup();
    render(<Example selectionMode="none" />);
    expect(item('src')).not.toHaveAttribute('aria-selected');
    await user.click(screen.getByText('src'));
    expect(item('src')).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard(' ');
    expect(item('src')).not.toHaveAttribute('aria-selected');
  });

  it('jumps with typeahead', async () => {
    const user = userEvent.setup();
    render(<Example defaultExpanded={['src']} />);
    await user.tab();
    await user.keyboard('p');
    expect(item('package.json')).toHaveFocus();
    await user.keyboard('{Home}');
    await new Promise((resolve) => setTimeout(resolve, 600));
    await user.keyboard('in');
    expect(item('index.ts')).toHaveFocus();
  });

  it('starts with focus on the first visible selected node and keeps focus valid', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Example defaultSelected={['index']} defaultExpanded={['src']} />);
    expect(item('index.ts')).toHaveAttribute('tabindex', '0');
    rerender(<Example defaultSelected={['index']} expanded={[]} />);
    expect(item('src')).toHaveAttribute('tabindex', '0');
    await user.tab();
    expect(item('src')).toHaveFocus();
  });

  it('loads children on demand and marks the node busy meanwhile', async () => {
    const user = userEvent.setup();
    let resolveLoad: () => void = () => undefined;
    function Lazy() {
      const [items, setItems] = useState<TreeNode[]>([
        { id: 'remote', label: 'Remote', hasChildren: true },
      ]);
      return (
        <TreeView
          aria-label="Remote files"
          items={items}
          onLoadChildren={(node) =>
            new Promise<void>((resolve) => {
              resolveLoad = () => {
                setItems([{ ...node, children: [{ id: 'child', label: 'Fetched.txt' }] }]);
                resolve();
              };
            })
          }
        />
      );
    }
    render(<Lazy />);
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(item('Remote')).toHaveAttribute('aria-busy', 'true');
    expect(item('Remote')).toHaveAttribute('aria-expanded', 'true');
    await act(async () => {
      resolveLoad();
      await Promise.resolve();
    });
    expect(item('Remote')).not.toHaveAttribute('aria-busy');
    expect(item('Fetched.txt')).toBeInTheDocument();
  });

  it('renders custom labels and leaves other keys alone', async () => {
    const user = userEvent.setup();
    const onKeyDown = vi.fn();
    render(
      <Example
        onKeyDown={onKeyDown}
        size="sm"
        showGuides={false}
        renderLabel={(node, state) => `${node.label} (level ${String(state.level)})`}
      />,
    );
    expect(item('src (level 1)')).toBeInTheDocument();
    await user.tab();
    await user.keyboard('{F2}');
    expect(onKeyDown).toHaveBeenCalled();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <Example selectionMode="multiple" defaultExpanded={['src', 'components']} />,
    );
    await expectNoA11yViolations(container);
  });
});
