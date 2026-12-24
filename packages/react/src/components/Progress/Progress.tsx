import { cx } from "../../utils";

export type ProgressStatus = "normal" | "success" | "danger";
export type ProgressType = "line" | "circle";

export interface ProgressProps {
  /** 线形（默认）/ 环形 */
  type?: ProgressType;
  /** 百分比 0–100 */
  percent?: number;
  /** 不确定进度（仅线形）：数值列显示「…」 */
  indeterminate?: boolean;
  status?: ProgressStatus;
  /** 是否显示数值，默认 true */
  showValue?: boolean;
  /** 阶段描述（如「第 2 步 / 共 5 步」），优先于百分比数字 */
  stage?: string;
  /** 环形或数值的可访问名称 */
  label?: string;
  className?: string;
}

/**
 * Progress · 线形：轨道与填充各 2px、方角；不确定用 1px 线段平移 380ms；
 * 环形 64px = 1px 轨道环 + 1px 填充环（12 点起顺时针），中心 12px 等宽百分比；
 * 必须给百分比或阶段。
 */
export function Progress({
  type = "line",
  percent = 0,
  indeterminate = false,
  status = "normal",
  showValue = true,
  stage,
  label,
  className,
}: ProgressProps) {
  const clamped = Math.min(100, Math.max(0, percent));
  const aria = indeterminate
    ? {}
    : { "aria-valuenow": clamped, "aria-valuetext": stage ?? `${clamped}%` };

  if (type === "circle") {
    return (
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "进度"}
        className={cx("ax-progress", "ax-progress--circle", `ax-progress--${status}`, className)}
        {...aria}
      >
        <div className="ax-progress__ring">
          <svg viewBox="0 0 64 64" className="ax-progress__ring-svg" aria-hidden="true" focusable="false">
            {/* 12 点起顺时针：旋转 -90°；pathLength=100 使弧长按百分比计 */}
            <circle
              className="ax-progress__ring-track"
              cx="32"
              cy="32"
              r="31"
              pathLength={100}
              fill="none"
              strokeWidth={1}
            />
            <circle
              className="ax-progress__ring-fill"
              cx="32"
              cy="32"
              r="31"
              pathLength={100}
              fill="none"
              strokeWidth={1}
              strokeDasharray={`${clamped} ${100 - clamped}`}
              transform="rotate(-90 32 32)"
            />
          </svg>
          <span className="ax-progress__ring-text">{stage ?? `${clamped}%`}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? "进度"}
      className={cx(
        "ax-progress",
        "ax-progress--line",
        `ax-progress--${status}`,
        indeterminate && "ax-progress--indeterminate",
        className,
      )}
      {...aria}
    >
      <div className="ax-progress__track">
        <div className="ax-progress__fill" style={indeterminate ? undefined : { width: `${clamped}%` }} />
      </div>
      {showValue ? (
        <span className="ax-progress__value">{indeterminate ? "…" : (stage ?? `${clamped}%`)}</span>
      ) : null}
    </div>
  );
}
