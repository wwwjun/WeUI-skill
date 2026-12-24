import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TreeSelect } from "./TreeSelect";
import type { TreeNode } from "../Tree/Tree";

const data: TreeNode[] = [
  {
    key: "song",
    title: "宋代",
    children: [
      { key: "fan", title: "范宽" },
      { key: "guo", title: "郭熙" },
    ],
  },
  { key: "yuan", title: "元代" },
];

describe("TreeSelect", () => {
  it("触发器 placeholder → 选中后显示祖先路径弱化 + 当前项", async () => {
    const onChange = vi.fn();
    render(<TreeSelect data={data} onChange={onChange} />);
    const trigger = screen.getByRole("button", { expanded: false });
    expect(trigger).toHaveTextContent("请选择");
    await userEvent.click(trigger);
    // 展开父级后再选叶子
    await userEvent.click(screen.getByRole("button", { name: "展开 宋代" }));
    await userEvent.click(screen.getByText("范宽"));
    expect(onChange).toHaveBeenCalledWith("fan");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveTextContent("宋代 /");
    expect(trigger).toHaveTextContent("范宽");
  });

  it("受控 value：回显路径", () => {
    render(<TreeSelect data={data} value="guo" />);
    const trigger = screen.getByRole("button");
    expect(trigger).toHaveTextContent("宋代 /");
    expect(trigger).toHaveTextContent("郭熙");
  });

  it("Esc 关闭面板（浮层通用路径）", async () => {
    render(<TreeSelect data={data} />);
    const trigger = screen.getByRole("button");
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const tree = document.querySelector("[role='tree']")!;
    fireEvent.keyDown(tree, { key: "Escape" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
