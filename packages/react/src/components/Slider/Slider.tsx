import { useId, useRef, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { useControllableState } from "../_hooks";
import { cx } from "../../utils";

export interface SliderProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** 最小值，默认 0 */
  min?: number;
  /** 最大值，默认 100 */
  max?: number;
  /** 步长，默认 1 */
  step?: number;
  /** 分档刻度：轨道下 12px 刻度，首尾对齐端点 */
  marks?: number[];
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

/**
 * Slider：轨道 2px、已选段 action；滑钮 16px 方形；右侧等宽当前值；
 * 有分档时轨道下显示 12px 刻度（首尾对齐端点）；←/→、Home/End。
 */
export function Slider(props: SliderProps) {
  const { value: valueProp, defaultValue, onChange, min = 0, max = 100, step = 1, marks, disabled = false, ariaLabel, className } = props;
  const [value, setValue] = useControllableState<number>(valueProp, defaultValue ?? min, onChange);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const knobRef = useRef<HTMLDivElement | null>(null);
  const labelId = useId();

  const clamp = (next: number) => Math.min(max, Math.max(min, next));
  const percent = ((value - min) / (max - min)) * 100;

  const move = (delta: number) => {
    if (disabled) return;
    setValue(clamp(value + delta));
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (disabled || event.defaultPrevented) return;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowUp":
        event.preventDefault();
        move(step);
        break;
      case "ArrowLeft":
      case "ArrowDown":
        event.preventDefault();
        move(-step);
        break;
      case "Home":
        event.preventDefault();
        setValue(min);
        break;
      case "End":
        event.preventDefault();
        setValue(max);
        break;
    }
  };

  // 点击轨道跳转：吸附到最近步长
  const handleTrackPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const ratio = rect.width > 0 ? (event.clientX - rect.left) / rect.width : 0;
    const raw = min + ratio * (max - min);
    setValue(clamp(Math.round((raw - min) / step) * step + min));
    knobRef.current?.focus();
  };

  return (
    <div className={cx("ax-slider", { "ax-slider--disabled": disabled }, className)}>
      <div
        ref={trackRef}
        role="slider"
        id={labelId}
        aria-label={ariaLabel}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : 0}
        className="ax-slider__control"
        onKeyDown={handleKeyDown}
        onPointerDown={handleTrackPointerDown}
      >
        <div className="ax-slider__rail" />
        <div className="ax-slider__fill" style={{ width: `${percent}%` }} />
        <div ref={knobRef} className="ax-slider__knob" style={{ left: `${percent}%` }} />
      </div>
      <span className="ax-slider__value" aria-hidden="true">
        {value}
      </span>
      {marks !== undefined && marks.length > 0 ? (
        <div className="ax-slider__marks" aria-hidden="true">
          {marks.map((mark) => (
            <span
              key={mark}
              className={cx("ax-slider__mark", { "ax-slider__mark--passed": value >= mark })}
              style={{
                left: `${((mark - min) / (max - min)) * 100}%`,
                transform: mark === min ? "none" : mark === max ? "translateX(-100%)" : "translateX(-50%)",
              }}
            >
              {mark}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
