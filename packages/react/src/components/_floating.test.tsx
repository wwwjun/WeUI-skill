import { useRef, useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Floating, Portal, useModalLayer, type CloseReason } from "./_floating";

function Harness({ closeOnOutside = true, initialFocus = "none" as "first" | "panel" | "none" }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<CloseReason | null>(null);
  const anchor = useRef<HTMLButtonElement>(null);
  const id = "panel";
  return (
    <>
      <button
        ref={anchor}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen((o) => !o)}
      >
        触发器
      </button>
      <button>外部按钮</button>
      <output data-testid="reason">{reason}</output>
      <Floating
        id={id}
        open={open}
        anchorRef={anchor}
        onClose={(r) => {
          setReason(r);
          setOpen(false);
        }}
        role="listbox"
        layer="dropdown"
        closeOnOutside={closeOnOutside}
        initialFocus={initialFocus}
      >
        <button>选项一</button>
      </Floating>
    </>
  );
}

describe("Floating", () => {
  it("关闭时不渲染；打开后面板挂到 body，不带层级样式时隐藏到定位完成", async () => {
    const user = userEvent.setup();
    const { container } = render(<Harness />);
    expect(document.querySelector("[role=listbox]")).toBeNull();

    await user.click(screen.getByRole("button", { name: "触发器" }));
    const panel = screen.getByRole("listbox");
    // 渲染在组件树之外（body 末尾），避免被父级的 overflow 裁剪
    expect(container).not.toContainElement(panel);
    expect(panel).toHaveClass("ax-floating", "ax-floating--dropdown");
    // jsdom 里量不到尺寸，定位结果为零；此处只确认隐藏标记已移除
    expect(panel).not.toHaveClass("ax-floating--hidden");
    expect(screen.getByRole("button", { name: "触发器" })).toHaveAttribute("aria-expanded", "true");
  });

  it("面板内按 Esc：关闭并把焦点还给触发器", async () => {
    const user = userEvent.setup();
    render(<Harness initialFocus="first" />);
    await user.click(screen.getByRole("button", { name: "触发器" }));
    expect(screen.getByRole("button", { name: "选项一" })).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByTestId("reason")).toHaveTextContent("escape");
    expect(screen.getByRole("button", { name: "触发器" })).toHaveFocus();
  });

  it("焦点留在触发器时按 Esc 也能关闭", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: "触发器" }));
    screen.getByRole("button", { name: "触发器" }).focus();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByTestId("reason")).toHaveTextContent("escape");
  });

  it("点击面板内部不关闭；点击外部关闭", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: "触发器" }));

    await user.click(screen.getByRole("button", { name: "选项一" }));
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "外部按钮" }));
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByTestId("reason")).toHaveTextContent("outside");
  });

  it("点击外部时用户已把焦点移走，不抢回焦点", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole("button", { name: "触发器" }));

    await user.click(screen.getByRole("button", { name: "外部按钮" }));
    expect(screen.getByRole("button", { name: "触发器" })).not.toHaveFocus();
  });

  it("closeOnOutside=false 时点击外部不关闭", async () => {
    const user = userEvent.setup();
    render(<Harness closeOnOutside={false} />);
    await user.click(screen.getByRole("button", { name: "触发器" }));

    await user.click(screen.getByRole("button", { name: "外部按钮" }));
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });

  it("initialFocus=panel 时面板自身获得焦点（tabIndex=-1）", async () => {
    const user = userEvent.setup();
    render(<Harness initialFocus="panel" />);
    await user.click(screen.getByRole("button", { name: "触发器" }));
    expect(screen.getByRole("listbox")).toHaveFocus();
  });

  it("嵌套浮层：点击内层不算外层的外部；Esc 只关最内层", async () => {
    const user = userEvent.setup();
    const outerClose = vi.fn();
    const innerClose = vi.fn();

    function Nested() {
      const anchor = useRef<HTMLButtonElement>(null);
      const [innerOpen, setInnerOpen] = useState(false);
      return (
        <>
          <button ref={anchor} onClick={() => setInnerOpen((o) => !o)}>
            外层触发器
          </button>
          <Floating
            open
            anchorRef={anchor}
            onClose={outerClose}
            role="dialog"
            aria-label="外层"
            initialFocus="first"
          >
            <button onClick={() => setInnerOpen((o) => !o)}>打开内层</button>
            <Floating
              open={innerOpen}
              anchorRef={anchor}
              onClose={innerClose}
              role="dialog"
              aria-label="内层"
              initialFocus="first"
            >
              <button>内层按钮</button>
            </Floating>
          </Floating>
        </>
      );
    }

    render(<Nested />);
    const outer = screen.getByRole("dialog", { name: "外层" });
    await user.click(within(outer).getByRole("button", { name: "打开内层" }));
    const inner = screen.getByRole("dialog", { name: "内层" });
    expect(inner).toBeInTheDocument();

    // 点击内层浮层的按钮：外层不应关闭
    await user.click(within(inner).getByRole("button", { name: "内层按钮" }));
    expect(outerClose).not.toHaveBeenCalled();

    await user.click(within(inner).getByRole("button", { name: "内层按钮" }));
    within(inner).getByRole("button", { name: "内层按钮" }).focus();
    await user.keyboard("{Escape}");
    expect(innerClose).toHaveBeenCalledTimes(1);
    expect(outerClose).not.toHaveBeenCalled();
  });
});

describe("Portal", () => {
  it("内容渲染到 body 末尾", () => {
    const { container } = render(
      <Portal>
        <p data-testid="in-portal">浮层内容</p>
      </Portal>,
    );
    expect(container).not.toContainElement(screen.getByTestId("in-portal"));
    expect(document.body).toContainElement(screen.getByTestId("in-portal"));
  });
});

describe("useModalLayer", () => {
  function Modal({ onClose }: { onClose: (r: CloseReason) => void }) {
    const outer = useRef<HTMLDivElement>(null);
    const { panelRef, onKeyDown } = useModalLayer(true, { panelRef: outer, onClose });
    return (
      <Portal>
        <div ref={panelRef} role="dialog" aria-modal="true" aria-label="对话框" onKeyDown={onKeyDown} tabIndex={-1}>
          <button>取消</button>
          <input aria-label="名称" />
        </div>
      </Portal>
    );
  }

  it("打开即锁定页面滚动、焦点进入面板并锁定在内；Esc 关闭后恢复", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { unmount } = render(<Modal onClose={onClose} />);
    expect(document.body.style.overflow).toBe("hidden");
    expect(screen.getByRole("button", { name: "取消" })).toHaveFocus();

    // Tab 越过最后一个元素时回到第一个
    await user.tab();
    expect(screen.getByRole("textbox", { name: "名称" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "取消" })).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledWith("escape");

    unmount();
    expect(document.body.style.overflow).not.toBe("hidden");
  });
});
