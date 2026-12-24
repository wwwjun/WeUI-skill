import { useState, type MouseEvent, type ReactNode } from "react";
import { cx } from "../../utils";

export type TagVariant = "outline" | "soft" | "solid";

export interface TagProps {
  /** 描边（默认）/ 弱化 / 实心（仅状态强调）；同屏最多使用两种 */
  variant?: TagVariant;
  children: ReactNode;
  /** 带总数：名称后接等宽数字；计数为 0 时整个标签不渲染 */
  count?: number;
  /** 可关闭：渲染带 aria-label 的关闭按钮 */
  closable?: boolean;
  onClose?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** 关闭按钮的可访问名称，默认「移除 <标签文字>」 */
  closeLabel?: string;
  /** 可勾选：用于筛选多选，渲染为 aria-pressed 的按钮 */
  selectable?: boolean;
  /** 勾选状态（受控） */
  pressed?: boolean;
  /** 勾选初始状态（非受控） */
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean, event: MouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
  className?: string;
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="square"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M4 4l8 8M12 4l-8 8" />
    </svg>
  );
}

/**
 * Tag · 不承担主操作。可勾选与可关闭不要同时使用（按钮里不能再嵌按钮），同时传入时按可勾选处理。
 */
export function Tag(props: TagProps) {
  const {
    variant = "outline",
    children,
    count,
    closable = false,
    onClose,
    closeLabel,
    selectable = false,
    pressed,
    defaultPressed = false,
    onPressedChange,
    disabled = false,
    className,
  } = props;

  const [innerPressed, setInnerPressed] = useState(defaultPressed);
  const isPressed = pressed ?? innerPressed;
  const showClose = closable && !selectable;

  // 计数为 0 的筛选项没有意义，整个标签隐藏
  if (count === 0) return null;

  const classes = cx(
    "ax-tag",
    `ax-tag--${variant}`,
    {
      "ax-tag--selectable": selectable,
      "is-selected": selectable && isPressed,
    },
    className,
  );

  const content = (
    <>
      <span className="ax-tag__label">{children}</span>
      {count !== undefined && <span className="ax-tag__count">{count}</span>}
      {showClose && (
        <button
          type="button"
          className="ax-tag__close ax-hit-area"
          aria-label={closeLabel ?? `移除 ${typeof children === "string" ? children : "标签"}`}
          disabled={disabled}
          onClick={(event) => {
            event.stopPropagation();
            onClose?.(event);
          }}
        >
          <CloseIcon />
        </button>
      )}
    </>
  );

  if (selectable) {
    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      if (pressed === undefined) setInnerPressed((prev) => !prev);
      onPressedChange?.(!isPressed, event);
    };
    return (
      <button
        type="button"
        className={classes}
        aria-pressed={isPressed}
        disabled={disabled}
        onClick={handleClick}
      >
        {content}
      </button>
    );
  }

  return <span className={classes}>{content}</span>;
}
