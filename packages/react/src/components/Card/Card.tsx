import { type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { cx } from "../../utils";

export type CardPad = "sm" | "md" | "lg";

export interface CardProps {
  /** 标题：宋体 18 */
  title?: ReactNode;
  /** 封面：顶部 16:9 通栏 */
  cover?: ReactNode;
  /** 内边距档位：sm 20 / md 32 / lg 48，默认 md */
  pad?: CardPad;
  /** 操作行：1px 上边 + 12px 文字按钮，最多 3 个 */
  actions?: ReactNode[];
  /** 整卡可点：悬停提示可交互，提供焦点样式与 button role */
  onClick?: (event: MouseEvent<HTMLDivElement>) => void;
  className?: string;
  children?: ReactNode;
}

/** Card · 1px 边 + 2px 圆角 + surface，不投影；整卡可点时须可聚焦 */
export function Card({ title, cover, pad = "md", actions, onClick, className, children }: CardProps) {
  const clickable = typeof onClick === "function";
  const shownActions = actions?.slice(0, 3) ?? [];

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!clickable) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick(event as unknown as MouseEvent<HTMLDivElement>);
    }
  };

  return (
    <div
      className={cx("ax-card", clickable && "ax-card--clickable", className)}
      role={clickable ? "button" : undefined}
      tabIndex={clickable ? 0 : undefined}
      onClick={clickable ? onClick : undefined}
      onKeyDown={clickable ? handleKeyDown : undefined}
    >
      {cover ? <div className="ax-card__cover">{cover}</div> : null}
      <div className={cx("ax-card__body", pad !== "md" && `ax-card__body--${pad}`)}>
        {title ? <h3 className="ax-card__title">{title}</h3> : null}
        {children ? <div className="ax-card__text">{children}</div> : null}
      </div>
      {shownActions.length > 0 ? (
        <div className="ax-card__actions">
          {shownActions.map((action, index) => (
            <span key={index}>{action}</span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
