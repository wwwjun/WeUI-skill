import {
  cloneElement,
  isValidElement,
  useId,
  useRef,
  type ReactNode,
} from "react";
import { Floating } from "../_floating";
import { useControllableState } from "../_hooks";
import { cx } from "../../utils";

export interface PopoverProps {
  /** 面板内容 */
  content: ReactNode;
  /** 面板标题，可选 */
  title?: ReactNode;
  /** 触发器：单一元素，点击切换打开状态 */
  trigger: ReactNode;
  /** 受控打开状态 */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 首选位置，默认 bottom-start */
  placement?: Parameters<typeof Floating>[0]["placement"];
  /** 面板的可访问名称（无 title 时建议提供） */
  ariaLabel?: string;
  className?: string;
}

/**
 * Popover：触发器 + 1px 边 + 2px 圆角面板；点击外部 / Esc 关闭，焦点回触发器。
 * 复杂表单请改用 Modal。
 */
export function Popover(props: PopoverProps) {
  const { content, title, trigger, open: openProp, defaultOpen, onOpenChange, placement, ariaLabel, className } = props;
  const [open, setOpen] = useControllableState(openProp, defaultOpen ?? false, onOpenChange);
  const triggerRef = useRef<HTMLElement | null>(null);
  const titleId = useId();

  const labelledBy = title !== undefined ? titleId : undefined;
  const triggerAria: Record<string, unknown> = {
    "aria-expanded": open,
    "aria-haspopup": "dialog",
  };
  if (labelledBy) triggerAria["aria-controls"] = labelledBy;

  const decoratedTrigger = isValidElement(trigger)
    ? cloneElement(trigger, {
        ref: triggerRef,
        onClick: (event: MouseEvent) => {
          (trigger.props as { onClick?: (e: MouseEvent) => void }).onClick?.(event);
          setOpen(!open);
        },
        ...triggerAria,
      } as Record<string, unknown>)
    : (
        <span
          ref={triggerRef as React.RefObject<HTMLSpanElement>}
          tabIndex={0}
          role="button"
          className="ax-popover__trigger"
          onClick={() => setOpen(!open)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              setOpen(!open);
            }
          }}
          {...triggerAria}
        >
          {trigger}
        </span>
      );

  return (
    <>
      {decoratedTrigger}
      <Floating
        open={open}
        anchorRef={triggerRef}
        placement={placement}
        layer="overlay"
        onClose={() => setOpen(false)}
        aria-labelledby={labelledBy}
        aria-label={title !== undefined ? undefined : ariaLabel}
        id={title !== undefined ? titleId : undefined}
        className={cx("ax-popover", className)}
      >
        {title !== undefined ? (
          <div className="ax-popover__title">{title}</div>
        ) : null}
        <div className="ax-popover__body">{content}</div>
      </Floating>
    </>
  );
}
