import { useState, type ReactNode } from "react";
import { cx } from "../../utils";
import { Icon, type IconName } from "../Icon/Icon";

export type BannerVariant = "info" | "success" | "warning" | "danger";

const VARIANT_ICON: Record<BannerVariant, IconName> = {
  info: "info",
  success: "success",
  warning: "warning",
  danger: "error",
};

export interface BannerProps {
  /** 四类状态，默认 info */
  variant?: BannerVariant;
  /** 文案 */
  children: ReactNode;
  /** 操作插槽（链接或按钮） */
  action?: ReactNode;
  /** 是否可关闭 */
  closable?: boolean;
  onClose?: () => void;
  /** 传入则关闭偏好持久化到 localStorage，刷新后不再出现 */
  storageKey?: string;
  /** 紧急横幅用 role="alert"，默认 role="status" */
  urgent?: boolean;
  className?: string;
}

function isDismissed(key?: string): boolean {
  if (!key || typeof localStorage === "undefined") return false;
  try {
    return localStorage.getItem(`ax-banner-${key}`) === "closed";
  } catch {
    return false;
  }
}

/**
 * Banner：页面顶部全宽横幅——16px 状态图标 + 文案 + 操作，内边距 12×20，1px 下边线；
 * 可关闭（偏好持久化）；role=status，紧急用 alert；不叠加多条，多条合并为一条。
 */
export function Banner(props: BannerProps) {
  const { variant = "info", children, action, closable = false, onClose, storageKey, urgent = false, className } = props;
  const [dismissed, setDismissed] = useState(() => isDismissed(storageKey));

  if (dismissed) return null;

  const close = () => {
    setDismissed(true);
    if (storageKey && typeof localStorage !== "undefined") {
      try {
        localStorage.setItem(`ax-banner-${storageKey}`, "closed");
      } catch {
        /* 存储不可用时仅本次会话生效 */
      }
    }
    onClose?.();
  };

  return (
    <div role={urgent ? "alert" : "status"} className={cx("ax-banner", `ax-banner--${variant}`, className)}>
      <span aria-hidden="true" className="ax-banner__icon">
        <Icon name={VARIANT_ICON[variant]} size="sm" />
      </span>
      <span className="ax-banner__content">{children}</span>
      {action ? <span className="ax-banner__action">{action}</span> : null}
      {closable ? (
        <button
          type="button"
          className="ax-banner__close ax-hit-area"
          aria-label="关闭横幅"
          onClick={close}
        >
          <Icon name="close" size="sm" />
        </button>
      ) : null}
    </div>
  );
}
