import { useEffect, useRef, useState, type ReactNode } from "react";
import { Input } from "../Input/Input";
import { Icon } from "../Icon/Icon";
import { cx } from "../../utils";

export interface SearchProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** 防抖搜索回调（Enter 立即触发；输入变化按 debounce 延迟触发，默认 300ms） */
  onSearch?: (value: string) => void;
  /** 防抖毫秒，默认 300；传 0 关闭防抖 */
  debounce?: number;
  /** underline（默认，表单）/ contained（容器内的搜索、筛选、工具条） */
  variant?: "underline" | "contained";
  placeholder?: string;
  /** 空结果行内提示：输入非空且提供本属性时显示 */
  emptyText?: ReactNode;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

/**
 * Search：下划线或方框输入 + 线描放大镜 + 清除按钮；防抖；空结果行内提示。
 */
export function Search(props: SearchProps) {
  const {
    value: valueProp,
    defaultValue,
    onChange,
    onSearch,
    debounce = 300,
    variant = "underline",
    placeholder,
    emptyText,
    disabled = false,
    ariaLabel,
    className,
  } = props;
  const [inner, setInner] = useState(defaultValue ?? "");
  const controlled = valueProp !== undefined;
  const current = controlled ? valueProp : inner;
  const timerRef = useRef<number>(0);

  const update = (next: string) => {
    if (!controlled) setInner(next);
    onChange?.(next);
    if (onSearch) {
      window.clearTimeout(timerRef.current);
      if (debounce > 0) {
        timerRef.current = window.setTimeout(() => onSearch(next), debounce);
      } else {
        onSearch(next);
      }
    }
  };

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const clear = () => {
    update("");
    onSearch?.("");
  };

  return (
    <span className={cx("ax-search", className)}>
      <Input
        type="search"
        variant={variant}
        value={current}
        disabled={disabled}
        placeholder={placeholder}
        aria-label={ariaLabel}
        prefix={<Icon name="search" size="sm" />}
        suffix={
          current ? (
            <button
              type="button"
              className="ax-search__clear"
              aria-label="清除"
              onClick={clear}
            >
              <Icon name="close" size="sm" />
            </button>
          ) : undefined
        }
        onChange={(event) => update(event.currentTarget.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && onSearch) {
            event.preventDefault();
            window.clearTimeout(timerRef.current);
            onSearch((event.currentTarget as HTMLInputElement).value);
          }
        }}
      />
      {emptyText !== undefined && current ? (
        <span className="ax-search__empty" role="status">
          {emptyText}
        </span>
      ) : null}
    </span>
  );
}
