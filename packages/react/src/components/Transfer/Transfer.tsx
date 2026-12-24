import { useState } from "react";
import { cx } from "../../utils";
import { Icon } from "../Icon/Icon";

export interface TransferItem {
  key: string;
  title: string;
  disabled?: boolean;
}

export interface TransferProps {
  /** 全量数据 */
  data: TransferItem[];
  /** 已选（右栏）keys，受控 */
  targetKeys?: string[];
  defaultTargetKeys?: string[];
  onChange?: (targetKeys: string[], direction: "left" | "right", movedKeys: string[]) => void;
  /** 栏标题，默认「未选 / 已选」 */
  titles?: [string, string];
  disabled?: boolean;
  className?: string;
}

/**
 * Transfer：双栏 + 中间移动按钮（无可移项时禁用）；表头 12px 带已选计数；
 * 项可勾选、禁用项不可移；窄屏改上下布局（CSS）。
 */
export function Transfer(props: TransferProps) {
  const { data, targetKeys: targetProp, defaultTargetKeys = [], onChange, titles = ["未选", "已选"], disabled = false, className } = props;
  const [innerTarget, setInnerTarget] = useState<Set<string>>(() => new Set(defaultTargetKeys));
  const [leftChecked, setLeftChecked] = useState<Set<string>>(new Set());
  const [rightChecked, setRightChecked] = useState<Set<string>>(new Set());

  const target = targetProp !== undefined ? new Set(targetProp) : innerTarget;

  const setTarget = (next: Set<string>, direction: "left" | "right", movedKeys: string[]) => {
    if (targetProp === undefined) setInnerTarget(new Set(next));
    onChange?.([...next], direction, movedKeys);
  };

  const toggle = (side: "left" | "right", key: string) => {
    const setter = side === "left" ? setLeftChecked : setRightChecked;
    const current = side === "left" ? leftChecked : rightChecked;
    const next = new Set(current);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setter(next);
  };

  const moveRight = () => {
    const movable = [...leftChecked].filter((k) => {
      const item = data.find((d) => d.key === k);
      return item && !item.disabled && !target.has(k);
    });
    if (movable.length === 0) return;
    const next = new Set([...target, ...movable]);
    setTarget(next, "right", movable);
    setLeftChecked(new Set());
  };

  const moveLeft = () => {
    const movable = [...rightChecked].filter((k) => {
      const item = data.find((d) => d.key === k);
      return item && !item.disabled;
    });
    if (movable.length === 0) return;
    const next = new Set(target);
    for (const k of movable) next.delete(k);
    setTarget(next, "left", movable);
    setRightChecked(new Set());
  };

  const sourceItems = data.filter((d) => !target.has(d.key));
  const targetItems = data.filter((d) => target.has(d.key));

  const renderColumn = (side: "left" | "right", items: TransferItem[], checked: Set<string>, title: string, count: number) => (
    <div className="ax-transfer__column" aria-label={title}>
      <div className="ax-transfer__head">
        <span className="ax-transfer__title">{title}</span>
        <span className="ax-transfer__count" aria-live="polite">
          已选 {count}
        </span>
      </div>
      <ul className="ax-transfer__list" role="listbox" aria-multiselectable="true" aria-label={title}>
        {items.length === 0 ? (
          <li className="ax-transfer__empty">暂无数据</li>
        ) : (
          items.map((item) => (
            <li key={item.key}>
              <button
                type="button"
                role="option"
                aria-selected={checked.has(item.key)}
                aria-disabled={item.disabled || undefined}
                className={cx("ax-transfer__item", {
                  "ax-transfer__item--selected": checked.has(item.key),
                  "ax-transfer__item--disabled": item.disabled,
                })}
                onClick={() => {
                  if (!item.disabled && !disabled) toggle(side, item.key);
                }}
              >
                <span aria-hidden="true" className={cx("ax-transfer__box", { "ax-transfer__box--on": checked.has(item.key) })} />
                <span className="ax-transfer__item-title">{item.title}</span>
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  );

  return (
    <div className={cx("ax-transfer", className)}>
      {renderColumn("left", sourceItems, leftChecked, titles[0]!, sourceItems.length - sourceItems.filter((i) => i.disabled).length)}
      <div className="ax-transfer__actions">
        <button
          type="button"
          className="ax-transfer__move"
          aria-label="移到已选"
          disabled={disabled || leftChecked.size === 0}
          onClick={moveRight}
        >
          <Icon name="right" size="sm" aria-hidden="true" />
        </button>
        <button
          type="button"
          className="ax-transfer__move"
          aria-label="移回未选"
          disabled={disabled || rightChecked.size === 0}
          onClick={moveLeft}
        >
          <Icon name="left" size="sm" aria-hidden="true" />
        </button>
      </div>
      {renderColumn("right", targetItems, rightChecked, titles[1]!, targetItems.length - targetItems.filter((i) => i.disabled).length)}
    </div>
  );
}
