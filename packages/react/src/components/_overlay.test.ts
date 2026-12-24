import { afterEach, describe, expect, it, vi } from "vitest";
import { computeOverlayPosition, lockScroll, trapFocus } from "./_overlay";

const viewport = { width: 1000, height: 800 };

describe("computeOverlayPosition", () => {
  const anchor = { top: 100, left: 200, width: 120, height: 40 };
  const overlay = { width: 160, height: 100 };

  it("首选位置放得下时贴着锚点下方左对齐，间距 4", () => {
    const pos = computeOverlayPosition(anchor, overlay, viewport, { placement: "bottom-start" });
    expect(pos).toEqual({ top: 100 + 40 + 4, left: 200, placement: "bottom-start" });
  });

  it("端部空间不足时翻转到对侧", () => {
    const nearBottom = { ...anchor, top: 760 };
    const pos = computeOverlayPosition(nearBottom, overlay, viewport, { placement: "bottom-start" });
    expect(pos.placement).toBe("top");
    expect(pos.top).toBe(760 - 4 - overlay.height);
  });

  it("翻转后仍放不下时贴边收齐到视口内边距 8", () => {
    const tall = { width: 160, height: 760 };
    const pos = computeOverlayPosition({ ...anchor, top: 100 }, tall, viewport, { placement: "bottom-start" });
    // 高度 760 + 上下内边距 16 = 776 < 800：保留首选方向，纵向收进内边距
    expect(pos.placement).toBe("bottom-start");
    expect(pos.top).toBe(800 - 8 - tall.height);
  });

  it("横向溢出时收齐到视口内边距", () => {
    const wide = { width: 400, height: 100 };
    const pos = computeOverlayPosition({ ...anchor, left: 800 }, wide, viewport, { placement: "bottom-start" });
    expect(pos.left).toBe(1000 - 8 - wide.width);
  });

  it("左侧空间不足时翻转到右侧", () => {
    const pos = computeOverlayPosition({ ...anchor, left: 20 }, { width: 160, height: 100 }, viewport, {
      placement: "left",
    });
    expect(pos.placement).toBe("right");
    expect(pos.left).toBe(20 + anchor.width + 4);
  });
});

describe("trapFocus", () => {
  afterEach(() => vi.restoreAllMocks());

  function setup() {
    const trigger = document.createElement("button");
    trigger.textContent = "触发器";
    const panel = document.createElement("div");
    panel.tabIndex = -1;
    panel.innerHTML = '<button>甲</button><button>乙</button>';
    const outside = document.createElement("button");
    outside.textContent = "外部";
    document.body.append(trigger, panel, outside);
    return { trigger, panel, first: panel.children[0] as HTMLElement, last: panel.children[1] as HTMLElement, outside };
  }

  it("打开时焦点进入面板，Tab 在面板内循环", () => {
    const { trigger, panel, first, last } = setup();
    trigger.focus();
    const release = trapFocus(panel);
    expect(document.activeElement).toBe(first);

    last.focus();
    last.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(first);

    first.focus();
    first.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(last);

    release();
    expect(document.activeElement).toBe(trigger);
  });

  it("焦点跑到面板外时被拉回", () => {
    const { panel, outside, first } = setup();
    const release = trapFocus(panel);
    outside.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    expect(document.activeElement).toBe(first);
    release();
  });

  it("解除后不再锁定", () => {
    const { panel, outside } = setup();
    const release = trapFocus(panel);
    release();
    outside.focus();
    expect(document.activeElement).toBe(outside);
  });
});

describe("lockScroll", () => {
  it("锁定时隐藏滚动条，解除后恢复原样式", () => {
    const target = document.createElement("div");
    target.style.overflow = "auto";
    document.body.append(target);
    const release = lockScroll(target);
    expect(target.style.overflow).toBe("hidden");
    release();
    expect(target.style.overflow).toBe("auto");
    target.remove();
  });
});
