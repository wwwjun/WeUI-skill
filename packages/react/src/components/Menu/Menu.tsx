import { cloneElement, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactElement, type ReactNode } from "react";
import { Floating } from "../_floating";
import { useControllableState, useRovingFocus } from "../_hooks";
import { Icon } from "../Icon/Icon";
import { cx } from "../../utils";

/** 菜单项：带 children 时行尾右箭头，点击打开子级面板 */
export interface MenuItem {
  key: string;
  label: ReactNode;
  /** 前置 16px 线描图标 */
  icon?: ReactNode;
  danger?: boolean;
  disabled?: boolean;
  children?: MenuItem[];
}

/** 分组：12px 组标题，不加分隔线 */
export interface MenuGroup {
  type: "group";
  key: string;
  title: string;
  items: MenuItem[];
}

export type MenuEntry = MenuItem | MenuGroup;

export interface MenuProps {
  entries: MenuEntry[];
  /** 触发器：单一元素 */
  trigger: ReactElement;
  /** 受控打开状态 */
  open?: boolean;
  defaultOpen?: boolean;
  /** 受控选中项 */
  selectedKey?: string;
  defaultSelectedKey?: string;
  onSelectedChange?: (key: string) => void;
  /** 选中某项时回调（叶子项） */
  onSelect?: (key: string) => void;
  /** 紧凑模式：项高 32（默认 40） */
  compact?: boolean;
  className?: string;
}

function isGroup(entry: MenuEntry): entry is MenuGroup {
  return (entry as MenuGroup).type === "group";
}

/**
 * Menu：导航菜单 220 宽，surface + 1px 边 + 2px 圆角，项高 40（紧凑 32），
 * 每项 16px 线描图标；选中三层信号 = 左侧 2px action 线 + surface-muted 底 + 图标文字转 action；
 * 分组用 12px 组标题不加线；子级行尾右箭头，浮层嵌套 ≤2 层，更深层级行内展开。
 */
export function Menu(props: MenuProps) {
  const { entries, trigger, open: openProp, defaultOpen, selectedKey, defaultSelectedKey, onSelectedChange, onSelect, compact = false, className } = props;
  const [open, setOpen] = useControllableState<boolean>(openProp, defaultOpen ?? false);
  const [selected, setSelected] = useControllableState<string | undefined>(
    selectedKey,
    defaultSelectedKey,
    onSelectedChange ? (next) => { if (next !== undefined) onSelectedChange(next); } : undefined,
  );
  const triggerRef = useRef<HTMLElement | null>(null);
  const [subOpenKey, setSubOpenKey] = useState<string | null>(null);
  const [expandedKeys, setExpandedKeys] = useState<string[]>([]);
  const subTriggerRefs = useRef(new Map<string, HTMLElement>());
  const roving = useRovingFocus({ itemSelector: ".ax-menu__item", orientation: "vertical" });

  const close = () => {
    setOpen(false);
    setSubOpenKey(null);
    setExpandedKeys([]);
  };

  const pick = (item: MenuItem) => {
    if (item.disabled) return;
    setSelected(item.key);
    onSelect?.(item.key);
    close();
  };

  const toggleExpand = (key: string) => {
    setExpandedKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  /** 渲染叶子/父项；depth ≥ 2 的父项改行内展开（浮层嵌套 ≤2 层） */
  const renderItem = (item: MenuItem, depth: number): ReactNode => {
    const selectedCls = selected === item.key ? "ax-menu__item--selected" : undefined;
    const itemCls = cx(
      "ax-menu__item",
      { "ax-menu__item--danger": item.danger, "ax-menu__item--disabled": item.disabled, "ax-menu__item--parent": Boolean(item.children) },
      selectedCls,
    );
    const icon = item.icon ? <span className="ax-menu__icon">{item.icon}</span> : null;

    if (!item.children) {
      return (
        <button
          key={item.key}
          type="button"
          role="menuitem"
          className={itemCls}
          disabled={item.disabled}
          onClick={() => pick(item)}
        >
          {icon}
          <span className="ax-menu__label">{item.label}</span>
        </button>
      );
    }

    if (depth < 2) {
      return (
        <span key={item.key} className="ax-menu__branch">
          <button
            type="button"
            role="menuitem"
            aria-haspopup="menu"
            aria-expanded={subOpenKey === item.key}
            className={itemCls}
            disabled={item.disabled}
            ref={(node) => {
              if (node) subTriggerRefs.current.set(item.key, node);
              else subTriggerRefs.current.delete(item.key);
            }}
            onClick={() => setSubOpenKey(subOpenKey === item.key ? null : item.key)}
          >
            {icon}
            <span className="ax-menu__label">{item.label}</span>
            <Icon name="right" size="sm" className="ax-menu__arrow" />
          </button>
          {subOpenKey === item.key ? (
            <Floating
              open
              anchorRef={{ current: subTriggerRefs.current.get(item.key) ?? null }}
              layer="dropdown"
              initialFocus="first"
              onClose={() => setSubOpenKey(null)}
              role="menu"
              className="ax-menu__panel ax-menu__panel--sub"
            >
              {item.children.map((child) => renderItem(child, depth + 1))}
            </Floating>
          ) : null}
        </span>
      );
    }

    // 第三级：行内展开
    const expanded = expandedKeys.includes(item.key);
    return (
      <span key={item.key} className="ax-menu__branch">
        <button
          type="button"
          role="menuitem"
          aria-expanded={expanded}
          className={itemCls}
          disabled={item.disabled}
          onClick={() => toggleExpand(item.key)}
        >
          {icon}
          <span className="ax-menu__label">{item.label}</span>
          <Icon name={expanded ? "down" : "right"} size="sm" className="ax-menu__arrow" />
        </button>
        {expanded ? (
          <span className="ax-menu__inline">{item.children.map((child) => renderItem(child, depth + 1))}</span>
        ) : null}
      </span>
    );
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    roving.onKeyDown(event);
  };

  const decoratedTrigger = cloneElement(trigger, {
    ref: triggerRef,
    "aria-haspopup": "menu",
    "aria-expanded": open,
    onClick: (event: MouseEvent) => {
      (trigger.props as { onClick?: (e: MouseEvent) => void }).onClick?.(event);
      setOpen(!open);
    },
  } as Record<string, unknown>);

  return (
    <span className={cx("ax-menu", className)}>
      {decoratedTrigger}
      <Floating
        open={open}
        anchorRef={triggerRef}
        layer="dropdown"
        initialFocus="first"
        onClose={close}
        role="menu"
        className={cx("ax-menu__panel", { "ax-menu__panel--compact": compact }, className)}
        onKeyDown={handleKeyDown}
      >
        {entries.map((entry) =>
          isGroup(entry) ? (
            <span key={entry.key} className="ax-menu__group">
              <span className="ax-menu__group-title">{entry.title}</span>
              {entry.items.map((item) => renderItem(item, 1))}
            </span>
          ) : (
            renderItem(entry, 1)
          ),
        )}
      </Floating>
    </span>
  );
}
