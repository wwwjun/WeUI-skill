import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "../../utils";
import type { ControlSize } from "../../types";
import { Field, useFieldA11y } from "../Field/Field";

export type InputVariant = "underline" | "contained";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "prefix"> {
  size?: ControlSize;
  /** underline 下划线（默认，表单）/ contained 方框（容器内的搜索、筛选、工具条） */
  variant?: InputVariant;
  /** 标签在上，与输入框 label[for] 关联 */
  label?: ReactNode;
  /** 必填：标签前置 danger 星号 */
  required?: boolean;
  /** 有值即错误态：danger 边 + 12px 文案，aria-describedby 指向文案 */
  error?: ReactNode;
  helperText?: ReactNode;
  /** 显示计数「已输入 / maxLength」，超限转 danger */
  showCount?: boolean;
  /** 前置 16/20/24px 线描图标 */
  prefix?: ReactNode;
  /** 后置内容 */
  suffix?: ReactNode;
}

/**
 * Input · 受控（value）与非受控（defaultValue）均可；showCount 在两种模式下都能读到当前值。
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(props, ref) {
  const {
    size = "md",
    variant = "underline",
    label,
    required,
    error,
    helperText,
    showCount = false,
    maxLength,
    prefix,
    suffix,
    className,
    id: idProp,
    value,
    defaultValue,
    onChange,
    "aria-describedby": ariaDescribedBy,
    ...rest
  } = props;

  const autoId = useId();
  const id = idProp ?? autoId;
  // 非受控时在本地跟随输入，供计数使用
  const [inner, setInner] = useState(() => (typeof defaultValue === "string" ? defaultValue : ""));
  const current = value !== undefined ? String(value) : inner;
  const over = showCount && maxLength !== undefined && current.length > maxLength;

  const a11y = useFieldA11y({ error, helperText, over, extraDescribedBy: ariaDescribedBy });

  const control = (
    <div className="ax-input-wrap">
      {prefix && (
        <span className="ax-input__affix ax-input__affix--start" aria-hidden="true">
          {prefix}
        </span>
      )}
      <input
        {...rest}
        ref={ref}
        id={id}
        required={required}
        value={value}
        defaultValue={defaultValue}
        // 显示计数时不做原生截断，超限后的错误态才可见
        maxLength={showCount ? undefined : maxLength}
        onChange={(event) => {
          if (value === undefined) setInner(event.target.value);
          onChange?.(event);
        }}
        className={cx(
          "ax-input",
          `ax-input--${size}`,
          {
            "ax-input--contained": variant === "contained",
            "ax-input--with-prefix": Boolean(prefix),
            "ax-input--with-suffix": Boolean(suffix),
          },
          className,
        )}
        aria-invalid={a11y.invalid || undefined}
        aria-describedby={a11y.describedBy}
      />
      {suffix && (
        // suffix 可能含交互控件（如清除按钮），不能 aria-hidden
        <span className="ax-input__affix ax-input__affix--end">
          {suffix}
        </span>
      )}
    </div>
  );

  if (!label && !error && !helperText && !showCount) return control;

  return (
    <Field
      htmlFor={id}
      label={label}
      required={required}
      error={error}
      helperText={helperText}
      count={showCount && maxLength !== undefined ? { value: current.length, max: maxLength } : undefined}
      ids={a11y}
    >
      {control}
    </Field>
  );
});

Input.displayName = "Input";
