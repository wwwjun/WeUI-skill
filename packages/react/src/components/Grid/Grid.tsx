import { Children, isValidElement, type ReactNode } from "react";
import { cx } from "../../utils";

export type SpaceSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl";
export type SpaceDirection = "horizontal" | "vertical";

export interface SpaceProps {
  /** 间距阶梯，取 space token；默认 sm（12） */
  size?: SpaceSize;
  /** 排列方向，默认水平 */
  direction?: SpaceDirection;
  /** 允许换行（仅水平方向有意义） */
  wrap?: boolean;
  /** 相邻子项之间插入的分隔内容 */
  split?: ReactNode;
  className?: string;
  children?: ReactNode;
}

/** Space · 间距容器：用 gap 表达间距，不用空 div；间距阶梯只取 space token */
export function Space({
  size = "sm",
  direction = "horizontal",
  wrap = false,
  split,
  className,
  children,
}: SpaceProps) {
  const items = Children.toArray(children);
  return (
    <div
      className={cx(
        "ax-space",
        `ax-space--${size}`,
        direction === "vertical" && "ax-space--vertical",
        wrap && "ax-space--wrap",
        className,
      )}
    >
      {items.map((item, index) => (
        <div className="ax-space__item" key={index}>
          {item}
          {split && index < items.length - 1 ? (
            <span className="ax-space__split" aria-hidden="true">
              {split}
            </span>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export type RowGutter = "xs" | "sm" | "md" | "lg" | "xl";

export interface RowProps {
  /** 列间距阶梯，默认 md（20） */
  gutter?: RowGutter;
  className?: string;
  children?: ReactNode;
}

/** Row · 12 列栅格容器，窄屏堆叠为 1 列 */
export function Row({ gutter = "md", className, children }: RowProps) {
  return (
    <div className={cx("ax-row", gutter !== "md" && `ax-row--gutter-${gutter}`, className)}>{children}</div>
  );
}

export type ColSpan = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export interface ColProps {
  /** 占列数 1–12，默认 12（整行） */
  span?: ColSpan;
  className?: string;
  children?: ReactNode;
}

/** Col · 栅格列：span 只取 1–12 */
export function Col({ span = 12, className, children }: ColProps) {
  return (
    <div className={cx("ax-col", `ax-col--${span}`, className)}>{children}</div>
  );
}

function isSider(child: ReactNode): boolean {
  return isValidElement(child) && (child.type === Sider || (child.type as { displayName?: string })?.displayName === "Layout.Sider");
}

export interface LayoutProps {
  /** 含侧栏时切换为横向骨架；缺省时自动检测直接子级中的 Sider */
  hasSider?: boolean;
  className?: string;
  children?: ReactNode;
}

function LayoutBase({ hasSider, className, children }: LayoutProps) {
  const auto = Children.toArray(children).some(isSider);
  return (
    <section className={cx("ax-layout", (hasSider ?? auto) && "ax-layout--has-sider", className)}>
      {children}
    </section>
  );
}

export interface LayoutPartProps {
  className?: string;
  children?: ReactNode;
}

function Header({ className, children }: LayoutPartProps) {
  return <header className={cx("ax-layout__header", className)}>{children}</header>;
}

function Sider({ className, children }: LayoutPartProps) {
  return <aside className={cx("ax-layout__sider", className)}>{children}</aside>;
}

function Content({ className, children }: LayoutPartProps) {
  return <main className={cx("ax-layout__content", className)}>{children}</main>;
}

function Footer({ className, children }: LayoutPartProps) {
  return <footer className={cx("ax-layout__footer", className)}>{children}</footer>;
}

/** Layout · 页面骨架：Header / Sider / Content / Footer；窄屏侧栏回到内容上方 */
export const Layout = Object.assign(LayoutBase, {
  Header,
  Sider,
  Content,
  Footer,
});
