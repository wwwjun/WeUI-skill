import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { cx } from "../../utils";

export interface AnchorItem {
  /** 唯一标识，同时作为联动高亮的回调值 */
  key: string;
  title: string;
  /** 目标区块的选择器或「#id」；传入 id 的元素需存在于文档中 */
  href: string;
  /** 二级条目（层级 ≤ 2） */
  children?: AnchorItem[];
}

export interface AnchorProps {
  items: AnchorItem[];
  /** 无障碍名称 */
  ariaLabel?: string;
  /** 联动高亮变化时回调（滚动监听与点击都会触发） */
  onChange?: (key: string) => void;
  className?: string;
}

/** 认为滚动位置已进入某个区块的偏移量（JS 逻辑值，不属于样式 token） */
const SPY_OFFSET = 88;

function flatten(items: AnchorItem[]): AnchorItem[] {
  return items.flatMap((item) => [item, ...(item.children ? flatten(item.children) : [])]);
}

function targetOf(item: AnchorItem): HTMLElement | null {
  const selector = item.href.startsWith("#") ? item.href.slice(1) : item.href;
  if (!selector) return null;
  return document.getElementById(selector);
}

/**
 * Anchor：侧边目录 + 滚动联动高亮。当前项 action 文字 + 1px 左边线；层级 ≤ 2。
 * 点击平滑滚动到目标区块，尊重 prefers-reduced-motion。
 */
export function Anchor(props: AnchorProps) {
  const { items, ariaLabel = "页面目录", onChange, className } = props;
  const flat = flatten(items);
  const [current, setCurrent] = useState<string>(() => flat[0]?.key ?? "");
  const currentRef = useRef(current);
  currentRef.current = current;

  // 滚动联动：取视口顶部偏移以上最后一个区块；一个都没进入时取第一个
  useEffect(() => {
    if (!flat.length) return;
    const onScroll = () => {
      let next = flat[0].key;
      for (const item of flat) {
        const el = targetOf(item);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= SPY_OFFSET) next = item.key;
        else break;
      }
      if (next !== currentRef.current) {
        setCurrent(next);
        onChange?.(next);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
    // items 变化时重建监听
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  const goTo = (item: AnchorItem, event: ReactMouseEvent<HTMLAnchorElement>) => {
    const el = targetOf(item);
    if (!el) return;
    event.preventDefault();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    if (item.key !== currentRef.current) {
      setCurrent(item.key);
      onChange?.(item.key);
    }
  };

  const renderItem = (item: AnchorItem, level: 1 | 2) => (
    <li key={item.key} className="ax-anchor__item">
      <a
        href={item.href}
        aria-current={current === item.key || undefined}
        className={cx("ax-anchor__link", `ax-anchor__link--l${level}`, {
          "ax-anchor__link--current": current === item.key,
        })}
        onClick={(event) => goTo(item, event)}
      >
        {item.title}
      </a>
      {item.children?.length ? (
        <ol className="ax-anchor__list ax-anchor__list--sub">
          {item.children.map((child) => renderItem(child, 2))}
        </ol>
      ) : null}
    </li>
  );

  return (
    <nav aria-label={ariaLabel} className={cx("ax-anchor", className)}>
      <ol className="ax-anchor__list">{items.map((item) => renderItem(item, 1))}</ol>
    </nav>
  );
}
