import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DatePicker } from "./DatePicker";

describe("DatePicker", () => {
  it("手输合法日期回车提交；非法不提交", async () => {
    const onChange = vi.fn();
    render(<DatePicker onChange={onChange} />);
    const input = screen.getByRole("combobox");
    await userEvent.type(input, "2026-02-14{Enter}");
    expect(onChange).toHaveBeenCalledWith("2026-02-14");
    await userEvent.type(input, "13{Enter}");
    expect(onChange).not.toHaveBeenCalledWith("2026-02-1413");
  });

  it("面板选日回填输入并关闭；aria-expanded 同步", async () => {
    const onChange = vi.fn();
    render(<DatePicker defaultValue="2026-04-01" onChange={onChange} />);
    const input = screen.getByRole("combobox");
    expect(input).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(input);
    expect(input).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(screen.getByRole("gridcell", { name: "18" }));
    expect(onChange).toHaveBeenCalledWith("2026-04-18");
    expect(input).toHaveValue("2026-04-18");
    expect(input).toHaveAttribute("aria-expanded", "false");
  });

  it("Esc 关闭面板；disabledDate 日在面板中不可选", async () => {
    const onChange = vi.fn();
    render(<DatePicker defaultValue="2026-06-01" onChange={onChange} disabledDate={(d) => d.getDate() === 10} />);
    const input = screen.getByRole("combobox");
    await userEvent.click(input);
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(input);
    // 同名列取本月那一天（前后月补位会有同号日期）
    await userEvent.click(document.querySelector<HTMLElement>("[data-date='2026-06-10']")!);
    expect(onChange).not.toHaveBeenCalled();
    // 禁用日点击不选中也不关闭
    expect(input).toHaveAttribute("aria-expanded", "true");
  });
});
