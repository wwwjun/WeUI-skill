import { forwardRef, useId, useState, type TextareaHTMLAttributes, type ReactNode } from "react";
import { cx } from "../../utils";
import { Field, useFieldA11y } from "../Field/Field";

export interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "prefix"> {
  /** 标签在上，与输入框 label[for] 关联 */
  label?: ReactNode;
  /** 必填：标签前置 danger 星号 */
  required?: boolean;
  /** 有值即错误态：danger 边 + 12px 文案 */
  error?: ReactNode;
  helperText?: ReactNode;
  /** 显示计数，超限转 danger 并进入错误态 */
  showCount?: boolean;
}

/**
 * Textarea · 最小 3 行，仅纵向拉伸。
 * 注意：showCount 时不把 maxLength 交给原生截断，否则用户看不到超限后的错误态。
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(props, ref) {
  const {
    label,
    required,
    error,
    helperText,
    showCount = false,
    maxLength,
    rows = 3,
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
  const [inner, setInner] = useState(() => (typeof defaultValue === "string" ? defaultValue : ""));
  const current = value !== undefined ? String(value) : inner;
  const over = showCount && maxLength !== undefined && current.length > maxLength;

  const a11y = useFieldA11y({ error, helperText, over, extraDescribedBy: ariaDescribedBy });

  const control = (
    <textarea
      {...rest}
      ref={ref}
      id={id}
      required={required}
      rows={rows}
      value={value}
      defaultValue={defaultValue}
      onChange={(event) => {
        if (value === undefined) setInner(event.target.value);
        onChange?.(event);
      }}
      className={cx("ax-textarea", className)}
      aria-invalid={a11y.invalid || undefined}
      aria-describedby={a11y.describedBy}
    />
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

Textarea.displayName = "Textarea";
