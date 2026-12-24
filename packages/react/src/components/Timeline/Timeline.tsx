import type { ReactNode } from "react";
import { cx } from "../../utils";

export type TimelineStatus = "finish" | "process" | "wait";

export interface TimelineItem {
  key: string;
  title: ReactNode;
  description?: ReactNode;
  /** 时间戳：12px 等宽 */
  time?: ReactNode;
  status?: TimelineStatus;
}

export interface TimelineProps {
  items: TimelineItem[];
  className?: string;
}

/**
 * Timeline · 1px 竖线 + 节点；完成 / 进行中 / 待办三态，不只靠颜色：
 * 完成 = 实心节点、进行中 = 空心节点带中点、待办 = 空节点；时间戳 12px 等宽。
 */
export function Timeline({ items, className }: TimelineProps) {
  return (
    <ul className={cx("ax-timeline", className)} aria-label="时间线">
      {items.map((item) => (
        <li
          key={item.key}
          className={cx("ax-timeline__item", item.status && `ax-timeline__item--${item.status}`)}
        >
          <span className="ax-timeline__node" aria-hidden="true" />
          <div className="ax-timeline__content">
            <div className="ax-timeline__title">{item.title}</div>
            {item.description !== undefined ? (
              <div className="ax-timeline__desc">{item.description}</div>
            ) : null}
            {item.time !== undefined ? <span className="ax-timeline__time">{item.time}</span> : null}
          </div>
        </li>
      ))}
    </ul>
  );
}
