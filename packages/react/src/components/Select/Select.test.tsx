import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Select } from "./Select";

const options = [
  { value: "shan", label: "山水" },
  { value: "hua", label: "花鸟" },
  { value: "renwu", label: "人物", disabled: true },
];

describe("Select", () => {
  it("点击打开自绘面板；占位与箭头 aria-expanded", async () => {
    render(<Select options={options} placeholder="选一种题材" />);
    const trigger = screen.getByRole("button", { name: "选一种题材" });
    expect(trigger.querySelector(".ax-select__arrow")).not.toBeNull();
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(3);
  });

  it("单选：选中回显、onChange、面板关闭", async () => {
    const onChange = vi.fn();
    render(<Select options={options} defaultValue={["shan"]} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: /山水/ }));
    await userEvent.click(screen.getByRole("option", { name: "花鸟" }));
    expect(onChange).toHaveBeenCalledWith(["hua"], ["shan"]);
    expect(screen.queryByRole("listbox")).toBeNull();
    // 触发器回显新值
    expect(screen.getByRole("button", { name: /花鸟/ })).toBeInTheDocument();
  });

  it("选中项 action 文字 + 左侧 1px 竖线；disabled 不响应", async () => {
    render(<Select options={options} defaultValue={["shan"]} />);
    await userEvent.click(screen.getByRole("button", { name: /山水/ }));
    const selected = screen.getByRole("option", { name: "山水" });
    expect(selected).toHaveClass("ax-select__option--selected");
    expect(selected).toHaveAttribute("aria-selected", "true");
    const disabled = screen.getByRole("option", { name: "人物" });
    expect(disabled).toBeDisabled();
    await userEvent.click(disabled);
    expect(screen.queryByRole("listbox")).not.toBeNull();
  });

  it("多选：面板保持开、弱化标签回显可移除", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <Select options={options} multiple defaultValue={["shan"]} onChange={onChange} />,
    );
    const trigger = container.querySelector(".ax-select__trigger")!;
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole("option", { name: "花鸟" }));
    expect(onChange).toHaveBeenLastCalledWith(["shan", "hua"], ["shan"]);
    // 面板保持打开
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    // 回显标签带移除按钮
    const remove = screen.getByRole("button", { name: "移除 山水" });
    await userEvent.click(remove);
    expect(onChange).toHaveBeenLastCalledWith(["hua"], ["shan", "hua"]);
  });

  it("多选 >3 折叠 +N，末行有「添加」入口", async () => {
    const many = options.concat(
      { value: "jie", label: "界画" },
      { value: "mo", label: "没骨" },
    );
    render(<Select options={many} multiple defaultValue={["shan", "hua", "renwu", "jie", "mo"]} />);
    // renwu 已禁用但值仍回显
    expect(screen.getByText("+2")).toBeInTheDocument();
    expect(screen.getByText("添加")).toBeInTheDocument();
    expect(screen.queryByText("界画")).toBeNull();
  });

  it("Esc 关闭面板", async () => {
    render(<Select options={options} />);
    await userEvent.click(screen.getByRole("button", { name: /请选择/ }));
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
  });
});
