import type { ReactNode } from "react";
import { cx } from "../../utils";

export interface DescriptionsItem {
  key: string;
  label: ReactNode;
  value: ReactNode;
}

export interface DescriptionsProps {
  items: DescriptionsItem[];
  /** 带边框变体：1px 外框 + 单元格 8×20 + 行间 1px 线 + 键列右线 + 键列宽 72 */
  bordered?: boolean;
  /** 键值对之间的分隔冒号 */
  colon?: boolean;
  title?: ReactNode;
  className?: string;
}

/** Descriptions · 两列键值（标签 12px text-muted，值 14）；窄屏回退一列 */
export function Descriptions({ items, bordered = false, colon = false, title, className }: DescriptionsProps) {
  return (
    <div className={cx("ax-descriptions", bordered && "ax-descriptions--bordered", className)}>
      {title !== undefined ? <div className="ax-descriptions__title">{title}</div> : null}
      <dl className="ax-descriptions__list">
        {items.map((item) => (
          <div className="ax-descriptions__pair" key={item.key}>
            <dt className="ax-descriptions__label">
              {item.label}
              {colon ? "：" : null}
            </dt>
            <dd className="ax-descriptions__value">{item.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
