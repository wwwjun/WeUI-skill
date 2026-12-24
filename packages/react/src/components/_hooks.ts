/**
 * 通用钩子：受控 / 非受控状态、方向键漫游。与具体组件无关，任何组件不得各自再实现一份。
 */
import { useCallback, useRef, useState, type KeyboardEvent } from "react";

/**
 * 受控 / 非受控统一的值：传了 value 即受控，否则用内部状态。
 * set(next) 在值真正变化时调用 onChange(next, prev)；受控时内部不存值。
 */
export function useControllableState<T>(
  value: T | undefined,
  defaultValue: T | (() => T),
  onChange?: (next: T, prev: T) => void,
): [T, (next: T | ((prev: T) => T)) => void] {
  const [inner, setInner] = useState<T>(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? (value as T) : inner;
  const currentRef = useRef(current);
  const onChangeRef = useRef(onChange);

  currentRef.current = current;
  onChangeRef.current = onChange;

  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = currentRef.current;
      const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
      if (Object.is(resolved, prev)) return;
      // 先更新引用：同一帧内连续调用时后续调用读到的是最新值
      currentRef.current = resolved;
      if (!controlled) setInner(resolved);
      onChangeRef.current?.(resolved, prev);
    },
    [controlled],
  );

  return [current, set];
}

export interface RovingFocusOptions {
  /** 容器内可漫游的项 */
  itemSelector: string;
  orientation?: "horizontal" | "vertical" | "both";
  /** both 方向时每行的项数，用于上下键 */
  columns?: number;
  /** 到头后是否循环，默认 true */
  loop?: boolean;
  /** 按首字母跳转到以该字符开头的项 */
  typeahead?: boolean;
  /** 焦点移到第 index 项时调用（用于同步选中状态） */
  onMove?: (index: number, item: HTMLElement) => void;
}

const DISABLED = "[disabled],[aria-disabled='true']";

/**
 * 方向键漫游（roving tabindex）：容器挂 onKeyDown，只有当前项 tabIndex=0，其余 -1。
 * ← → ↑ ↓ Home End 由本钩子处理；调用方只需在 onMove 里更新「当前项」。
 */
export function useRovingFocus(options: RovingFocusOptions) {
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const typedRef = useRef({ buffer: "", at: 0 });

  const itemsOf = (container: HTMLElement) =>
    Array.from(container.querySelectorAll<HTMLElement>(options.itemSelector)).filter(
      (el) => !el.matches(DISABLED),
    );

  const focusItem = useCallback((container: HTMLElement, index: number) => {
    const items = itemsOf(container);
    const item = items[index];
    if (!item) return;
    item.focus();
    optionsRef.current.onMove?.(index, item);
  }, []);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      const opts = optionsRef.current;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const container = event.currentTarget;
      const items = itemsOf(container);
      if (!items.length) return;
      const current = items.indexOf(document.activeElement as HTMLElement);
      const from = current === -1 ? 0 : current;
      const last = items.length - 1;
      const loop = opts.loop ?? true;
      const orientation = opts.orientation ?? "both";
      let next: number | null = null;

      const forward = ["ArrowRight", "ArrowDown"].includes(event.key)
        ? orientation === "vertical"
          ? event.key === "ArrowDown"
          : orientation === "horizontal"
            ? event.key === "ArrowRight"
            : true
        : false;
      const backward = ["ArrowLeft", "ArrowUp"].includes(event.key)
        ? orientation === "vertical"
          ? event.key === "ArrowUp"
          : orientation === "horizontal"
            ? event.key === "ArrowLeft"
            : true
        : false;

      if (forward || backward) {
        const step = orientation === "both" && (event.key === "ArrowDown" || event.key === "ArrowUp") ? opts.columns ?? 1 : 1;
        const delta = forward ? step : -step;
        next = from + delta;
        if (next < 0) next = loop ? last + 1 + next : 0;
        else if (next > last) next = loop ? next - last - 1 : last;
      } else if (event.key === "Home") {
        next = 0;
      } else if (event.key === "End") {
        next = last;
      } else if (opts.typeahead && event.key.length === 1 && event.key !== " ") {
        // 首字母跳转：从当前项之后开始找，含循环
        const now = Date.now();
        const state = typedRef.current;
        state.buffer = now - state.at < 800 ? state.buffer + event.key : event.key;
        state.at = now;
        const prefix = state.buffer.toLowerCase();
        for (let offset = 1; offset <= items.length; offset++) {
          const candidate = (from + offset) % items.length;
          if ((items[candidate].textContent ?? "").trim().toLowerCase().startsWith(prefix)) {
            next = candidate;
            break;
          }
        }
        if (next !== null) {
          event.preventDefault();
          focusItem(container, next);
        }
        return;
      }

      if (next === null) return;
      event.preventDefault();
      focusItem(container, next);
    },
    [focusItem],
  );

  return { onKeyDown, focusItem };
}
