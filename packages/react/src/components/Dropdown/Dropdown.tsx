import {
  cloneElement,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { Floating } from "../_floating";
import { useControllableState, useRovingFocus } from "../_hooks";
import { cx } from "../../utils";

/** 下拉菜单项：danger 项以 1px 线与其余项隔离 */
export interface DropdownItem {
  key: string;
  label: ReactNode;
  /** 危险操作（删除等）：danger 文字色 + 上方 1px 隔离线 */
  danger?: boolean;
  disabled?: boolean;
  /** 前置 16px 线描图标 */
  icon?: ReactNode;
}

export interface DropdownProps {
  /** 菜单项 */
  items: DropdownItem[];
  /** 触发器：单一元素，打开状态与点击事件自动注入 */
  trigger: ReactElement;
  /** 受控打开状态 */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 选中某项（disabled 不触发）；选中后自动关闭 */
  onSelect?: (key: string) => void;
  /** 首选位置，默认 bottom-start */
  placement?: Parameters<typeof Floating>[0]["placement"];
  className?: string;
}

/**
 * Dropdown：面板 surface + 1px 边 + 2px 圆角 + elevation-lg，项高 32；
 * 危险项 1px 线隔离；上下键漫游、Enter 选中、Esc / 点击外部关闭，焦点回触发器。
 */
export function Dropdown(props: DropdownProps) {
  const { items, trigger, open: openProp, defaultOpen, onOpenChange, onSelect, placement, className } = props;
  const [open, setOpen] = useControllableState(openProp, defaultOpen ?? false, onOpenChange);
  const triggerRef = useRef<HTMLElement | null>(null);

  const roving = useRovingFocus({ itemSelector: ".ax-dropdown__item", orientation: "vertical" });

  const close = () => setOpen(false);

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    roving.onKeyDown(event);
  };

  const decoratedTrigger = cloneElement(trigger, {
    ref: triggerRef,
    "aria-haspopup": "menu",
    "aria-expanded": open,
    onClick: (event: MouseEvent) => {
      (trigger.props as { onClick?: (e: MouseEvent) => void }).onClick?.(event as never);
      setOpen(!open);
    },
  } as Partial<ReactElement>);

  return (
    <>
      {decoratedTrigger}
      <Floating
        open={open}
        anchorRef={triggerRef}
        placement={placement}
        layer="dropdown"
        initialFocus="first"
        onClose={close}
        role="menu"
        aria-orientation="vertical"
        className={cx("ax-dropdown", className)}
        onKeyDown={handleKeyDown}
      >
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            role="menuitem"
            className={cx("ax-dropdown__item", {
              "ax-dropdown__item--danger": item.danger,
              "ax-dropdown__item--disabled": item.disabled,
            })}
            disabled={item.disabled}
            onClick={() => {
              if (item.disabled) return;
              onSelect?.(item.key);
              close();
            }}
          >
            {item.icon ? <span className="ax-dropdown__icon">{item.icon}</span> : null}
            <span className="ax-dropdown__label">{item.label}</span>
          </button>
        ))}
      </Floating>
    </>
  );
}
