import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Drawer } from "./Drawer";

describe("Drawer", () => {
  it("open 渲染 dialog；默认右侧", () => {
    render(<Drawer open title="装裱记录" onClose={vi.fn()}>内容</Drawer>);
    const dialog = screen.getByRole("dialog", { name: "装裱记录" });
    expect(dialog).toHaveAttribute("data-placement", "right");
    expect(document.querySelector(".ax-drawer__scrim")).not.toBeNull();
  });

  it("关闭按钮、Esc、遮罩点击三条路径", async () => {
    const onClose = vi.fn();
    const { rerender } = render(<Drawer open title="装裱记录" onClose={onClose}>内容</Drawer>);
    // 1. 关闭按钮
    await userEvent.click(screen.getByRole("button", { name: "关闭" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    rerender(<Drawer open={false} title="装裱记录" onClose={onClose}>内容</Drawer>);
    // 2. Esc
    rerender(<Drawer open title="装裱记录" onClose={onClose}>内容</Drawer>);
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(2);
    rerender(<Drawer open={false} title="装裱记录" onClose={onClose}>内容</Drawer>);
    // 3. 遮罩
    rerender(<Drawer open title="装裱记录" onClose={onClose}>内容</Drawer>);
    await userEvent.click(document.querySelector(".ax-drawer__scrim")!);
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it("左滑方向与 footer", () => {
    render(
      <Drawer open placement="left" onClose={vi.fn()} footer={<button type="button">保存</button>}>
        内容
      </Drawer>,
    );
    expect(screen.getByRole("dialog")).toHaveAttribute("data-placement", "left");
    expect(screen.getByRole("button", { name: "保存" })).toBeInTheDocument();
  });

  it("焦点锁定：打开后焦点在面板内；Esc 后焦点回原位", async () => {
    const onClose = vi.fn();
    function Demo() {
      const [open, setOpen] = useState(false);
      return (
        <div>
          <button type="button" onClick={() => setOpen(true)}>打开</button>
          <Drawer open={open} onClose={() => { onClose(); setOpen(false); }}>内容</Drawer>
        </div>
      );
    }
    render(<Demo />);
    await userEvent.click(screen.getByRole("button", { name: "打开" }));
    const dialog = screen.getByRole("dialog");
    expect(dialog.contains(document.activeElement)).toBe(true);
    await userEvent.keyboard("{Escape}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "打开" }));
  });
});
