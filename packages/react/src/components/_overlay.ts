/**
 * 浮层共享逻辑（Select / Dropdown / Popover / Modal / Drawer / Tooltip 通用）。
 * 按 references/implementation.md §3：共享逻辑只写一份，禁止各组件自行实现。
 */

/** 视口坐标系下的矩形 */
export interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export type Placement =
  | "top"
  | "top-start"
  | "top-end"
  | "bottom"
  | "bottom-start"
  | "bottom-end"
  | "left"
  | "right";

export interface OverlayPositionOptions {
  /** 首选位置，默认 bottom-start */
  placement?: Placement;
  /** 与锚点的间距，默认 4 */
  gap?: number;
  /** 视口内边距，默认 8（契约：≥ 8px） */
  padding?: number;
}

export interface OverlayPosition {
  top: number;
  left: number;
  /** 实际采用的位置：翻转后会与首选位置不同 */
  placement: Placement;
}

const SIDE: Record<Placement, "top" | "bottom" | "left" | "right"> = {
  top: "top",
  "top-start": "top",
  "top-end": "top",
  bottom: "bottom",
  "bottom-start": "bottom",
  "bottom-end": "bottom",
  left: "left",
  right: "right",
};

const FLIP: Record<"top" | "bottom" | "left" | "right", Placement> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

/**
 * 纯函数：根据锚点矩形、浮层尺寸与视口尺寸算出浮层位置。
 * 规则：首选 placement → 端部空间不足翻转到对侧 → 翻转后仍放不下则贴边收齐到视口内边距内。
 */
export function computeOverlayPosition(
  anchor: Rect,
  overlay: { width: number; height: number },
  viewport: { width: number; height: number },
  options: OverlayPositionOptions = {},
): OverlayPosition {
  const placement = options.placement ?? "bottom-start";
  const gap = options.gap ?? 4;
  const padding = options.padding ?? 8;
  const maxLeft = Math.max(padding, viewport.width - padding - overlay.width);
  const maxTop = Math.max(padding, viewport.height - padding - overlay.height);

  const place = (p: Placement): OverlayPosition => {
    const side = SIDE[p];
    if (side === "top" || side === "bottom") {
      const top = side === "top" ? anchor.top - gap - overlay.height : anchor.top + anchor.height + gap;
      const raw = p.endsWith("-end")
        ? anchor.left + anchor.width - overlay.width
        : p.endsWith("-start")
          ? anchor.left
          : anchor.left + (anchor.width - overlay.width) / 2;
      return { top, left: raw, placement: p };
    }
    const left = side === "left" ? anchor.left - gap - overlay.width : anchor.left + anchor.width + gap;
    const raw = p.endsWith("-end")
      ? anchor.top + anchor.height - overlay.height
      : p.endsWith("-start")
        ? anchor.top
        : anchor.top + (anchor.height - overlay.height) / 2;
    return { top: raw, left, placement: p };
  };

  const fits = (pos: OverlayPosition) =>
    pos.top >= padding && pos.left >= padding && pos.top <= maxTop && pos.left <= maxLeft;

  const settle = (pos: OverlayPosition) => ({
    ...pos,
    top: Math.min(Math.max(pos.top, padding), maxTop),
    left: Math.min(Math.max(pos.left, padding), maxLeft),
  });

  const preferred = place(placement);
  if (fits(preferred)) return settle(preferred);

  const flipped = place(FLIP[SIDE[placement]]);
  if (fits(flipped)) return settle(flipped);

  // 两边都放不下：保留首选方向，贴边收齐
  return settle(preferred);
}

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** 面板内可聚焦且未被隐藏的元素 */
export function focusableIn(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => {
    if (el.closest("[inert]")) return false;
    if (el.hidden || el.getAttribute("aria-hidden") === "true") return false;
    const style = getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden";
  });
}

/**
 * 焦点锁定（Modal / Drawer 通用）：Tab / Shift+Tab 在面板内循环，面板外获得焦点时拉回。
 * 返回解除函数；调用方在关闭时调用，焦点回到打开前的元素。
 */
export function trapFocus(panel: HTMLElement, options: { initialFocus?: HTMLElement | null } = {}) {
  const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const targets = () => focusableIn(panel);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Tab") return;
    const list = targets();
    if (!list.length) {
      event.preventDefault();
      panel.focus();
      return;
    }
    const first = list[0];
    const last = list[list.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === panel || !panel.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || active === panel || !panel.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  };

  const onFocusIn = (event: FocusEvent) => {
    const target = event.target;
    if (target instanceof Node && !panel.contains(target)) {
      (options.initialFocus ?? targets()[0] ?? panel).focus();
    }
  };

  panel.addEventListener("keydown", onKeyDown);
  document.addEventListener("focusin", onFocusIn);
  document.addEventListener("focus", onFocusIn, true);

  (options.initialFocus ?? targets()[0] ?? panel).focus();

  return () => {
    panel.removeEventListener("keydown", onKeyDown);
    document.removeEventListener("focusin", onFocusIn);
    document.removeEventListener("focus", onFocusIn, true);
    if (previous && document.contains(previous)) previous.focus();
  };
}

/**
 * 页面滚动锁定（仅 Modal / Drawer 需要）：隐藏滚动条并用内边距补偿，避免页面横向跳动。
 * 返回解除函数。
 */
export function lockScroll(target: HTMLElement = document.body) {
  const scrollbar = window.innerWidth - document.documentElement.clientWidth;
  const previous = {
    overflow: target.style.overflow,
    paddingRight: target.style.paddingRight,
  };
  target.style.overflow = "hidden";
  if (scrollbar > 0) target.style.paddingRight = `calc(${getComputedStyle(target).paddingRight} + ${scrollbar}px)`;
  return () => {
    target.style.overflow = previous.overflow;
    target.style.paddingRight = previous.paddingRight;
  };
}
