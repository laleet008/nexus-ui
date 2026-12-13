import {
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { useTypeahead } from '../../hooks/useTypeahead';
import { ChevronRightIcon } from '../../icons';
import { cx } from '../../utils/cx';
import { focusElement, isRtl } from '../../utils/dom';
import { isPrintableKey } from '../../utils/keyboard';
import { Spinner } from '../Spinner';
import {
  flattenTree,
  getSiblingParentIds,
  getVisibleNodes,
  isParent,
  type TreeNode,
  type VisibleNode,
} from './treeUtils';
import styles from './TreeView.module.css';

export type TreeSelectionMode = 'none' | 'single' | 'multiple';

export interface TreeNodeState {
  expanded: boolean;
  selected: boolean;
  level: number;
  loading: boolean;
}

export interface TreeViewProps extends Omit<
  HTMLAttributes<HTMLUListElement>,
  'onSelect' | 'defaultValue'
> {
  items: readonly TreeNode[];
  selectionMode?: TreeSelectionMode;
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  /** The node's main action: Enter, or a click. Use it to open files or pages. */
  onAction?: (node: TreeNode) => void;
  /** Called when a node with `hasChildren` and no `children` expands. */
  onLoadChildren?: (node: TreeNode) => Promise<void>;
  /** Custom content for a node's label. */
  renderLabel?: (node: TreeNode, state: TreeNodeState) => ReactNode;
  size?: 'sm' | 'md';
  /** Draw lines that connect children to their parent. */
  showGuides?: boolean;
  ref?: Ref<HTMLUListElement>;
}

const EMPTY: string[] = [];

/**
 * A hierarchical list, such as files and folders, following the WAI-ARIA tree
 * view pattern: arrow keys move and expand, typing jumps to a node, and
 * nodes can be single- or multi-selected.
 */
export function TreeView({
  items,
  selectionMode = 'single',
  selected: selectedProp,
  defaultSelected = EMPTY,
  onSelectedChange,
  expanded: expandedProp,
  defaultExpanded = EMPTY,
  onExpandedChange,
  onAction,
  onLoadChildren,
  renderLabel,
  size = 'md',
  showGuides = true,
  className,
  onKeyDown,
  ...props
}: TreeViewProps) {
  const [selectedIds, setSelectedIds] = useControllableState({
    value: selectedProp,
    defaultValue: defaultSelected,
    onChange: onSelectedChange,
  });
  const [expandedIds, setExpandedIds] = useControllableState({
    value: expandedProp,
    defaultValue: defaultExpanded,
    onChange: onExpandedChange,
  });
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [loadingIds, setLoadingIds] = useState<ReadonlySet<string>>(new Set());
  const elements = useRef(new Map<string, HTMLLIElement>());
  const typeahead = useTypeahead();
  const baseId = useId();

  const expanded = useMemo(() => new Set(expandedIds), [expandedIds]);
  const selected = useMemo(() => new Set(selectedIds), [selectedIds]);
  const visible = useMemo(() => getVisibleNodes(items, expanded), [items, expanded]);
  const byId = useMemo(() => new Map(visible.map((entry) => [entry.node.id, entry])), [visible]);

  // The tabbable node: the focused one if still visible, else the first
  // visible selected node, else the first node.
  const tabbableId =
    (focusedId !== null && byId.has(focusedId) ? focusedId : null) ??
    visible.find((entry) => selected.has(entry.node.id))?.node.id ??
    visible[0]?.node.id ??
    null;

  function focusNode(id: string | undefined) {
    if (id === undefined) return;
    setFocusedId(id);
    focusElement(elements.current.get(id));
  }

  function setExpanded(node: TreeNode, open: boolean) {
    if (open === expanded.has(node.id)) return;
    setExpandedIds(open ? [...expandedIds, node.id] : expandedIds.filter((id) => id !== node.id));
    if (open && node.hasChildren && !node.children && onLoadChildren && !loadingIds.has(node.id)) {
      setLoadingIds((current) => new Set(current).add(node.id));
      void onLoadChildren(node).finally(() => {
        setLoadingIds((current) => {
          const next = new Set(current);
          next.delete(node.id);
          return next;
        });
      });
    }
  }

  function select(node: TreeNode, mode: 'replace' | 'toggle') {
    if (selectionMode === 'none' || node.disabled) return;
    if (selectionMode === 'single' || mode === 'replace') {
      setSelectedIds([node.id]);
    } else if (selected.has(node.id)) {
      setSelectedIds(selectedIds.filter((id) => id !== node.id));
    } else {
      setSelectedIds([...selectedIds, node.id]);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const target = (event.target as HTMLElement).closest<HTMLElement>('[role="treeitem"]');
    const id = target?.dataset.id;
    const current = id === undefined ? undefined : byId.get(id);
    if (!current) return;
    const { node } = current;
    const index = visible.indexOf(current);
    const rtl = isRtl(event.currentTarget);
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const backward = rtl ? 'ArrowRight' : 'ArrowLeft';
    const multiple = selectionMode === 'multiple';
    let handled = true;

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        const next = visible[index + (event.key === 'ArrowDown' ? 1 : -1)];
        if (next) {
          focusNode(next.node.id);
          if (multiple && event.shiftKey) select(next.node, 'toggle');
        }
        break;
      }
      case forward:
        if (isParent(node) && !node.disabled) {
          if (!expanded.has(node.id)) setExpanded(node, true);
          else focusNode(node.children?.[0]?.id);
        }
        break;
      case backward:
        if (isParent(node) && expanded.has(node.id)) setExpanded(node, false);
        else focusNode(current.parentId ?? undefined);
        break;
      case 'Home':
        focusNode(visible[0]?.node.id);
        break;
      case 'End':
        focusNode(visible[visible.length - 1]?.node.id);
        break;
      case 'Enter':
        if (node.disabled) break;
        if (!multiple) select(node, 'replace');
        onAction?.(node);
        break;
      case ' ':
        select(node, multiple ? 'toggle' : 'replace');
        break;
      case '*': {
        const ids = getSiblingParentIds(items, node.id).filter((sibling) => !expanded.has(sibling));
        if (ids.length > 0) setExpandedIds([...expandedIds, ...ids]);
        break;
      }
      default:
        if (multiple && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a') {
          setSelectedIds(
            flattenTree(items)
              .filter((item) => !item.disabled)
              .map((item) => item.id),
          );
        } else if (isPrintableKey(event)) {
          const match = typeahead(
            event.key,
            visible.map((entry) => entry.node.label),
            index,
          );
          focusNode(visible[match]?.node.id);
        } else {
          handled = false;
        }
    }
    if (handled) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  function renderNodes(nodes: readonly TreeNode[]): ReactNode {
    return nodes.map((node) => {
      const entry = byId.get(node.id);
      if (!entry) return null;
      return (
        <TreeItem
          key={node.id}
          entry={entry}
          labelId={`${baseId}-${node.id.replace(/[^\w-]/g, '_')}-label`}
          tabbable={tabbableId === node.id}
          expanded={expanded.has(node.id)}
          selected={selected.has(node.id)}
          loading={loadingIds.has(node.id)}
          selectionMode={selectionMode}
          renderLabel={renderLabel}
          register={(element) => {
            if (element) elements.current.set(node.id, element);
            else elements.current.delete(node.id);
          }}
          onFocus={() => {
            setFocusedId(node.id);
          }}
          onToggle={() => {
            setExpanded(node, !expanded.has(node.id));
            focusNode(node.id);
          }}
          onRowClick={(event) => {
            focusNode(node.id);
            if (node.disabled) return;
            const additive = event.ctrlKey || event.metaKey;
            if (selectionMode === 'multiple') select(node, additive ? 'toggle' : 'replace');
            else if (selectionMode === 'single') select(node, 'replace');
            else if (isParent(node)) setExpanded(node, !expanded.has(node.id));
            onAction?.(node);
          }}
        >
          {node.children && expanded.has(node.id) && renderNodes(node.children)}
        </TreeItem>
      );
    });
  }

  return (
    // Keyboard handling for all nodes is delegated to the tree.
    <ul
      {...props}
      role="tree"
      aria-multiselectable={selectionMode === 'multiple' || undefined}
      className={cx(styles.tree, className)}
      data-size={size}
      data-guides={showGuides || undefined}
      onKeyDown={handleKeyDown}
    >
      {renderNodes(items)}
    </ul>
  );
}

interface TreeItemProps {
  entry: VisibleNode;
  /** Names the item by its own label, not the text of its open children. */
  labelId: string;
  tabbable: boolean;
  expanded: boolean;
  selected: boolean;
  loading: boolean;
  selectionMode: TreeSelectionMode;
  renderLabel: TreeViewProps['renderLabel'];
  register: (element: HTMLLIElement | null) => void;
  onFocus: () => void;
  onToggle: () => void;
  onRowClick: (event: MouseEvent<HTMLDivElement>) => void;
  children: ReactNode;
}

function TreeItem({
  entry,
  labelId,
  tabbable,
  expanded,
  selected,
  loading,
  selectionMode,
  renderLabel,
  register,
  onFocus,
  onToggle,
  onRowClick,
  children,
}: TreeItemProps) {
  const { node, level, position, siblingCount } = entry;
  const parent = isParent(node);
  const state: TreeNodeState = { expanded, selected, level, loading };
  return (
    <li
      ref={register}
      role="treeitem"
      data-id={node.id}
      tabIndex={tabbable ? 0 : -1}
      aria-labelledby={labelId}
      aria-level={level}
      aria-posinset={position}
      aria-setsize={siblingCount}
      aria-expanded={parent ? expanded : undefined}
      aria-selected={selectionMode === 'none' ? undefined : selected}
      aria-disabled={node.disabled || undefined}
      aria-busy={loading || undefined}
      className={styles.item}
      onFocus={(event) => {
        if (event.target === event.currentTarget) onFocus();
      }}
    >
      {/* The row is a pointer target; keyboard input is handled on the tree. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
      <div
        className={styles.row}
        style={{ '--nx-tree-level': level - 1 } as CSSProperties}
        onClick={onRowClick}
      >
        <span
          className={styles.toggle}
          aria-hidden="true"
          onClick={(event) => {
            if (!parent || node.disabled) return;
            event.stopPropagation();
            onToggle();
          }}
        >
          {parent &&
            (loading ? (
              <Spinner size="xs" decorative />
            ) : (
              <ChevronRightIcon className={styles.chevron} data-directional="" />
            ))}
        </span>
        {selectionMode === 'multiple' && (
          <span
            className={styles.checkbox}
            aria-hidden="true"
            data-checked={selected || undefined}
          />
        )}
        {node.icon && (
          <span className={styles.icon} aria-hidden="true">
            {node.icon}
          </span>
        )}
        <span id={labelId} className={styles.label}>
          {renderLabel ? renderLabel(node, state) : node.label}
        </span>
      </div>
      {parent && expanded && (
        <ul
          role="group"
          className={styles.group}
          style={{ '--nx-tree-guide-level': level - 1 } as CSSProperties}
        >
          {children}
        </ul>
      )}
    </li>
  );
}
