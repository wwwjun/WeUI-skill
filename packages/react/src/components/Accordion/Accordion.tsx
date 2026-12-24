import { useId, useState, type ReactNode } from "react";
import { cx } from "../../utils";
import { Icon } from "../Icon/Icon";

export interface AccordionItem {
  key: string;
  title: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface AccordionProps {
  items: AccordionItem[];
  /** 受控展开项 key；传 null 表示全部收起 */
  openKey?: string | null;
  defaultOpenKey?: string | null;
  /** 展开项变化回调；null 表示全部收起 */
  onToggle?: (key: string | null) => void;
  className?: string;
}

/**
 * Accordion · 标题行高 48，1px 分隔；aria-expanded + aria-controls 关联面板；
 * 默认全部收起；同一时刻至多展开一项。
 */
export function Accordion({ items, openKey, defaultOpenKey = null, onToggle, className }: AccordionProps) {
  const [inner, setInner] = useState<string | null>(defaultOpenKey);
  const current = openKey ?? inner;
  const baseId = useId();

  const toggle = (key: string, disabled?: boolean) => {
    if (disabled) return;
    const next = current === key ? null : key;
    if (openKey === undefined) setInner(next);
    onToggle?.(next);
  };

  return (
    <div className={cx("ax-accordion", className)}>
      {items.map((item) => {
        const open = !item.disabled && item.key === current;
        const triggerId = `${baseId}-acc-${item.key}`;
        const panelId = `${baseId}-acc-panel-${item.key}`;
        return (
          <div
            key={item.key}
            className={cx("ax-accordion__item", open && "is-open", item.disabled && "is-disabled")}
          >
            <h3 className="ax-accordion__heading">
              <button
                type="button"
                className="ax-accordion__trigger"
                id={triggerId}
                aria-expanded={open}
                aria-controls={panelId}
                disabled={item.disabled}
                onClick={() => toggle(item.key, item.disabled)}
              >
                <span className="ax-accordion__title">{item.title}</span>
                <Icon name="down" size="sm" className="ax-accordion__arrow" />
              </button>
            </h3>
            <div
              role="region"
              id={panelId}
              aria-labelledby={triggerId}
              hidden={!open}
              className="ax-accordion__panel"
            >
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
