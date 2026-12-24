import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AutoComplete } from "./AutoComplete";

const options = [
  { value: "山水画" },
  { value: "山居图" },
  { value: "花鸟册" },
  { value: "行书卷", disabled: true },
];

describe("AutoComplete", () => {
  it("输入后展示包含匹配的建议列表；空输入不展示", async () => {
    render(<AutoComplete options={options} />);
    const input = screen.getByRole("combobox");
    expect(document.querySelectorAll("[role='option']").length).toBe(0);
    await userEvent.type(input, "山");
    const options2 = document.querySelectorAll("[role='option']");
    expect(options2.length).toBe(2);
    expect(options2[0]).toHaveTextContent("山水画");
  });

  it("匹配段 500 字重（strong）", async () => {
    render(<AutoComplete options={options} defaultValue="山" />);
    await userEvent.click(screen.getByRole("combobox"));
    expect(screen.getAllByRole("option")[0].querySelector("strong")).toHaveTextContent("山");
  });

  it("上下键漫游 + Enter 选中回填；Esc 关闭", async () => {
    const onSelect = vi.fn();
    render(<AutoComplete options={options} onSelect={onSelect} />);
    const input = screen.getByRole("combobox");
    await userEvent.type(input, "山");
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith("山居图");
    expect(input).toHaveValue("山居图");
    // Esc 再开再关
    await userEvent.type(input, "花");
    await userEvent.keyboard("{Escape}");
    expect(document.querySelectorAll("[role='option']").length).toBe(0);
  });

  it("禁用建议不可选中", async () => {
    const onSelect = vi.fn();
    render(<AutoComplete options={options} onSelect={onSelect} />);
    await userEvent.type(screen.getByRole("combobox"), "行书");
    await userEvent.keyboard("{Enter}");
    expect(onSelect).not.toHaveBeenCalled();
  });
});
