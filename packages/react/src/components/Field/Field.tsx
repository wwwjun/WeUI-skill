import { useId, type ReactNode } from "react";
import { cx } from "../../utils";

export interface FieldIds {
  helperId: string;
  errorId: string;
  countId: string;
}

export interface FieldProps {
  /** 关联控件的 id */
  htmlFor: string;
  label?: ReactNode;
  /** 必填：标签前置 danger 星号 */
  required?: boolean;
  /** 有值即错误态：danger 色文案，并由控件 aria-describedby 指向 */
  error?: ReactNode;
  helperText?: ReactNode;
  /** 计数：超限时计数转 danger 并加入 aria-describedby */
  count?: { value: number; max: number };
  /** 由 useFieldA11y 生成，保证文案节点与控件的 aria-describedby 指向一致 */
  ids: FieldIds;
  className?: string;
  children: ReactNode;
}

/**
 * useFieldA11y · 输入类组件共用：生成帮助 / 错误 / 计数三个文案节点的 id，
 * 并算出控件需要的 aria-invalid 与 aria-describedby。
 */
export function useFieldA11y(options: {
  error?: ReactNode;
  helperText?: ReactNode;
  over: boolean;
  /** 使用方额外传入的 aria-describedby，原样保留 */
  extraDescribedBy?: string;
}) {
  const helperId = useId();
  const errorId = useId();
  const countId = useId();
  const hasError = Boolean(options.error);
  const describedBy = [
    hasError && errorId,
    !hasError && Boolean(options.helperText) && helperId,
    options.over && countId,
    options.extraDescribedBy,
  ]
    .filter(Boolean)
    .join(" ");

  return {
    helperId,
    errorId,
    countId,
    invalid: hasError || options.over,
    describedBy: describedBy || undefined,
  };
}

/**
 * Field · 标签 + 控件 + 帮助 / 错误 / 计数。Input 与 Textarea 共用，本身不渲染控件。
 */
export function Field({
  htmlFor,
  label,
  required = false,
  error,
  helperText,
  count,
  ids,
  className,
  children,
}: FieldProps) {
  const over = count ? count.value > count.max : false;
  const message = error ? (
    <p className="ax-field__message ax-field__message--error" id={ids.errorId}>
      {error}
    </p>
  ) : helperText ? (
    <p className="ax-field__message" id={ids.helperId}>
      {helperText}
    </p>
  ) : null;

  return (
    <div className={cx("ax-field", className)}>
      {label && (
        <label className="ax-field__label" htmlFor={htmlFor}>
          {required && (
            <span className="ax-field__required" aria-hidden="true">
              ＊
            </span>
          )}
          {label}
        </label>
      )}
      {children}
      {(message || count) && (
        <div className="ax-field__row">
          {message}
          {count && (
            <span className={cx("ax-field__count", { "is-over": over })} id={ids.countId}>
              {count.value} / {count.max}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
