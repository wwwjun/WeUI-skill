import { useId, useRef, type ReactNode } from "react";
import { Portal, useModalLayer } from "../_floating";
import { Button } from "../Button/Button";
import { cx } from "../../utils";

export interface ModalProps {
  open: boolean;
  title?: ReactNode;
  children?: ReactNode;
  /** 确认形态：标题前置 24px 圆形「？」徽章，底部固定确认/取消两按钮 */
  confirm?: boolean;
  /** 危险确认：徽章与确认按钮转 danger */
  danger?: boolean;
  okText?: string;
  cancelText?: string;
  onOk?: () => void;
  /** Esc / 遮罩点击也走取消 */
  onCancel?: () => void;
  /** 底部操作插槽（非确认形态） */
  footer?: ReactNode;
  /** 面板宽度，≤ 480 */
  width?: number | string;
  /** 点击遮罩关闭，默认 true */
  closeOnScrim?: boolean;
  className?: string;
}

/**
 * Modal：宽 ≤ 480，内边距 32，2px 圆角，surface，无重投影；遮罩 scrim；
 * 标题宋体 22；焦点锁定、Esc、焦点回原位（trapFocus）。
 */
export function Modal(props: ModalProps) {
  const {
    open,
    title,
    children,
    confirm = false,
    danger = false,
    okText = "确认",
    cancelText = "取消",
    onOk,
    onCancel,
    footer,
    width,
    closeOnScrim = true,
    className,
  } = props;
  const titleId = useId();
  const panelRef = useRef<HTMLElement | null>(null);
  const modal = useModalLayer(open, { panelRef, onClose: () => onCancel?.() });

  const close = () => onCancel?.();

  if (!open) return null;

  return (
    <Portal>
      <div
        className="ax-modal__scrim"
        onClick={closeOnScrim ? close : undefined}
        aria-hidden="true"
      />
      <div
        ref={(node) => {
          panelRef.current = node;
          modal.panelRef(node);
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title !== undefined ? titleId : undefined}
        onKeyDown={modal.onKeyDown}
        className={cx("ax-modal", className)}
        style={width !== undefined ? { width } : undefined}
      >
        {confirm ? (
          <span aria-hidden="true" className={cx("ax-modal__badge", { "ax-modal__badge--danger": danger })}>
            ？
          </span>
        ) : null}
        {title !== undefined ? (
          <div id={titleId} className="ax-modal__title">
            {title}
          </div>
        ) : null}
        <div className="ax-modal__body">{children}</div>
        {confirm ? (
          <div className="ax-modal__footer">
            <Button variant="secondary" onClick={close}>
              {cancelText}
            </Button>
            <Button variant={danger ? "danger" : "primary"} onClick={onOk}>
              {okText}
            </Button>
          </div>
        ) : footer !== undefined ? (
          <div className="ax-modal__footer">{footer}</div>
        ) : null}
      </div>
    </Portal>
  );
}
