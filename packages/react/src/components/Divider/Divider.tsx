import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "../../utils";

export interface DividerProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** 水平（默认）或竖直；竖直在 flex / grid 容器内随容器拉伸 */
  orientation?: "horizontal" | "vertical";
  /** 虚线，仅用于次要分节 */
  dashed?: boolean;
  /** 分隔线上的文字，12px；有文字时文字作为普通文本被读出（如「或」） */
  children?: ReactNode;
}

/**
 * Divider · 无文字时是装饰性分隔（role=separator）。
 * 带文字时不加 role：separator 的子内容对辅助技术是隐藏的，那样文字会读不出来。
 */
export const Divider = forwardRef<HTMLDivElement, DividerProps>(function Divider(
  { orientation = "horizontal", dashed = false, className, children, ...rest },
  ref,
) {
  const vertical = orientation === "vertical";
  const hasText = !vertical && children !== undefined && children !== null;
  return (
    <div
      {...rest}
      ref={ref}
      role={hasText ? undefined : "separator"}
      aria-orientation={vertical ? "vertical" : undefined}
      className={cx(
        "ax-divider",
        { "ax-divider--vertical": vertical, "ax-divider--dashed": dashed && !vertical },
        className,
      )}
    >
      {hasText ? <span className="ax-divider__text">{children}</span> : undefined}
    </div>
  );
});

Divider.displayName = "Divider";
