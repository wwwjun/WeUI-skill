import { forwardRef, useId } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Children } from "react";
import { Spinner } from "../Spinner/Spinner";
import { cx } from "../../utils";
import type { ControlSize } from "../../types";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type" | "prefix"> {
  /** 主 / 次 / 文字 / 危险，默认 secondary */
  variant?: ButtonVariant;
  size?: ControlSize;
  /** 默认 button，避免在表单里误触发提交 */
  type?: "button" | "submit" | "reset";
  /** 虚线边框，用于「添加」类轻操作 */
  dashed?: boolean;
  /** 整行按钮，仅用于表单提交与空状态引导 */
  block?: boolean;
  /** 加载态：保留原宽、aria-busy、不响应点击 */
  loading?: boolean;
  /** 加载态提供给屏幕阅读器的文案 */
  loadingLabel?: string;
  /** 前置图标 */
  icon?: ReactNode;
  /** 后置图标 */
  iconAfter?: ReactNode;
  children?: ReactNode;
}

/**
 * Button。传入 aria-label 且没有 children 时自动成为图标按钮（与高度等宽的方形）。
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(props, ref) {
  const {
    variant = "secondary",
    size = "md",
    type = "button",
    dashed = false,
    block = false,
    loading = false,
    loadingLabel = "加载中",
    icon,
    iconAfter,
    className,
    children,
    onClick,
    ...rest
  } = props;

  const iconOnly = Children.count(children) === 0 && Boolean(props["aria-label"]);
  const labelId = useId();
  // 名称固定取自文字节点：加载态追加的播报文案不会改变按钮的可访问名称
  const labelledBy = !iconOnly && !props["aria-label"] && !props["aria-labelledby"] ? labelId : undefined;

  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      className={cx(
        "ax-button",
        "ax-hit-area",
        `ax-button--${variant}`,
        `ax-button--${size}`,
        {
          "ax-button--dashed": dashed,
          "ax-button--block": block,
          "ax-button--icon-only": iconOnly,
          "is-loading": loading,
        },
        className,
      )}
      aria-busy={loading || undefined}
      aria-labelledby={labelledBy}
      onClick={loading ? undefined : onClick}
    >
      {!iconOnly && icon && (
        <span className="ax-button__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {iconOnly ? (
        <span className="ax-button__icon" aria-hidden="true">
          {icon}
        </span>
      ) : (
        <span className="ax-button__label" id={labelledBy}>
          {children}
        </span>
      )}
      {!iconOnly && iconAfter && (
        <span className="ax-button__icon" aria-hidden="true">
          {iconAfter}
        </span>
      )}
      {loading && (
        <>
          <span className="ax-button__spinner" aria-hidden="true">
            <Spinner size="sm" />
          </span>
          <span className="ax-visually-hidden" role="status">
            {loadingLabel}
          </span>
        </>
      )}
    </button>
  );
});

Button.displayName = "Button";
