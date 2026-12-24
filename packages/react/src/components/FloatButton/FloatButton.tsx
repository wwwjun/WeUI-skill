import type { ReactNode } from "react";
import { cx } from "../../utils";

export interface FloatButtonProps {
  /** 按钮内容，通常为 <Icon name="..." /> */
  children: ReactNode;
  /** 无障碍名称必填：悬浮按钮没有可见文字 */
  ariaLabel: string;
  onClick?: () => void;
  disabled?: boolean;
  /** 显示 8px 圆点徽标（有新内容） */
  dot?: boolean;
  className?: string;
}

/**
 * FloatButton / FAB：48px action 底反色图标方按钮；固定右下、BackTop 上方 56；
 * 五态同 Button；同屏一组一个主操作（组用 FloatButtonGroup）。
 */
export function FloatButton(props: FloatButtonProps) {
  const { children, ariaLabel, onClick, disabled = false, dot = false, className } = props;
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      disabled={disabled}
      className={cx("ax-floatbutton", "ax-hit-area", { "ax-floatbutton--disabled": disabled }, className)}
      onClick={onClick}
    >
      {children}
      {dot ? (
        <span aria-hidden="true" className="ax-floatbutton__dot" />
      ) : null}
    </button>
  );
}

export interface FloatButtonGroupProps {
  children: ReactNode;
  className?: string;
}

/** 悬浮按钮组：同屏 ≤ 1 组，纵向堆叠在固定角落，组内只有一个主操作 */
export function FloatButtonGroup(props: FloatButtonGroupProps) {
  const { children, className } = props;
  return <div className={cx("ax-floatbutton-group", className)}>{children}</div>;
}
