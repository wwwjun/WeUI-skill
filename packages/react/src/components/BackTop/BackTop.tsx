import { useEffect, useState } from "react";
import { cx } from "../../utils";
import { Icon } from "../Icon/Icon";

export interface BackTopProps {
  /** 滚动超过该值（px）时出现，默认 400 */
  visibilityHeight?: number;
  onClick?: () => void;
  className?: string;
}

/** 是否偏好减少动效（JS 侧判断，CSS 侧另有媒体查询） */
function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * BackTop：40px 方框按钮 + 上箭头；滚动 > 400px 出现；固定右下 24；
 * 出现/消失只用透明度；点击平滑回顶，reduced-motion 直接跳顶。
 */
export function BackTop(props: BackTopProps) {
  const { visibilityHeight = 400, onClick, className } = props;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > visibilityHeight);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [visibilityHeight]);

  const goTop = () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    onClick?.();
  };

  return (
    <button
      type="button"
      aria-label="回到顶部"
      aria-hidden={!visible || undefined}
      tabIndex={visible ? 0 : -1}
      className={cx("ax-backtop", "ax-hit-area", { "ax-backtop--hidden": !visible }, className)}
      onClick={goTop}
    >
      <Icon name="arrow-up" />
    </button>
  );
}
