import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TimePicker } from "./TimePicker";

const hourList = () => screen.getByRole("listbox", { name: "时" });
const minuteList = () => screen.getByRole("listbox", { name: "分" });

describe("TimePicker", () => {
  it("手输合法时间回车提交并规范化；非法不提交", async () => {
    const onChange = vi.fn();
    render(<TimePicker onChange={onChange} />);
    const input = screen.getByRole("combobox");
    await userEvent.type(input, "9:5{Enter}");
    expect(onChange).toHaveBeenCalledWith("09:05", "");
    expect(input).toHaveValue("09:05");
    await userEvent.type(input, "25{Enter}");
    expect(onChange).not.toHaveBeenCalledWith("09:0525", expect.anything());
  });

  it("面板选时 / 选分立即提交完整 HH:mm；aria-expanded 同步", async () => {
    const onChange = vi.fn();
    render(<TimePicker onChange={onChange} defaultValue="08:30" />);
    const input = screen.getByRole("combobox");
    expect(input).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(input);
    expect(input).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(within(hourList()).getByRole("option", { name: "09" }));
    expect(onChange).toHaveBeenLastCalledWith("09:30", "08:30");
    await userEvent.click(within(minuteList()).getByRole("option", { name: "45" }));
    expect(onChange).toHaveBeenLastCalledWith("09:45", "09:30");
    expect(input).toHaveValue("09:45");
    // 选中项高亮
    expect(within(minuteList()).getByRole("option", { name: "45" })).toHaveAttribute("aria-selected", "true");
    await userEvent.click(document.body);
    expect(input).toHaveAttribute("aria-expanded", "false");
  });

  it("Esc 关闭面板；面板内上下键在列内漫游", async () => {
    render(<TimePicker defaultValue="10:20" />);
    const input = screen.getByRole("combobox");
    await userEvent.click(input);
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(input);
    const selected = within(hourList()).getByRole("option", { name: "10" });
    expect(selected).toHaveAttribute("tabindex", "0");
    fireEvent.keyDown(hourList(), { key: "ArrowDown" });
    expect(within(hourList()).getByRole("option", { name: "11" })).toHaveFocus();
    fireEvent.keyDown(hourList(), { key: "ArrowUp" });
    expect(within(hourList()).getByRole("option", { name: "10" })).toHaveFocus();
  });

  it("minuteStep 生成间隔分钟选项", async () => {
    render(<TimePicker minuteStep={15} />);
    await userEvent.click(screen.getByRole("combobox"));
    const minuteCells = within(minuteList()).queryAllByRole("option");
    expect(minuteCells.map((cell) => cell.textContent)).toEqual(["00", "15", "30", "45"]);
    // 时列仍为 24 项
    expect(within(hourList()).queryAllByRole("option")).toHaveLength(24);
  });

  it("disabled 状态不可输入", () => {
    render(<TimePicker disabled />);
    expect(screen.getByRole("combobox")).toBeDisabled();
  });
});
