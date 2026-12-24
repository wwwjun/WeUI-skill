import { useEffect, useId, useRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "../../utils";

export interface InputNumberProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange" | "step"> {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number | undefined) => void;
  /** 步长，默认 1 */
  step?: number;
  /** 精度（小数位数），默认 0 */
  precision?: number;
  /** 最小值（边界禁用） */
  min?: number;
  /** 最大值（边界禁用） */
  max?: number;
  disabled?: boolean;
  label?: ReactNode;
  error?: ReactNode;
  helperText?: ReactNode;
  className?: string;
}

/**
 * InputNumber：输入 + 步进按钮（32px，边界禁用）；步长 / 精度 / 范围可见；数字等宽。
 */
export function InputNumber(props: InputNumberProps) {
  const {
    value: valueProp,
    defaultValue,
    onChange,
    step = 1,
    precision = 0,
    min,
    max,
    disabled = false,
    label,
    error,
    helperText,
    className,
    id,
    ...rest
  } = props;
  const ownId = useId();
  const inputId = id ?? ownId;
  const inputRef = useRef<HTMLInputElement | null>(null);

  const clamp = (next: number) => {
    let out = next;
    if (min !== undefined) out = Math.max(min, out);
    if (max !== undefined) out = Math.min(max, out);
    // 精度
    return Number(out.toFixed(precision));
  };

  const [inner, setInner] = useState<number | undefined>(defaultValue);
  const controlled = valueProp !== undefined;
  const current = controlled ? valueProp : inner;
  const shown = current !== undefined ? clamp(current).toFixed(precision) : "";

  const commit = (raw: string) => {
    if (raw.trim() === "") {
      if (!controlled) setInner(undefined);
      onChange?.(undefined);
      return;
    }
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) return;
    if (!controlled) setInner(clamp(parsed));
    onChange?.(clamp(parsed));
  };

  const bump = (delta: number) => {
    const next = clamp((current ?? 0) + delta);
    if (!controlled) setInner(next);
    onChange?.(next);
  };

  const atMin = current !== undefined && min !== undefined && current <= min;
  const atMax = current !== undefined && max !== undefined && current >= max;

  // 外部值变化时同步显示（不 remount，保持焦点）
  useEffect(() => {
    if (inputRef.current) inputRef.current.value = shown;
  }, [shown]);

  return (
    <span className={cx("ax-input-number", className)}>
      {label ? (
        <label className="ax-input-number__label" htmlFor={inputId}>
          {label}
        </label>
      ) : null}
      <span className="ax-input-number__group">
        <input
          {...rest}
          ref={inputRef}
          id={inputId}
          type="text"
          inputMode="decimal"
          className="ax-input-number__input"
          defaultValue={shown}
          disabled={disabled}
          aria-invalid={error !== undefined || undefined}
          onBlur={(event) => commit(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === "ArrowUp") {
              event.preventDefault();
              if (!disabled) bump(step);
            } else if (event.key === "ArrowDown") {
              event.preventDefault();
              if (!disabled) bump(-step);
            }
            rest.onKeyDown?.(event);
          }}
        />
        <span className="ax-input-number__steppers">
          <button
            type="button"
            className="ax-input-number__step"
            aria-label="增加"
            disabled={disabled || atMax}
            onClick={() => bump(step)}
          >
            +
          </button>
          <button
            type="button"
            className="ax-input-number__step"
            aria-label="减少"
            disabled={disabled || atMin}
            onClick={() => bump(-step)}
          >
            −
          </button>
        </span>
      </span>
      {error !== undefined ? (
        <span className="ax-input-number__error" role="alert">
          {error}
        </span>
      ) : helperText !== undefined ? (
        <span className="ax-input-number__helper">{helperText}</span>
      ) : null}
    </span>
  );
}
