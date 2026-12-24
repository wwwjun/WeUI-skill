import type { ReactNode } from "react";
import { cx } from "../../utils";

export interface BadgeProps {
  /** 计数：0 隐藏、1–99 直显、超出截断为 99+；无数字时用 dot */
  count?: number;
  /** 圆点：表示「有新内容」 */
  dot?: boolean;
  /** 圆点的可访问名称（圆点必须有标签，默认「有新内容」） */
  dotLabel?: string;
  /** 计数截断上限，默认 99 */
  overflow?: number;
  /** 计数为 0 时是否显示，默认隐藏 */
  showZero?: boolean;
  className?: string;
  /** 宿主元素；徽标 / 圆点叠在其右上角并偏移 8，不遮挡宿主 */
  children?: ReactNode;
}

function indicatorOf({ count, dot, dotLabel = "有新内容", overflow = 99, showZero = false }: BadgeProps) {
  if (dot) {
    return <span role="img" aria-label={dotLabel} className="ax-badge__dot" />;
  }
  if (count === undefined) return null;
  if (count === 0 && !showZero) return null;
  const text = count > overflow ? `${overflow}+` : String(count);
  return <span className="ax-badge__count">{text}</span>;
}

/** Badge · 圆点表示「有新内容」（role=img + 标签）；计数徽标 16px 高、偏移 8 */
export function Badge(props: BadgeProps) {
  const { className, children } = props;
  const indicator = indicatorOf(props);
  if (!indicator) return children ?? null;

  if (children === undefined || children === null) {
    return <span className={cx("ax-badge", "ax-badge--inline", className)}>{indicator}</span>;
  }

  return (
    <span className={cx("ax-badge", className)}>
      {children}
      {indicator}
    </span>
  );
}
