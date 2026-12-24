import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "../../utils";

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "prefix" | "size"> {
  /** 可见的标签文字（规范要求开关必须有可见标签） */
  children: ReactNode;
  /** 轨道内「开」的文字；提供后轨道自动加宽到 56px */
  onText?: string;
  /** 轨道内「关」的文字；与 onText 成对使用 */
  offText?: string;
}

/**
 * Switch · 原生 checkbox + role="switch"，因此空格键切换、label 关联都是原生行为；
 * 滑钮位置是状态的第二信号，不只靠颜色。
 */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { children, onText, offText, className, ...rest },
  ref,
) {
  const hasText = onText !== undefined || offText !== undefined;
  return (
    <label className={cx("ax-switch", className)}>
      <input
        {...rest}
        ref={ref}
        type="checkbox"
        role="switch"
        className="ax-switch__input"
        data-on={hasText ? onText : undefined}
        data-off={hasText ? offText : undefined}
      />
      <span className="ax-switch__label">{children}</span>
    </label>
  );
});

Switch.displayName = "Switch";
