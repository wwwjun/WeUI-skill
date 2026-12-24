import { cx } from "../../utils";

export interface SkeletonProps {
  /** 文本块行数，默认 3 */
  lines?: number;
  /** 组合骨架：40px 圆头像 + 标题 + 两行（忽略 lines） */
  avatar?: boolean;
  /** 可访问名称 */
  label?: string;
  className?: string;
}

/**
 * Skeleton · 块高 12 / 16，surface-muted，0 圆角；透明度 0.6→1 循环 1.2s；
 * 组合骨架 = 40px 圆头像 + 标题 + 两行。建议仅在加载预计 > 1s 时出现；
 * 挂载骨架时容器应带 aria-busy="true"。
 */
export function Skeleton({ lines = 3, avatar = false, label = "加载中", className }: SkeletonProps) {
  const blocks = avatar ? null : Array.from({ length: Math.max(1, lines) }, (_, i) => i);
  return (
    <div role="status" aria-label={label} className={cx("ax-skeleton", avatar && "ax-skeleton--avatar", className)}>
      {avatar ? (
        <>
          <span className="ax-skeleton__avatar" aria-hidden="true" />
          <div className="ax-skeleton__body" aria-hidden="true">
            <span className="ax-skeleton__block ax-skeleton__block--md ax-skeleton__block--title" />
            <span className="ax-skeleton__block" />
            <span className="ax-skeleton__block ax-skeleton__block--last" />
          </div>
        </>
      ) : (
        <div className="ax-skeleton__body" aria-hidden="true">
          {blocks?.map((i) => (
            <span
              key={i}
              className={cx("ax-skeleton__block", i === 0 && "ax-skeleton__block--md", i === blocks.length - 1 && blocks.length > 1 && "ax-skeleton__block--last")}
            />
          ))}
        </div>
      )}
    </div>
  );
}
