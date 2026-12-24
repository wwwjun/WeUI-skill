import type { MouseEventHandler, ReactNode } from "react";
import { cx } from "../../utils";

export interface ListAction {
  key: string;
  label: ReactNode;
  onClick?: MouseEventHandler<HTMLAnchorElement | HTMLButtonElement>;
  /** 危险操作转 danger 色 */
  danger?: boolean;
  /** 传 href 渲染为链接 */
  href?: string;
}

export interface ListItemData {
  key: string;
  /** 主信息：超长省略 */
  title: ReactNode;
  description?: ReactNode;
  /** 行尾附加内容（如状态、徽标） */
  extra?: ReactNode;
  /** 行内操作：12px 下划线按钮，最多 2 个 */
  actions?: ListAction[];
}

export interface ListProps {
  items: ListItemData[];
  /** 是否渲染为 aria-labelledby 关联的列表语义（默认普通 ul） */
  className?: string;
}

function renderAction(action: ListAction, index: number) {
  const cls = cx("ax-list__action", action.danger && "ax-list__action--danger");
  if (action.href) {
    return (
      <a key={action.key ?? index} className={cls} href={action.href} onClick={action.onClick}>
        {action.label}
      </a>
    );
  }
  return (
    <button key={action.key ?? index} type="button" className={cls} onClick={action.onClick}>
      {action.label}
    </button>
  );
}

/**
 * List · 行内边距 20 + 1px 分隔；主信息超长省略；
 * 行内操作 12px 下划线按钮 ≤ 2 个（超出截断），危险项 danger，间距 12。
 */
export function List({ items, className }: ListProps) {
  return (
    <ul className={cx("ax-list", className)}>
      {items.map((item) => (
        <li key={item.key} className="ax-list__item">
          <div className="ax-list__main">
            <div className="ax-list__title">{item.title}</div>
            {item.description !== undefined ? <div className="ax-list__desc">{item.description}</div> : null}
          </div>
          {item.extra !== undefined ? <div className="ax-list__extra">{item.extra}</div> : null}
          {item.actions && item.actions.length > 0 ? (
            <div className="ax-list__actions">
              {item.actions.slice(0, 2).map(renderAction)}
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
