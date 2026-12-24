import { useState, type MouseEventHandler, type ReactNode } from "react";
import { cx } from "../../utils";

export interface BreadcrumbItem {
  key?: string;
  title: ReactNode;
  /** 传 href 渲染为链接 */
  href?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement | HTMLButtonElement>;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  /** 折叠阈值：超过该级数用「…」折叠中间层级，默认 4 */
  collapseAfter?: number;
  /** 「…」按钮的可访问名称 */
  expandLabel?: string;
  className?: string;
}

function renderItemLink(item: BreadcrumbItem, index: number) {
  const cls = "ax-breadcrumb__link";
  if (item.href) {
    return (
      <a key={item.key ?? index} className={cls} href={item.href} onClick={item.onClick}>
        {item.title}
      </a>
    );
  }
  return (
    <button key={item.key ?? index} type="button" className={cls} onClick={item.onClick}>
      {item.title}
    </button>
  );
}

/**
 * Breadcrumb · 12px；当前页 aria-current="page" 不可点；
 * 超 4 级折叠中间层级为「…」展开按钮，点击展开全部。
 */
export function Breadcrumb({
  items,
  collapseAfter = 4,
  expandLabel = "展开被折叠的层级",
  className,
}: BreadcrumbProps) {
  const [expanded, setExpanded] = useState(false);
  const collapsible = items.length > collapseAfter && !expanded;

  const shown = collapsible ? [items[0], null, items[items.length - 2], items[items.length - 1]] : items;
  const last = items[items.length - 1];

  return (
    <nav aria-label="面包屑" className={cx("ax-breadcrumb", className)}>
      <ol className="ax-breadcrumb__list">
        {shown.map((item, index) => {
          if (item === null) {
            return (
              <li className="ax-breadcrumb__item" key="collapsed">
                <button
                  type="button"
                  className="ax-breadcrumb__link ax-breadcrumb__expand"
                  aria-expanded={false}
                  aria-label={expandLabel}
                  onClick={() => setExpanded(true)}
                >
                  …
                </button>
              </li>
            );
          }
          const isLast = item === last;
          return (
            <li className="ax-breadcrumb__item" key={item.key ?? index}>
              {isLast ? (
                <span className="ax-breadcrumb__current" aria-current="page">
                  {item.title}
                </span>
              ) : (
                renderItemLink(item, index)
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
