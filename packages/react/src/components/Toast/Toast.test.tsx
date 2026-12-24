import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Toast } from "./Toast";

describe("Toast", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("open 渲染 role=status；自动 4s 消失", async () => {
    vi.useFakeTimers();
    const { rerender } = render(<Toast open content="已存入草稿匣" />);
    expect(screen.getByRole("status")).toHaveTextContent("已存入草稿匣");
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    rerender(<Toast open={false} content="已存入草稿匣" />);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("非受控：defaultOpen 后自动关闭并回触 onOpenChange", async () => {
    vi.useFakeTimers();
    const onOpenChange = vi.fn();
    render(<Toast defaultOpen content="复制成功" onOpenChange={onOpenChange} />);
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(onOpenChange).toHaveBeenLastCalledWith(false, true);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("duration 可覆盖", async () => {
    vi.useFakeTimers();
    const onOpenChange = vi.fn();
    render(<Toast defaultOpen duration={1000} content="快捷" onOpenChange={onOpenChange} />);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onOpenChange).toHaveBeenLastCalledWith(false, true);
  });
});
