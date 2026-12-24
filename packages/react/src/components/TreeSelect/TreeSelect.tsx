import { useId, useState } from "react";
import { cx } from "../../utils";
import { Icon } from "../Icon/Icon";
import { Floating } from "../_floating";
import { Tree, type TreeNode } from "../Tree/Tree";

export interface TreeSelectProps {
  /** 树数据 */
  data: TreeNode[];
  /** 选中节点 key */
  value?: string;
  defaultValue?: string;
  onChange?: (key: string) => void;
  disabled?: boolean;
  placeholder?: string;
  id?: string;
  className?: string;
}

/**
 * TreeSelect：树形下拉面板（2px 圆角、1px 边）；触发器显示选中项；
 * Esc 关闭；面板内复用 Tree 的键盘漫游。
 */
export function TreeSelect(props: TreeSelectProps) {
  const { data, value: valueProp, defaultValue, onChange, disabled = false, placeholder = "请选择", id, className } = props;
  const ownId = useId();
  const triggerId = id ?? `ax-treeselect-${ownId}`;

  const [inner, setInner] = useState<string | undefined>(defaultValue);
  const [open, setOpen] = useState(false);
  const value = valueProp !== undefined ? valueProp : inner;

  /** 已选路径可视化：面板中高亮路径，面板外路径灰化（title 上附带祖先） */
  const labelOf = (key: string): { label: string; path: string[] } | null => {
    const find = (nodes: TreeNode[], trail: TreeNode[]): TreeNode[] | null => {
      for (const node of nodes) {
        if (node.key === key) return [...trail, node];
        if (node.children?.length) {
          const found = find(node.children, [...trail, node]);
          if (found) return found;
        }
      }
      return null;
    };
    const path = find(data, []);
    if (!path) return null;
    return { label: path[path.length - 1]!.title, path: path.map((n) => n.title) };
  };

  const shown = value ? labelOf(value) : null;

  return (
    <span className={cx("ax-treeselect", className)}>
      <button
        id={triggerId}
        type="button"
        aria-haspopup="tree"
        aria-expanded={open}
        className="ax-treeselect__trigger"
        disabled={disabled}
        onClick={() => setOpen(!open)}
      >
        <span className={cx("ax-treeselect__label", { "ax-treeselect__label--placeholder": !shown })}>
          {shown ? (
            <>
              {/* 已选路径可视化：祖先弱化、当前项正常 */}
              {shown.path.length > 1 && (
                <span className="ax-treeselect__path">
                  {shown.path.slice(0, -1).join(" / ")} /
                </span>
              )}
              {shown.label}
            </>
          ) : (
            placeholder
          )}
        </span>
        <Icon name="down" size="sm" aria-hidden="true" />
      </button>
      <Floating
        open={open}
        anchorRef={{ current: document.getElementById(triggerId) }}
        placement="bottom-start"
        layer="dropdown"
        onClose={() => setOpen(false)}
        className="ax-treeselect__panel"
      >
        <Tree
          data={data}
          selectedKey={value}
          defaultExpandedKeys={value ? [value] : []}
          onSelect={(key) => {
            setInner(key);
            onChange?.(key);
            setOpen(false);
          }}
        />
      </Floating>
    </span>
  );
}
