import { useId, useRef, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { useControllableState, useRovingFocus } from "../_hooks";
import { cx } from "../../utils";

export interface SegmentedOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

export interface SegmentedProps {
  /** 2–5 项；超出改用 Select */
  options: SegmentedOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, prev: string) => void;
  /** 可访问名称 */
  ariaLabel?: string;
  className?: string;
}

/**
 * Segmented：2–5 项同宽，1px 边容器，2px 圆角；选中 action 填充 + on-action；
 * 左右键切换（roving tabindex）。
 */
export function Segmented(props: SegmentedProps) {
  const { options, value: valueProp, defaultValue, onChange, ariaLabel, className } = props;
  const [value, setValue] = useControllableState<string | undefined>(
    valueProp,
    defaultValue ?? options[0]?.value,
    onChange ? (next, prev) => onChange(next ?? options[0]!.value, prev ?? options[0]!.value) : undefined,
  );
  const baseId = useId();
  const groupRef = useRef<HTMLDivElement | null>(null);
  const roving = useRovingFocus({ itemSelector: ".ax-segmented__item", orientation: "horizontal" });

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    roving.onKeyDown(event);
    // Enter/Space 选中由 button 天生 click 处理
  };

  return (
    <div
      ref={groupRef}
      role="radiogroup"
      aria-label={ariaLabel}
      className={cx("ax-segmented", className)}
      onKeyDown={handleKeyDown}
    >
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <button
            key={option.value}
            id={`ax-segmented-${baseId}-${option.value}`}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            className={cx("ax-segmented__item", { "ax-segmented__item--selected": selected })}
            disabled={option.disabled}
            onClick={() => setValue(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
