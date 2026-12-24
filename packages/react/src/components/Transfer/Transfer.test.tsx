import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Transfer, type TransferItem } from "./Transfer";

const data: TransferItem[] = [
  { key: "shan", title: "山水" },
  { key: "hua", title: "花鸟" },
  { key: "ren", title: "人物" },
  { key: "mo", title: "墨竹" },
  { key: "lock", title: "已锁定", disabled: true },
];

async function pickRight(name: string) {
  await userEvent.click(screen.getAllByRole("option", { name }).find((el) => el.getAttribute("aria-disabled") !== "true")!);
}

describe("Transfer", () => {
  it("双栏渲染：左栏未选项、右栏空态；表头带计数", () => {
    render(<Transfer data={data} />);
    expect(screen.getByText("未选")).toBeInTheDocument();
    expect(screen.getByText("已选")).toBeInTheDocument();
    expect(screen.getByText("已选 4")).toBeInTheDocument();
    expect(screen.getByText("暂无数据")).toBeInTheDocument();
    // 移动按钮无可移项时禁用
    expect(screen.getByRole("button", { name: "移到已选" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "移回未选" })).toBeDisabled();
  });

  it("勾选 → 右移 → onChange 带方向与移项", async () => {
    const onChange = vi.fn();
    render(<Transfer data={data} onChange={onChange} />);
    await pickRight("山水");
    await pickRight("花鸟");
    const move = screen.getByRole("button", { name: "移到已选" });
    expect(move).toBeEnabled();
    await userEvent.click(move);
    expect(onChange).toHaveBeenCalledTimes(1);
    const [keys, direction, moved] = onChange.mock.lastCall!;
    expect(direction).toBe("right");
    expect(moved).toEqual(expect.arrayContaining(["shan", "hua"]));
    expect(keys).toEqual(expect.arrayContaining(["shan", "hua"]));
    // 右栏出现；计数更新（两栏可能同数，取全部断言存在）
    expect(screen.getAllByText("已选 2").length).toBe(2);
    // 勾选状态清空
    expect(move).toBeDisabled();
  });

  it("左移：从已选栏移回", async () => {
    const onChange = vi.fn();
    render(<Transfer data={data} defaultTargetKeys={["shan", "ren"]} onChange={onChange} />);
    await userEvent.click(screen.getAllByRole("option", { name: "山水" })[0]!);
    await userEvent.click(screen.getByRole("button", { name: "移回未选" }));
    const [keys, direction, moved] = onChange.mock.lastCall!;
    expect(direction).toBe("left");
    expect(moved).toEqual(["shan"]);
    expect(keys).toEqual(["ren"]);
    expect(screen.getAllByText("已选 1").length).toBeGreaterThanOrEqual(1);
  });

  it("禁用项不可勾选、不可移", async () => {
    const onChange = vi.fn();
    render(<Transfer data={data} onChange={onChange} />);
    await userEvent.click(screen.getAllByRole("option", { name: "已锁定" })[0]!);
    expect(screen.getAllByRole("option", { name: "已锁定" })[0]!).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("button", { name: "移到已选" })).toBeDisabled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("受控 targetKeys：外部变化驱动两栏", () => {
    const { rerender } = render(<Transfer data={data} targetKeys={["mo"]} />);
    expect(screen.getAllByText("已选 1").length).toBeGreaterThanOrEqual(1);
    rerender(<Transfer data={data} targetKeys={["mo", "hua"]} />);
    expect(screen.getAllByText("已选 2").length).toBe(2);
  });
});
