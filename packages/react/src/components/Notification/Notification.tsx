import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useControllableState } from "../_hooks";
import { cx } from "../../utils";

export interface NotificationProps {
  title: ReactNode;
  content?: ReactNode;
  /** success / danger，默认 success；状态圆点并入标题行 */
  type?: "success" | "danger";
  /** 受控显示 */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 自动关闭毫秒数，默认 8000 */
  duration?: number;
  onClose?: () => void;
  className?: string;
}

/** 右上堆叠容器：多个 Notification 共用，天然堆叠 */
function ensureStackHost(): HTMLElement {
  let host = document.getElementById("ax-notification-stack");
  if (!host) {
    host = document.createElement("div");
    host.id = "ax-notification-stack";
    document.body.appendChild(host);
  }
  return host;
}

/**
 * Notification：右上堆叠，宽 ≤ 360，surface + 1px 边 + 2px 圆角 + elevation-lg，内边距 20；
 * 状态圆点并入标题行（弹性居中，偏差 ≤1px）；8s 或手动关闭。
 */
export function Notification(props: NotificationProps) {
  const {
    title,
    content,
    type = "success",
    open: openProp,
    defaultOpen,
    onOpenChange,
    duration = 8000,
    onClose,
    className,
  } = props;
  const [open, setOpen] = useControllableState<boolean>(openProp, defaultOpen ?? false, onOpenChange);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => setOpen(false), duration);
    return () => window.clearTimeout(timer);
  }, [open, duration, setOpen]);

  if (!open) return null;

  const close = () => {
    onClose?.();
    setOpen(false);
  };

  const panel = (
    <div
      role="status"
      aria-label={typeof title === "string" ? title : undefined}
      className={cx("ax-notification", `ax-notification--${type}`, className)}
    >
      <div className="ax-notification__head">
        <span aria-hidden="true" className="ax-notification__dot" />
        <span className="ax-notification__title">{title}</span>
        <button
          type="button"
          className="ax-notification__close"
          aria-label="关闭通知"
          onClick={close}
        >
          ×
        </button>
      </div>
      {content !== undefined ? <div className="ax-notification__content">{content}</div> : null}
    </div>
  );

  return <StackPortal>{panel}</StackPortal>;
}

/** 渲染到右上堆叠容器；首次渲染返回空，保证服务端渲染安全 */
function StackPortal({ children }: { children: ReactNode }) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => {
    setHost(ensureStackHost());
    return () => {
      // 组件全部卸载后移除容器
      const current = document.getElementById("ax-notification-stack");
      if (current && current.childElementCount === 0) current.remove();
    };
  }, []);
  return host ? createPortal(children, host) : null;
}
