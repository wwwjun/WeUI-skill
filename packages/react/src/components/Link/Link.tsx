import { forwardRef } from "react";
import type { AnchorHTMLAttributes } from "react";
import { cx } from "../../utils";

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** 独立链接：1px 底线 + 行尾箭头；默认为正文内下划线形态 */
  standalone?: boolean;
  /** 外部链接：自动补 target=_blank 与 rel=noopener noreferrer */
  external?: boolean;
}

function ArrowIcon() {
  return (
    <svg
      className="ax-link__arrow"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="square"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

/** Link · 正文内下划线或独立链接；不整段染色 */
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { standalone = false, external = false, className, children, target, rel, ...rest },
  ref,
) {
  return (
    <a
      {...rest}
      ref={ref}
      className={cx("ax-link", { "ax-link--standalone": standalone }, className)}
      target={external ? target ?? "_blank" : target}
      rel={external ? rel ?? "noopener noreferrer" : rel}
    >
      {children}
      {standalone && <ArrowIcon />}
    </a>
  );
});

Link.displayName = "Link";
