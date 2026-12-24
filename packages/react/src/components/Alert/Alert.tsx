import { useState, type ReactNode } from "react";
import { cx } from "../../utils";
import { Icon, type IconName } from "../Icon/Icon";

/** 四类状态；info 无专属图形，复用 info 图标与 action 色 */
export type AlertVariant = "info" | "success" | "warning" | "danger";

const ICONS: Record<AlertVariant, IconName> = {
  info: "info",
  success: "success",
  warning: "warning",
  danger: "error",
};

export interface AlertProps {
  /** 四类状态，默认 info */
  variant?: AlertVariant;
  /** 标题：14 / 500 */
  title?: ReactNode;
  /** 紧急提示用 role="alert"（打断朗读）；一般提示用 role="status" */
  urgent?: boolean;
  /** 可关闭：渲染带 aria-label 的关闭按钮，点击后整条消失 */
  closable?: boolean;
  onClose?: () => void;
  /** 关闭按钮的可访问名称，默认「关闭提示」 */
  closeLabel?: string;
  className?: string;
  children?: ReactNode;
}

/** Alert · 1px 边 + surface 底 + 左侧 2px 状态竖线；前置 20px 线描状态图标 */
export function Alert({
  variant = "info",
  title,
  urgent = false,
  closable = false,
  onClose,
  closeLabel,
  className,
  children,
}: AlertProps) {
  const [closed, setClosed] = useState(false);
  if (closed) return null;

  return (
    <div role={urgent ? "alert" : "status"} className={cx("ax-alert", `ax-alert--${variant}`, className)}>
      <Icon name={ICONS[variant]} className="ax-alert__icon" />
      <div className="ax-alert__content">
        {title ? <div className="ax-alert__title">{title}</div> : null}
        {children ? <div className="ax-alert__body">{children}</div> : null}
      </div>
      {closable ? (
        <button
          type="button"
          className="ax-alert__close ax-hit-area"
          aria-label={closeLabel ?? "关闭提示"}
          onClick={() => {
            setClosed(true);
            onClose?.();
          }}
        >
          <Icon name="close" size="sm" />
        </button>
      ) : null}
    </div>
  );
}
