import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../Button/Button";
import { Dropdown } from "./Dropdown";

const items = [
  { key: "edit", label: "编辑" },
  { key: "copy", label: "复制" },
  { key: "delete", label: "删除", danger: true },
];

describe("Dropdown", () => {
  it("点击触发器打开面板；aria-expanded 同步", async () => {
    render(<Dropdown items={items} trigger={<Button>操作</Button>} />);
    const trigger = screen.getByRole("button", { name: "操作" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("menu")).toBeNull();
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("选中项回调并自动关闭", async () => {
    const onSelect = vi.fn();
    render(
      <Dropdown items={items} onSelect={onSelect} trigger={<Button>操作</Button>} defaultOpen />,
    );
    await userEvent.click(screen.getByRole("menuitem", { name: "编辑" }));
    expect(onSelect).toHaveBeenCalledWith("edit");
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("危险项标记 danger 类；disabled 不触发", async () => {
    const onSelect = vi.fn();
    render(
      <Dropdown
        items={[...items, { key: "off", label: "停用", disabled: true }]}
        onSelect={onSelect}
        trigger={<Button>操作</Button>}
        defaultOpen
      />,
    );
    expect(screen.getByRole("menuitem", { name: "删除" })).toHaveClass("ax-dropdown__item--danger");
    const disabled = screen.getByRole("menuitem", { name: "停用" });
    expect(disabled).toBeDisabled();
    await userEvent.click(disabled);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("上下键在菜单项间漫游", async () => {
    render(<Dropdown items={items} trigger={<Button>操作</Button>} defaultOpen />);
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "编辑" }));
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "复制" }));
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    // 循环回末项（跳过不了危险项，危险项可聚焦）
    expect(document.activeElement).toBe(screen.getByRole("menuitem", { name: "删除" }));
  });

  it("Esc 关闭且焦点回触发器", async () => {
    render(<Dropdown items={items} trigger={<Button>操作</Button>} defaultOpen />);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "操作" }));
  });

  it("点击外部关闭", async () => {
    render(
      <div>
        <Dropdown items={items} trigger={<Button>操作</Button>} defaultOpen />
        <button type="button">外部</button>
      </div>,
    );
    await userEvent.click(screen.getByRole("button", { name: "外部" }));
    expect(screen.queryByRole("menu")).toBeNull();
  });
});
