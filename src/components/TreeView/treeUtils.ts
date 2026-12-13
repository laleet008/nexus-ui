import type { ReactNode } from 'react';

export interface TreeNode {
  id: string;
  label: string;
  icon?: ReactNode;
  children?: TreeNode[];
  /** The node has children that are not loaded yet; see `onLoadChildren`. */
  hasChildren?: boolean;
  disabled?: boolean;
}

export interface VisibleNode {
  node: TreeNode;
  level: number;
  parentId: string | null;
  /** Position among siblings, from 1. */
  position: number;
  siblingCount: number;
}

export function isParent(node: TreeNode): boolean {
  return (node.children?.length ?? 0) > 0 || node.hasChildren === true;
}

/** Nodes in display order, descending only into expanded parents. */
export function getVisibleNodes(
  nodes: readonly TreeNode[],
  expanded: ReadonlySet<string>,
  level = 1,
  parentId: string | null = null,
): VisibleNode[] {
  const result: VisibleNode[] = [];
  nodes.forEach((node, index) => {
    result.push({ node, level, parentId, position: index + 1, siblingCount: nodes.length });
    if (node.children && expanded.has(node.id)) {
      result.push(...getVisibleNodes(node.children, expanded, level + 1, node.id));
    }
  });
  return result;
}

/** Every node, depth first, including collapsed descendants. */
export function flattenTree(nodes: readonly TreeNode[]): TreeNode[] {
  return nodes.flatMap((node) => [node, ...flattenTree(node.children ?? [])]);
}

/** Ids of the node's siblings (including itself) that are parents, for the `*` key. */
export function getSiblingParentIds(nodes: readonly TreeNode[], id: string): string[] {
  for (const node of nodes) {
    if (node.id === id) return nodes.filter(isParent).map((sibling) => sibling.id);
    const inChildren = getSiblingParentIds(node.children ?? [], id);
    if (inChildren.length > 0) return inChildren;
  }
  return [];
}
