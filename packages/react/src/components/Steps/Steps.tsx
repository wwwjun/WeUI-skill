import type { ReactNode } from "react";
import { cx } from "../../utils";

export type StepStatus = "wait" | "process" | "finish" | "error";

export interface StepItem {
  key: string;
  title: ReactNode;
  description?: ReactNode;
  /** 显式指定状态；缺省按 current 推导（之前 finish、当前 process、之后 wait） */
  status?: StepStatus;
}

export interface StepsProps {
  items: StepItem[];
  /** 当前步索引（从 0 起），用于推导未显式指定状态的项 */
  current?: number;
  /** 排列方向；缺省时超过 4 步自动转纵向 */
  direction?: "horizontal" | "vertical";
  className?: string;
}

/**
 * Steps · 序号宋体 14、节点 20px 细边圆；完成段 action；
 * 当前 aria-current="step"；错误步节点与文字转 danger（空心）；> 4 步转纵向。
 */
export function Steps({ items, current = 0, direction, className }: StepsProps) {
  const resolved = direction ?? (items.length > 4 ? "vertical" : "horizontal");

  const statusOf = (item: StepItem, index: number): StepStatus => {
    if (item.status) return item.status;
    if (index < current) return "finish";
    if (index === current) return "process";
    return "wait";
  };

  return (
    <ol
      className={cx("ax-steps", resolved === "vertical" && "ax-steps--vertical", className)}
      aria-label="步骤"
    >
      {items.map((item, index) => {
        const status = statusOf(item, index);
        return (
          <li
            key={item.key}
            aria-current={status === "process" ? "step" : undefined}
            className={cx("ax-steps__item", `ax-steps__item--${status}`)}
          >
            <span className="ax-steps__node" aria-hidden="true">
              {index + 1}
            </span>
            <div className="ax-steps__text">
              <div className="ax-steps__title">{item.title}</div>
              {item.description !== undefined ? (
                <div className="ax-steps__desc">{item.description}</div>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
