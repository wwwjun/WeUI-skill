import {
  cloneElement,
  isValidElement,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Floating } from "../_floating";
import { cx } from "../../utils";

export interface TooltipProps {
  /** 提示文案 */
  title: ReactNode;
  /** 触发器；纯文本时包一层可聚焦的触发器元素 */
  children: ReactNode;
  /** 首选位置，默认 top-center（箭头在提示底部） */
  placement?: Parameters<typeof Floating>[0]["placement"];
  className?: string;
}

/**
 * Tooltip：墨色底（action）+ on-action 字、2px 圆角、内边距 8×12、12px、最大宽 240、
 * 底部 4px 箭头；悬停或聚焦显示；aria-describedby + role="tooltip"。
 */
export function Tooltip(props: TooltipProps) {
  const { title, children, placement = "top", className } = props;
  const [open, setOpen] = useState(false);
  const id = useId();
  const triggerRef = useRef<HTMLElement | null>(null);

  const show = () => setOpen(true);
  const hide = () => setOpen(false);

  const eventProps = {
    ref: triggerRef,
    onMouseEnter: show,
    onMouseLeave: hide,
    onFocus: show,
    onBlur: hide,
    "aria-describedby": id,
  };

  let trigger: ReactNode;
  if (isValidElement(children)) {
    trigger = cloneElement(children, {
      className: cx("ax-tooltip__trigger", (children.props as { className?: string }).className),
      ...eventProps,
    } as Record<string, unknown>);
  } else {
    trigger = (
      <span tabIndex={0} className="ax-tooltip__trigger" {...eventProps}>
        {children}
      </span>
    );
  }

  return (
    <>
      {trigger}
      <Floating
        open={open}
        anchorRef={triggerRef}
        placement={placement}
        layer="tooltip"
        onClose={hide}
        returnFocus={false}
        id={id}
        role="tooltip"
        className={cx("ax-tooltip", className)}
      >
        <span className="ax-tooltip__content">{title}</span>
      </Floating>
    </>
  );
}
