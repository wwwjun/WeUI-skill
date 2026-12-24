import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../Button/Button";
import { Popover } from "./Popover";

describe("Popover", () => {
  it("点击触发器开合；aria-expanded 同步", async () => {
    render(
      <Popover trigger={<Button>更多</Button>} title="装裱说明" content="以宋锦包边。" />,
    );
    const trigger = screen.getByRole("button", { name: "更多" });
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("装裱说明")).toBeInTheDocument();
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("装裱说明")).toBeNull();
  });

  it("Esc 与点击外部关闭并回触 onOpenChange", async () => {
    const onOpenChange = vi.fn();
    render(
      <div>
        <Popover trigger={<Button>更多</Button>} content="内容" defaultOpen onOpenChange={onOpenChange} />
        <button type="button">外部</button>
      </div>,
    );
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenLastCalledWith(false, true);
    await userEvent.click(screen.getByRole("button", { name: "更多" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(true, false);
    await userEvent.click(screen.getByRole("button", { name: "外部" }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false, true);
  });

  it("受控模式：open=false 不渲染面板，点击触发器不改状态", async () => {
    render(
      <Popover trigger={<Button>更多</Button>} content="内容" open={false} onOpenChange={vi.fn()} />,
    );
    await userEvent.click(screen.getByRole("button", { name: "更多" }));
    expect(screen.queryByText("内容")).toBeNull();
  });
});
