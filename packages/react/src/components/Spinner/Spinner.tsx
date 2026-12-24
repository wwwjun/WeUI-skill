import { forwardRef } from "react";
import type { HTMLAttributes } from "react";
import { cx } from "../../utils";

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  /** sm 16（按钮内）/ md 32（独立），默认 md */
  size?: "sm" | "md";
  /** 提供后成为 role=status 并播报该文案；不提供时对辅助技术隐藏 */
  label?: string;
}

/** Spinner · 线框圆环 */
export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  { size = "md", label, className, ...rest },
  ref,
) {
  return (
    <span
      {...rest}
      ref={ref}
      className={cx("ax-spinner", `ax-spinner--${size}`, className)}
      role={label ? "status" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
});

Spinner.displayName = "Spinner";
