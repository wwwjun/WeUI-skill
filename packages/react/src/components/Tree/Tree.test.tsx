import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Tree, type TreeNode } from "./Tree";

const data: TreeNode[] = [
  {
    key: "song",
    title: "宋代",
    children: [
      { key: "fan", title: "范宽" },
      { key: "guo", title: "郭熙" },
      { key: "four", title: "四家", children: [{ key: "li", title: "李唐" }, { key: "ma", title: "马远" }] },
    ],
  },
  { key: "yuan", title: "元代" },
];

describe("Tree", () => {
  it("渲染扁平树：aria-level 与缩进层级对应；默认收起", () => {
    render(<Tree data={data} />);
    const items = screen.getAllByRole("treeitem");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveAttribute("aria-level", "1");
    expect(items[0]).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("范宽")).toBeNull();
  });

  it("点箭头展开子级，aria-expanded 转 true", async () => {
    render(<Tree data={data} />);
    await userEvent.click(screen.getByRole("button", { name: "展开 宋代" }));
    expect(screen.getByText("范宽")).toBeInTheDocument();
    const song = screen.getAllByRole("treeitem")[0]!;
    expect(song).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("treeitem").find((el) => el.textContent === "四家")).toHaveAttribute("aria-level", "2");
  });

  it("单选：点击转 selected 并回调；aria-selected", async () => {
    const onSelect = vi.fn();
    render(<Tree data={data} defaultExpandedKeys={["song"]} onSelect={onSelect} />);
    await userEvent.click(screen.getByText("范宽"));
    expect(onSelect).toHaveBeenCalledWith("fan");
    expect(screen.getByText("范宽").closest(".ax-tree__row")).toHaveClass("ax-tree__row--selected");
    expect(screen.getAllByRole("treeitem").find((el) => el.textContent?.includes("范宽"))).toHaveAttribute("aria-selected", "true");
  });

  it("勾选：父子联动，父级半选 mixed", async () => {
    const onCheck = vi.fn();
    render(<Tree data={data} checkable defaultExpandedKeys={["song"]} onCheck={onCheck} />);
    // 勾选叶子「范宽」→ 父「宋代」应为半选
    await userEvent.click(screen.getByRole("checkbox", { name: "勾选 范宽" }));
    expect(onCheck).toHaveBeenLastCalledWith(["fan"]);
    expect(screen.getByRole("checkbox", { name: "勾选 宋代" })).toHaveAttribute("aria-checked", "mixed");
    // 勾选「郭熙」后「宋代」仍半选；勾「四家」联动两个孙级
    await userEvent.click(screen.getByRole("checkbox", { name: "勾选 四家" }));
    const last = onCheck.mock.lastCall![0] as string[];
    expect(last).toEqual(expect.arrayContaining(["fan", "li", "ma"]));
    expect(last).not.toContain("guo");
  });

  it("键盘：上下漫游、左右收展、Enter 选中", async () => {
    const onSelect = vi.fn();
    render(<Tree data={data} defaultExpandedKeys={["song"]} onSelect={onSelect} />);
    const rows = document.querySelectorAll<HTMLElement>("[data-tree-key]");
    rows[0]!.focus();
    fireEvent.keyDown(rows[0]!, { key: "ArrowDown" });
    expect(document.activeElement).toBe(rows[1]);
    fireEvent.keyDown(rows[1]!, { key: "ArrowLeft" });
    // 「范宽」无子级：左键上移
    expect(document.activeElement).toBe(rows[0]);
    fireEvent.keyDown(rows[0]!, { key: "ArrowLeft" });
    // 「宋代」有子级且展开：左键收起
    expect(screen.queryByText("范宽")).toBeNull();
    fireEvent.keyDown(document.querySelector("[data-tree-key='song']")!, { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith("song");
  });

  it("禁用节点不可选中", async () => {
    const onSelect = vi.fn();
    const withDisabled: TreeNode[] = [{ key: "x", title: "禁用卷", disabled: true }, ...data];
    render(<Tree data={withDisabled} onSelect={onSelect} />);
    await userEvent.click(screen.getByText("禁用卷"));
    expect(onSelect).not.toHaveBeenCalled();
  });
});
