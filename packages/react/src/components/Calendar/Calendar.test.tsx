import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Calendar } from "./Calendar";

describe("Calendar", () => {
  it("渲染 7 列周头与 6 行日格；标题含年月", () => {
    render(<Calendar defaultValue="2026-01-15" />);
    expect(screen.getByText("2026 年 1 月")).toBeInTheDocument();
    expect(document.querySelectorAll("[role='columnheader']").length).toBe(7);
    expect(document.querySelectorAll("[role='gridcell']").length).toBe(42);
  });

  it("今天描边（aria-current）、选中 action 填充（aria-selected）", () => {
    const today = new Date();
    render(<Calendar />);
    const todayCell = screen.getByRole("gridcell", { current: "date" });
    expect(todayCell).toHaveClass("ax-calendar__day--today");
    expect(todayCell).toHaveTextContent(String(today.getDate()));
    expect(screen.queryByRole("gridcell", { selected: true })).toBeNull();

    render(<Calendar defaultValue="2026-03-08" />);
    expect(screen.getByRole("gridcell", { selected: true })).toHaveTextContent("8");
  });

  it("事件点日期带 event 类；disabled 日可读不可选", async () => {
    const onChange = vi.fn();
    render(<Calendar defaultValue="2026-05-10" events={["2026-05-16"]} disabledDate={(d) => d.getDate() === 20} />);
    expect(screen.getByRole("gridcell", { name: "16" })).toHaveClass("ax-calendar__day--event");
    const disabledCell = screen.getByRole("gridcell", { name: "20" });
    expect(disabledCell).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(disabledCell);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("方向键移动并选中；翻月跟随", async () => {
    const onChange = vi.fn();
    render(<Calendar defaultValue="2026-02-01" onChange={onChange} />);
    const grid = document.querySelector("[role='grid']")!;
    fireEvent.keyDown(grid.querySelector("[tabindex='0']")!, { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith("2026-02-02");
    fireEvent.keyDown(document.querySelector("[tabindex='0']")!, { key: "ArrowLeft" });
    expect(onChange).toHaveBeenLastCalledWith("2026-02-01");
    // PageDown 翻月
    fireEvent.keyDown(document.querySelector("[tabindex='0']")!, { key: "PageDown" });
    expect(screen.getByText("2026 年 3 月")).toBeInTheDocument();
  });

  it("上下月导航按钮切换视图", async () => {
    render(<Calendar defaultValue="2026-07-01" />);
    await userEvent.click(screen.getByRole("button", { name: "下一个月" }));
    expect(screen.getByText("2026 年 8 月")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "上一个月" }));
    expect(screen.getByText("2026 年 7 月")).toBeInTheDocument();
  });
});
