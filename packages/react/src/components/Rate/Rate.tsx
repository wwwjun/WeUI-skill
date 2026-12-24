import { useRef, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { useControllableState } from "../_hooks";
import { cx } from "../../utils";

export interface RateProps {
  /** 当前值（整星） */
  value?: number;
  defaultValue?: number;
  onChange?: (value: number, prev: number) => void;
  /** 可访问名称 */
  ariaLabel?: string;
  /** 自定义文字结果渲染；默认 `4.0 / 5` 等宽 */
  renderText?: (value: number, max: number) => ReactNode;
  /** 星数，默认 5 */
  max?: number;
  /** 只读展示 */
  readOnly?: boolean;
  className?: string;
}

/** 线描五角星：1px 描边，选中时填充 action */
function Star({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ax-rate__star-svg">
      <path
        d="M12 3.5l2.6 5.6 6.1 0.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6-4.5-4.2 6.1-0.8z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Rate：5 个线性图形 + 文字结果（如 `4.0 / 5`）；选中 action（实心填充，未选空心轮廓，
 * 不只靠颜色）；←/→ 调整评分，焦点随值移动。
 */
export function Rate(props: RateProps) {
  const { value: valueProp, defaultValue, onChange, ariaLabel, renderText, max = 5, readOnly = false, className } = props;
  const [value, setValue] = useControllableState<number | undefined>(
    valueProp,
    defaultValue ?? 0,
    onChange ? (next, prev) => onChange(next ?? 0, prev ?? 0) : undefined,
  );
  const starsRef = useRef<HTMLDivElement | null>(null);

  const current = value ?? 0;
  const text = renderText ? renderText(current, max) : `${current.toFixed(1)} / ${max}`;

  const focusStar = (star: number) => {
    starsRef.current
      ?.querySelectorAll<HTMLElement>(".ax-rate__star")
      [Math.min(Math.max(star - 1, 0), max - 1)]?.focus();
  };

  const adjust = (delta: number) => {
    const next = Math.min(max, Math.max(0, current + delta));
    setValue(next);
    focusStar(next);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (readOnly || event.defaultPrevented) return;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowUp":
        event.preventDefault();
        adjust(1);
        break;
      case "ArrowLeft":
      case "ArrowDown":
        event.preventDefault();
        adjust(-1);
        break;
      case "Home":
        event.preventDefault();
        setValue(0);
        break;
      case "End":
        event.preventDefault();
        setValue(max);
        focusStar(max);
        break;
      case "Enter":
      case " ":
        // 星上的 Enter/Space 由按钮 click 处理
        break;
    }
  };

  const starList = Array.from({ length: max }, (_, index) => {
    const star = index + 1;
    const filled = current >= star;
    if (readOnly) {
      return (
        <span key={star} data-testid="ax-rate-star" className={cx("ax-rate__star", "ax-rate__star--readonly", { "ax-rate__star--filled": filled })}>
          <Star filled={filled} />
        </span>
      );
    }
    return (
      <button
        key={star}
        type="button"
        role="radio"
        aria-checked={current === star}
        aria-label={`${star} 星`}
        tabIndex={current === star ? 0 : -1}
        data-testid="ax-rate-star"
        className={cx("ax-rate__star", { "ax-rate__star--filled": filled })}
        onClick={() => setValue(star)}
      >
        <Star filled={filled} />
      </button>
    );
  });

  return (
    <div className={cx("ax-rate", className)}>
      <div
        ref={starsRef}
        role={readOnly ? "img" : "radiogroup"}
        aria-label={ariaLabel ?? (readOnly ? `评分 ${text}` : "评分")}
        aria-valuenow={readOnly ? current : undefined}
        className="ax-rate__stars"
        onKeyDown={handleKeyDown}
      >
        {starList}
      </div>
      <span className="ax-rate__text">{text}</span>
    </div>
  );
}
