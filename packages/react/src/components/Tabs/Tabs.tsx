import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../../utils";
import { useRovingFocus } from "../_hooks";

export interface TabItem {
  key: string;
  label: ReactNode;
  disabled?: boolean;
  /** 页签对应面板；不传则只渲染页签条 */
  content?: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  /** 受控当前页签 key */
  activeKey?: string;
  defaultActiveKey?: string;
  onChange?: (key: string) => void;
  className?: string;
}

/**
 * Tabs · 文字页签 + 1px action 底线；未选 text-muted；切换只做底线位移 220ms。
 * 左右键在页签间漫游（roving tabindex），Home / End 跳首尾。
 */
export function Tabs({ items, activeKey, defaultActiveKey, onChange, className }: TabsProps) {
  const [inner, setInner] = useState<string | undefined>(() => defaultActiveKey ?? items[0]?.key);
  const current = activeKey ?? inner;
  const baseId = useId();

  const select = (key: string) => {
    if (activeKey === undefined) setInner(key);
    onChange?.(key);
  };

  const roving = useRovingFocus({
    itemSelector: "[role='tab']",
    orientation: "horizontal",
    onMove: (_index, item) => {
      const key = item.getAttribute("data-key");
      if (key) select(key);
    },
  });

  const hasPanels = items.some((item) => item.content !== undefined);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    roving.onKeyDown(event);
  };

  return (
    <section className={cx("ax-tabs", className)}>
      <div role="tablist" className="ax-tabs__list" onKeyDown={handleKeyDown}>
        {items.map((item) => {
          const selected = item.key === current;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              data-key={item.key}
              id={`${baseId}-tab-${item.key}`}
              aria-selected={selected}
              aria-controls={item.content !== undefined ? `${baseId}-panel-${item.key}` : undefined}
              tabIndex={selected ? 0 : -1}
              className={cx("ax-tabs__tab", selected && "is-active")}
              disabled={item.disabled}
              onClick={() => select(item.key)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {hasPanels
        ? items.map((item) => {
            if (item.content === undefined) return null;
            const selected = item.key === current;
            return (
              <div
                key={item.key}
                role="tabpanel"
                id={`${baseId}-panel-${item.key}`}
                aria-labelledby={`${baseId}-tab-${item.key}`}
                hidden={!selected}
                tabIndex={0}
                className="ax-tabs__panel"
              >
                {item.content}
              </div>
            );
          })
        : null}
    </section>
  );
}
