/**
 * 浮层系统：所有锚点浮层（Dropdown / Select / Popover / Tooltip / DatePicker …）的公共实现。
 * 落实 references/components.md「浮层通用规则」：
 *   定位：首选锚点相邻位 → 空间不足翻转 → 仍不足贴边收齐；先隐藏量尺寸再显示，不闪烁；
 *   关闭：Esc、点击外部两条路径；焦点关闭后回到触发器；
 *   嵌套：浮层内再开浮层时，内层不视为外层的「外部」。
 */
import {
  useCallback,
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { computeOverlayPosition, focusableIn, lockScroll, trapFocus, type Placement } from "./_overlay";
import { cx } from "../utils";

export type FloatingLayer = "dropdown" | "overlay" | "modal" | "toast" | "tooltip";
export type CloseReason = "escape" | "outside";

/** 同一根浮层及其内嵌套的浮层共享一个根标识，用于区分「点击外部」与「点击内层浮层」 */
const RootContext = createContext<string | null>(null);

/** 渲染到 <body> 末尾；首次渲染返回空，保证服务端渲染安全 */
export function Portal({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? createPortal(children, document.body) : null;
}

export interface FloatingProps extends Omit<HTMLAttributes<HTMLDivElement>, "id"> {
  /** 打开时才渲染 */
  open: boolean;
  /** 触发器 */
  anchorRef: RefObject<HTMLElement | null>;
  onClose: (reason: CloseReason) => void;
  /** 首选位置，默认 bottom-start */
  placement?: Placement;
  /** 层级，只用语义层级 token，默认 overlay */
  layer?: FloatingLayer;
  /** 面板最小宽度与触发器等宽（下拉类） */
  matchWidth?: boolean;
  /** 打开后把焦点移入面板：first = 面板内第一个可聚焦元素，panel = 面板本身 */
  initialFocus?: "first" | "panel" | "none";
  closeOnEscape?: boolean;
  closeOnOutside?: boolean;
  /** 关闭后是否把焦点还给触发器；悬停型浮层（Tooltip）应关掉，避免 focus 又触发显示 */
  returnFocus?: boolean;
  id?: string;
}

/** 事件目标是否落在与当前浮层同根的浮层面板内 */
function inSameRoot(target: EventTarget | null, rootId: string): boolean {
  if (!(target instanceof Element)) return false;
  return target.closest("[data-floating-root]")?.getAttribute("data-floating-root") === rootId;
}

interface Position {
  top: number;
  left: number;
  minWidth?: number;
  placement: Placement;
}

export function Floating(props: FloatingProps) {
  const own = useId();
  const inherited = useContext(RootContext);
  const rootId = inherited ?? own;
  if (!props.open) return null;
  return (
    <RootContext.Provider value={rootId}>
      <Portal>
        <FloatingInner {...props} rootId={rootId} />
      </Portal>
    </RootContext.Provider>
  );
}

function FloatingInner({
  open: _open,
  anchorRef,
  onClose,
  placement = "bottom-start",
  layer = "overlay",
  matchWidth = false,
  initialFocus = "none",
  closeOnEscape = true,
  closeOnOutside = true,
  returnFocus = true,
  id,
  className,
  style,
  onKeyDown: onKeyDownUser,
  tabIndex,
  rootId,
  children,
  ...rest
}: FloatingProps & { rootId: string }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const [pos, setPos] = useState<Position | null>(null);
  const visible = pos !== null;

  // 定位：先隐藏量尺寸再显示；窗口变化、页面或容器滚动、内容尺寸变化时重算
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const anchor = anchorRef.current?.getBoundingClientRect();
      const rect = anchor ?? { top: 0, left: 0, width: 0, height: 0 };
      const measured = panel.getBoundingClientRect();
      const minWidth = matchWidth ? Math.round(rect.width) : undefined;
      const next = computeOverlayPosition(
        rect,
        { width: minWidth ? Math.max(measured.width, minWidth) : measured.width, height: measured.height },
        { width: document.documentElement.clientWidth, height: window.innerHeight },
        { placement },
      );
      setPos({ ...next, minWidth });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("resize", schedule);
    // 捕获阶段：任意滚动容器滚动时都重算，浮层跟随锚点
    window.addEventListener("scroll", schedule, true);
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(schedule);
      observer.observe(panel);
      if (anchorRef.current) observer.observe(anchorRef.current);
    }
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule, true);
      observer?.disconnect();
    };
  }, [anchorRef, placement, matchWidth]);

  // 显示之后：移入焦点、接通 Esc 与点击外部、卸载时焦点回归
  useEffect(() => {
    if (!visible) return;
    const panel = panelRef.current;
    const anchor = anchorRef.current;
    if (!panel) return;

    if (initialFocus === "first") (focusableIn(panel)[0] ?? panel).focus();
    else if (initialFocus === "panel") panel.focus();

    const onDocKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || !closeOnEscape) return;
      event.preventDefault();
      onCloseRef.current("escape");
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!closeOnOutside) return;
      if (anchor?.contains(event.target as Node) || inSameRoot(event.target, rootId)) return;
      onCloseRef.current("outside");
    };
    document.addEventListener("keydown", onDocKey);
    document.addEventListener("pointerdown", onPointerDown);

    return () => {
      document.removeEventListener("keydown", onDocKey);
      document.removeEventListener("pointerdown", onPointerDown);
      // 焦点回归：面板卸载后焦点落到 body，或仍停在面板内时还给触发器；
      // 用户已把焦点移到别处（如点在外部按钮上）时不抢焦点
      if (!returnFocus) return;
      const active = document.activeElement;
      const movedElsewhere = active instanceof HTMLElement && active !== document.body && !panel.contains(active);
      if (anchor && document.contains(anchor) && !movedElsewhere) anchor.focus();
    };
  }, [visible, initialFocus, closeOnEscape, closeOnOutside, returnFocus, rootId, anchorRef]);

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    onKeyDownUser?.(event);
    if (event.defaultPrevented) return;
    // 在面板内处理 Esc 并阻断：嵌套浮层打开时只关最内层
    if (event.key === "Escape" && closeOnEscape) {
      event.preventDefault();
      event.stopPropagation();
      onClose("escape");
    }
  };

  return (
    <div
      {...rest}
      id={id}
      ref={panelRef}
      data-floating-root={rootId}
      data-placement={pos?.placement}
      tabIndex={tabIndex ?? (initialFocus === "panel" ? -1 : undefined)}
      className={cx("ax-floating", `ax-floating--${layer}`, { "ax-floating--hidden": !visible }, className)}
      style={{ ...style, top: pos?.top, left: pos?.left, minWidth: pos?.minWidth }}
      onKeyDown={onKeyDown}
    >
      {children}
    </div>
  );
}

export interface ModalLayerOptions {
  /** 面板的引用：把返回的 panelRef 挂到面板上，这里传入的引用会同步指向同一个节点 */
  panelRef: RefObject<HTMLElement | null>;
  onClose: (reason: CloseReason) => void;
  /** 打开时聚焦的元素；缺省为面板内第一个可聚焦元素 */
  initialFocus?: HTMLElement | null;
  closeOnEscape?: boolean;
}

/**
 * 模态层（Modal / Drawer 通用）：滚动锁定、焦点锁定、Esc 关闭。
 * 返回 { panelRef, onKeyDown }：panelRef 挂到面板上，onKeyDown 也挂到面板上，使嵌套在内层的弹层优先处理 Esc。
 * 面板常经由 Portal 渲染、比本组件晚一帧才出现，所以锁在面板真正挂载后再启动。
 */
export function useModalLayer(open: boolean, options: ModalLayerOptions) {
  const onCloseRef = useRef(options.onClose);
  onCloseRef.current = options.onClose;
  const [panel, setPanel] = useState<HTMLElement | null>(null);

  // 回调引用：节点挂载 / 卸载时更新内部状态，同时同步调用方传入的引用
  const panelRef = useCallback(
    (node: HTMLElement | null) => {
      options.panelRef.current = node;
      setPanel(node);
    },
    [options.panelRef],
  );

  useEffect(() => {
    if (!open || !panel) return;
    const closeOnEscape = options.closeOnEscape ?? true;
    const releaseScroll = lockScroll();
    const releaseFocus = trapFocus(panel, { initialFocus: options.initialFocus ?? null });
    const onDocKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || !closeOnEscape) return;
      event.preventDefault();
      onCloseRef.current("escape");
    };
    document.addEventListener("keydown", onDocKey);
    return () => {
      document.removeEventListener("keydown", onDocKey);
      releaseFocus();
      releaseScroll();
    };
    // 仅在 open 或面板节点变化时重建；关闭回调通过 ref 读取最新值
  }, [open, panel]);

  const onKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.defaultPrevented) return;
    if (event.key === "Escape" && (options.closeOnEscape ?? true)) {
      event.preventDefault();
      event.stopPropagation();
      options.onClose("escape");
    }
  };

  return { panelRef, onKeyDown };
}
