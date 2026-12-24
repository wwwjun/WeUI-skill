import {
  cloneElement,
  isValidElement,
  useRef,
  type ReactNode,
} from "react";
import { Floating } from "../_floating";
import { useControllableState } from "../_hooks";
import { Button } from "../Button/Button";
import { cx } from "../../utils";

export interface PopconfirmProps {
  /** 标题：确认问句 */
  title: ReactNode;
  /** 补充说明，可选 */
  description?: ReactNode;
  /** 触发器：单一元素，点击打开确认面板 */
  trigger: ReactNode;
  okText?: string;
  cancelText?: string;
  /** 危险确认：确认按钮转 danger 形态 */
  danger?: boolean;
  /** 受控打开状态 */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onConfirm?: () => void;
  onCancel?: () => void;
  placement?: Parameters<typeof Floating>[0]["placement"];
  className?: string;
}

/**
 * Popconfirm：标题 + 说明 + 两按钮，2px 圆角面板；默认焦点在取消。
 * 不可逆操作请改用 Modal。
 */
export function Popconfirm(props: PopconfirmProps) {
  const {
    title,
    description,
    trigger,
    okText = "确认",
    cancelText = "取消",
    danger = false,
    open: openProp,
    defaultOpen,
    onOpenChange,
    onConfirm,
    onCancel,
    placement,
    className,
  } = props;
  const [open, setOpen] = useControllableState(openProp, defaultOpen ?? false, onOpenChange);
  const triggerRef = useRef<HTMLElement | null>(null);

  const close = () => setOpen(false);

  const decoratedTrigger = isValidElement(trigger)
    ? cloneElement(trigger, {
        ref: triggerRef,
        "aria-expanded": open,
        onClick: (event: MouseEvent) => {
          (trigger.props as { onClick?: (e: MouseEvent) => void }).onClick?.(event);
          setOpen(true);
        },
      } as Record<string, unknown>)
    : null;

  return (
    <>
      {decoratedTrigger}
      <Floating
        open={open}
        anchorRef={triggerRef}
        placement={placement}
        layer="overlay"
        initialFocus="first"
        onClose={close}
        className={cx("ax-popconfirm", className)}
      >
        <div className="ax-popconfirm__title">{title}</div>
        {description !== undefined ? <div className="ax-popconfirm__desc">{description}</div> : null}
        <div className="ax-popconfirm__actions">
          {/* 取消在前：initialFocus="first" 使默认焦点落在取消 */}
          <Button size="sm" variant="secondary" onClick={() => { onCancel?.(); close(); }}>
            {cancelText}
          </Button>
          <Button size="sm" variant={danger ? "danger" : "primary"} onClick={() => { onConfirm?.(); close(); }}>
            {okText}
          </Button>
        </div>
      </Floating>
    </>
  );
}
