import { useId, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { cx } from "../../utils";
import { Icon } from "../Icon/Icon";
import { Floating } from "../_floating";

export interface CascaderOption {
  key: string;
  title: string;
  disabled?: boolean;
  children?: CascaderOption[];
}

export interface CascaderProps {
  options: CascaderOption[];
  /** 已选叶子 key */
  value?: string;
  defaultValue?: string;
  onChange?: (key: string, path: string[]) => void;
  disabled?: boolean;
  placeholder?: string;
  id?: string;
  className?: string;
}

interface Column {
  options: CascaderOption[];
  /** 该列当前高亮（待选）key */
  activeKey: string | null;
}

/**
 * Cascader：分列面板（2px 圆角、1px 边）；已选路径可视化，其余 text-muted；
 * 左右键切列、上下键换项、Enter 确认、Esc 关闭。
 */
export function Cascader(props: CascaderProps) {
  const { options, value: valueProp, defaultValue, onChange, disabled = false, placeholder = "请选择", id, className } = props;
  const ownId = useId();
  const triggerId = id ?? `ax-cascader-${ownId}`;

  const [inner, setInner] = useState<string | undefined>(defaultValue);
  const [open, setOpen] = useState(false);
  const value = valueProp !== undefined ? valueProp : inner;

  const findByKey = (key: string): { path: CascaderOption[] } | null => {
    const walk = (nodes: CascaderOption[], trail: CascaderOption[]): CascaderOption[] | null => {
      for (const node of nodes) {
        if (node.key === key) return [...trail, node];
        if (node.children?.length) {
          const found = walk(node.children, [...trail, node]);
          if (found) return found;
        }
      }
      return null;
    };
    const path = walk(options, []);
    return path ? { path } : null;
  };

  const selectedPath = value ? findByKey(value)?.path ?? null : null;

  // 面板列：初始列 = 选中路径逐级展开（无选中则只有第一列）
  const [columns, setColumns] = useState<Column[]>(() => {
    if (!selectedPath) return [{ options, activeKey: null }];
    const cols: Column[] = [];
    let level = options;
    for (const node of selectedPath) {
      cols.push({ options: level, activeKey: node.key });
      level = node.children ?? [];
    }
    // 已是叶子：回显路径；中间层：继续展开下一列
    if (level.length > 0) cols.push({ options: level, activeKey: null });
    return cols;
  });

  const setValue = (key: string, path: CascaderOption[]) => {
    if (valueProp === undefined) setInner(key);
    onChange?.(key, path.map((n) => n.title));
  };

  const pick = (option: CascaderOption, depth: number) => {
    if (option.disabled) return;
    const next = columns.slice(0, depth + 1).map((col, i) => (i === depth ? { ...col, activeKey: option.key } : col));
    if (option.children?.length) {
      next.push({ options: option.children, activeKey: null });
      setColumns(next);
    } else {
      // 叶子：沿各列 activeKey 走出整条路径
      const path: CascaderOption[] = [];
      let pool: CascaderOption[] = options;
      for (let i = 0; i <= depth; i += 1) {
        const key = i === depth ? option.key : next[i]!.activeKey;
        const node = pool.find((o) => o.key === key)!;
        path.push(node);
        pool = node.children ?? [];
      }
      setValue(option.key, path);
      setOpen(false);
    }
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (!target.hasAttribute("data-cascader-key")) return;
    const depth = Number(target.getAttribute("data-cascader-depth"));
    const column = columns[depth];
    const index = column!.options.findIndex((o) => o.key === target.getAttribute("data-cascader-key"));
    const focusIn = (d: number, key: string) => {
      document.querySelector<HTMLElement>(`[data-cascader-key="${key}"][data-cascader-depth="${d}"]`)?.focus();
    };
    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = column!.options[(index + 1) % column!.options.length]!;
      focusIn(depth, next.key);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const next = column!.options[(index - 1 + column!.options.length) % column!.options.length]!;
      focusIn(depth, next.key);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      // 右键：进入当前项子级（或已选路径的下一列）
      const current = column!.options[index]!;
      if (current.children?.length) pick(current, depth);
      const deeper = columns[depth + 1];
      if (deeper && deeper.activeKey) focusIn(depth + 1, deeper.activeKey);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      if (depth > 0) {
        const parentKey = columns[depth - 1]!.activeKey;
        if (parentKey) focusIn(depth - 1, parentKey);
      }
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pick(column!.options[index]!, depth);
    }
  };

  return (
    <span className={cx("ax-cascader", className)}>
      <button
        id={triggerId}
        type="button"
        aria-haspopup="tree"
        aria-expanded={open}
        className="ax-cascader__trigger"
        disabled={disabled}
        onClick={() => setOpen(!open)}
      >
        <span className={cx("ax-cascader__label", { "ax-cascader__label--placeholder": !selectedPath })}>
          {selectedPath ? (
            <>
              <span className="ax-cascader__path">{selectedPath.slice(0, -1).map((n) => n.title).join(" / ")} / </span>
              {selectedPath[selectedPath.length - 1]!.title}
            </>
          ) : (
            placeholder
          )}
        </span>
        <Icon name="right" size="sm" aria-hidden="true" />
      </button>
      <Floating
        open={open}
        anchorRef={{ current: document.getElementById(triggerId) }}
        placement="bottom-start"
        layer="dropdown"
        onClose={() => setOpen(false)}
        className="ax-cascader__panel"
      >
        <div className="ax-cascader__columns" role="tree" onKeyDown={handleKeyDown}>
          {columns.map((column, depth) => (
            <div key={depth} role="group" aria-label={`第 ${depth + 1} 列`} className="ax-cascader__column">
              {column.options.map((option) => {
                const isActive = column.activeKey === option.key;
                // 已选路径可视化：路径上 active，其余 text-muted
                const onPath = selectedPath ? selectedPath[depth]?.key === option.key : false;
                return (
                  <button
                    key={option.key}
                    type="button"
                    role="treeitem"
                    aria-level={depth + 1}
                    aria-expanded={option.children?.length ? undefined : undefined}
                    data-cascader-key={option.key}
                    data-cascader-depth={depth}
                    tabIndex={0}
                    className={cx("ax-cascader__option", {
                      "ax-cascader__option--active": isActive || onPath,
                      "ax-cascader__option--disabled": option.disabled,
                    })}
                    onClick={() => pick(option, depth)}
                  >
                    <span className="ax-cascader__title">{option.title}</span>
                    {option.children?.length ? <Icon name="right" size="sm" aria-hidden="true" /> : null}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </Floating>
    </span>
  );
}
