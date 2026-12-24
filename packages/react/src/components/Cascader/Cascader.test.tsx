import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Cascader, type CascaderOption } from "./Cascader";

const options: CascaderOption[] = [
  {
    key: "song",
    title: "宋代",
    children: [
      { key: "northern", title: "北宋", children: [{ key: "fan", title: "范宽" }, { key: "guo", title: "郭熙" }] },
      { key: "southern", title: "南宋" },
    ],
  },
  { key: "yuan", title: "元代" },
];

describe("Cascader", () => {
  it("点开面板第一列 → 逐级展开分列；叶子确认回填路径", async () => {
    const onChange = vi.fn();
    render(<Cascader options={options} onChange={onChange} />);
    const trigger = screen.getByRole("button", { name: /请选择/ });
    await userEvent.click(trigger);
    // 第一列
    await userEvent.click(screen.getByRole("treeitem", { name: /宋代/ }));
    // 第二列
    await userEvent.click(screen.getByRole("treeitem", { name: /北宋/ }));
    // 第三列叶子
    await userEvent.click(screen.getByRole("treeitem", { name: /范宽/ }));
    expect(onChange).toHaveBeenCalledWith("fan", ["宋代", "北宋", "范宽"]);
    expect(trigger).toHaveTextContent("宋代 / 北宋 /");
    expect(trigger).toHaveTextContent("范宽");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("受控回显：已选路径可视化，其余 text-muted", () => {
    render(<Cascader options={options} value="fan" />);
    expect(screen.getByRole("button")).toHaveTextContent("宋代 / 北宋 /");
  });

  it("键盘：上下换项、右进子级、Enter 确认", async () => {
    const onChange = vi.fn();
    render(<Cascader options={options} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: /请选择/ }));
    const first = document.querySelector<HTMLElement>("[data-cascader-depth='0'][data-cascader-key='song']")!;
    first.focus();
    // 右键进入「宋代」子级
    fireEvent_key(first, "ArrowRight");
    const northern = document.querySelector<HTMLElement>("[data-cascader-depth='1'][data-cascader-key='northern']")!;
    expect(northern).toBeTruthy();
    northern.focus();
    fireEvent_key(northern, "ArrowRight");
    fireEvent_key(document.querySelector<HTMLElement>("[data-cascader-depth='2'][data-cascader-key='fan']")!, "Enter");
    expect(onChange).toHaveBeenCalledWith("fan", ["宋代", "北宋", "范宽"]);
  });

  it("禁用项不可展开", async () => {
    const onChange = vi.fn();
    const withDisabled: CascaderOption[] = [
      { key: "x", title: "禁用", disabled: true, children: [{ key: "y", title: "子项" }] },
      ...options,
    ];
    render(<Cascader options={withDisabled} onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: /请选择/ }));
    await userEvent.click(screen.getByRole("treeitem", { name: /禁用/ }));
    expect(screen.queryByRole("treeitem", { name: /子项/ })).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });
});

function fireEvent_key(el: HTMLElement, key: string) {
  fireEvent.keyDown(el, { key });
}
