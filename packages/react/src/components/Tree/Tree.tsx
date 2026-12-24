import { useMemo, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { cx } from "../../utils";
import { Icon } from "../Icon/Icon";

export interface TreeNode {
  key: string;
  title: string;
  disabled?: boolean;
  children?: TreeNode[];
}

export interface TreeProps {
  data: TreeNode[];
  /** 选中节点 key（单选） */
  selectedKey?: string;
  defaultSelectedKey?: string;
  onSelect?: (key: string) => void;
  /** 勾选：父子联动，父级半选 */
  checkable?: boolean;
  checkedKeys?: string[];
  defaultCheckedKeys?: string[];
  onCheck?: (keys: string[]) => void;
  defaultExpandedKeys?: string[];
  expandedKeys?: string[];
  onExpand?: (keys: string[]) => void;
  className?: string;
}

interface FlatNode {
  node: TreeNode;
  depth: number;
  hasChildren: boolean;
  expanded: boolean;
}

/** 半选集合：有子勾选但未全勾的父级 key */
function computeHalfChecked(data: TreeNode[], checked: Set<string>): Set<string> {
  const half = new Set<string>();
  const walk = (nodes: TreeNode[]): { total: number; checked: number } => {
    let total = 0;
    let checkedCount = 0;
    for (const node of nodes) {
      if (node.children?.length) {
        const sub = walk(node.children);
        total += sub.total;
        checkedCount += sub.checked;
        if (sub.checked > 0 && sub.checked < sub.total) half.add(node.key);
      } else {
        total += 1;
        if (checked.has(node.key)) checkedCount += 1;
      }
    }
    if (nodes.length && checkedCount > 0 && checkedCount < total) {
      for (const node of nodes) if (node.children?.length) half.add(node.key);
    }
    return { total, checked: checkedCount };
  };
  walk(data);
  return half;
}

/**
 * Tree：缩进 24/层 + 16px 展开箭头；选中 / 半选 / 展开三态；层级 ≤ 4。
 * 上下键在可见节点间漫游，左右键收起/展开，Enter 选中。
 */
export function Tree(props: TreeProps) {
  const {
    data,
    selectedKey: selectedProp,
    defaultSelectedKey,
    onSelect,
    checkable = false,
    checkedKeys: checkedProp,
    defaultCheckedKeys = [],
    onCheck,
    defaultExpandedKeys = [],
    expandedKeys: expandedProp,
    onExpand,
    className,
  } = props;
  const [innerSelected, setInnerSelected] = useState<string | undefined>(defaultSelectedKey);
  const [innerChecked, setInnerChecked] = useState<Set<string>>(() => new Set(defaultCheckedKeys));
  const [innerExpanded, setInnerExpanded] = useState<Set<string>>(() => new Set(defaultExpandedKeys));

  const selected = selectedProp !== undefined ? selectedProp : innerSelected;
  const checked = checkedProp !== undefined ? new Set(checkedProp) : innerChecked;
  const expanded = expandedProp !== undefined ? new Set(expandedProp) : innerExpanded;
  const halfChecked = useMemo(() => computeHalfChecked(data, checked), [data, checked]);

  const setSelected = (key: string) => {
    if (selectedProp === undefined) setInnerSelected(key);
    onSelect?.(key);
  };

  const setChecked = (next: Set<string>) => {
    if (checkedProp === undefined) setInnerChecked(new Set(next));
    onCheck?.([...next]);
  };

  const setExpanded = (next: Set<string>) => {
    if (expandedProp === undefined) setInnerExpanded(new Set(next));
    onExpand?.([...next]);
  };

  /** 深度优先展平可见节点 */
  const flat = useMemo<FlatNode[]>(() => {
    const out: FlatNode[] = [];
    const walk = (nodes: TreeNode[], depth: number) => {
      for (const node of nodes) {
        const hasChildren = Boolean(node.children?.length);
        const nodeExpanded = hasChildren && expanded.has(node.key);
        out.push({ node, depth, hasChildren, expanded: nodeExpanded });
        if (nodeExpanded) walk(node.children!, depth + 1);
      }
    };
    walk(data, 0);
    return out;
  }, [data, expanded]);

  /** 收集节点自身 + 全部后代（勾选联动用） */
  const collectAll = (nodes: TreeNode[], acc: Set<string>) => {
    for (const node of nodes) {
      acc.add(node.key);
      if (node.children?.length) collectAll(node.children, acc);
    }
    return acc;
  };

  const findNode = (nodes: TreeNode[], key: string): TreeNode | null => {
    for (const node of nodes) {
      if (node.key === key) return node;
      if (node.children?.length) {
        const found = findNode(node.children, key);
        if (found) return found;
      }
    }
    return null;
  };

  const toggleCheck = (node: TreeNode) => {
    if (node.disabled) return;
    const next = new Set(checked);
    const subtree = collectAll([node], new Set<string>());
    const allChecked = [...subtree].every((k) => checked.has(k));
    for (const k of subtree) {
      if (allChecked) next.delete(k);
      else next.add(k);
    }
    setChecked(next);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLUListElement>) => {
    const target = event.target as HTMLElement;
    if (!target.hasAttribute("data-tree-key")) return;
    const index = flat.findIndex((f) => f.node.key === target.getAttribute("data-tree-key"));
    if (index < 0) return;
    const current = flat[index]!;
    const focusBy = (i: number) => {
      const clamped = Math.max(0, Math.min(flat.length - 1, i));
      document.querySelector<HTMLElement>(`[data-tree-key="${flat[clamped]!.node.key}"]`)?.focus();
    };
    if (event.key === "ArrowDown") {
      event.preventDefault();
      focusBy(index + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      focusBy(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      if (current.hasChildren && !current.expanded) setExpanded(new Set([...expanded, current.node.key]));
      else focusBy(index + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      if (current.hasChildren && current.expanded) {
        setExpanded(new Set([...expanded].filter((k) => k !== current.node.key)));
      } else focusBy(index - 1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (checkable) toggleCheck(current.node);
      else if (!current.node.disabled) setSelected(current.node.key);
    }
  };

  return (
    <ul role="tree" className={cx("ax-tree", className)} onKeyDown={handleKeyDown}>
      {flat.map(({ node, depth, hasChildren, expanded: nodeExpanded }) => {
        const isSelected = selected === node.key;
        const isChecked = checkable && (node.children?.length
          ? flat.some(() => [...collectAll([node], new Set<string>())].every((k) => checked.has(k)))
          : checked.has(node.key));
        const isHalf = checkable && halfChecked.has(node.key);
        return (
          <li
            key={node.key}
            role="treeitem"
            aria-level={depth + 1}
            aria-expanded={hasChildren ? nodeExpanded : undefined}
            aria-selected={!checkable ? isSelected || undefined : undefined}
          >
            <div
              data-tree-key={node.key}
              tabIndex={0}
              className={cx("ax-tree__row", {
                "ax-tree__row--selected": !checkable && isSelected,
                "ax-tree__row--disabled": node.disabled,
              })}
              style={{ paddingLeft: `calc(var(--tree-indent) * ${depth} + var(--space-sm))` }}
              onClick={() => {
                if (checkable) toggleCheck(node);
                else if (!node.disabled) setSelected(node.key);
              }}
            >
              <button
                type="button"
                tabIndex={-1}
                aria-label={nodeExpanded ? `收起 ${node.title}` : `展开 ${node.title}`}
                className={cx("ax-tree__arrow", {
                  "ax-tree__arrow--expanded": nodeExpanded,
                  "ax-tree__arrow--hidden": !hasChildren,
                })}
                onClick={(event) => {
                  event.stopPropagation();
                  if (!hasChildren) return;
                  if (nodeExpanded) setExpanded(new Set([...expanded].filter((k) => k !== node.key)));
                  else setExpanded(new Set([...expanded, node.key]));
                }}
              >
                <Icon name="right" size="sm" />
              </button>
              {checkable && (
                <span
                  role="checkbox"
                  aria-checked={isHalf ? "mixed" : isChecked}
                  aria-disabled={node.disabled || undefined}
                  aria-label={`勾选 ${node.title}`}
                  className={cx("ax-tree__checkbox", {
                    "ax-tree__checkbox--checked": isChecked,
                    "ax-tree__checkbox--half": isHalf,
                  })}
                />
              )}
              <span className="ax-tree__title">{node.title}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
