import type { ReactNode } from "react";
import { cx } from "../../utils";
import { Icon } from "../Icon/Icon";

export interface StatisticProps {
  title?: ReactNode;
  /** 数值；传 number 时按 precision 格式化 */
  value?: ReactNode;
  /** 数值小数位（value 为 number 时生效） */
  precision?: number;
  /** 单位 / 后缀 */
  suffix?: ReactNode;
  /** 趋势方向；趋势必须带「上升 / 下降」文字 */
  trend?: "up" | "down";
  /** 趋势文字，缺省按方向取「上升 / 下降」 */
  trendText?: string;
  className?: string;
}

/** Statistic · 数值 28 等宽；趋势必须带「上升 / 下降」文字，不只靠颜色与箭头 */
export function Statistic({
  title,
  value,
  precision,
  suffix,
  trend,
  trendText,
  className,
}: StatisticProps) {
  const shown =
    typeof value === "number" && precision !== undefined ? value.toFixed(precision) : value;
  const defaultTrendText = trend === "up" ? "上升" : trend === "down" ? "下降" : undefined;
  return (
    <div className={cx("ax-statistic", className)}>
      {title !== undefined ? <div className="ax-statistic__title">{title}</div> : null}
      <div className="ax-statistic__row">
        <span className="ax-statistic__value">{shown}</span>
        {suffix !== undefined ? <span className="ax-statistic__suffix">{suffix}</span> : null}
        {trend !== undefined ? (
          <span className="ax-statistic__trend">
            <Icon name={trend === "up" ? "up" : "down"} size="sm" aria-hidden="true" />
            {trendText ?? defaultTrendText}
          </span>
        ) : null}
      </div>
    </div>
  );
}
