import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../Button/Button";
import { Menu } from "./Menu";

const entries = [
  {
    type: "group" as const,
    key: "g1",
    title: "画卷",
    items: [
      { key: "shan", label: "山水", icon: null },
      { key: "hua", label: "花鸟" },
      {
        key: "album",
        label: "册页",
        children: [
          { key: "album-a", label: "十二开" },
          { key: "album-b", label: "十六开" },
        ],
      },
    ],
  },
  { key: "settings", label: "装裱设置" },
];

describe("Menu", () => {
  it("打开面板：分组标题、图标项、220 宽类名", async () => {
    render(<Menu entries={entries} trigger={<Button>导航</Button>} />);
    await userEvent.click(screen.getByRole("button", { name: "导航" }));
    expect(screen.getByText("画卷")).toHaveClass("ax-menu__group-title");
    expect(screen.getByRole("menu")).toHaveClass("ax-menu__panel");
    expect(screen.getByRole("menuitem", { name: "装裱设置" })).toBeInTheDocument();
  });

  it("选中三层信号：selected 类 + onSelectedChange", async () => {
    const onSelectedChange = vi.fn();
    render(
      <Menu entries={entries} defaultSelectedKey="shan" onSelectedChange={onSelectedChange} trigger={<Button>导航</Button>} />,
    );
    await userEvent.click(screen.getByRole("button", { name: "导航" }));
    const item = screen.getByRole("menuitem", { name: "山水" });
    expect(item).toHaveClass("ax-menu__item--selected");
    await userEvent.click(screen.getByRole("menuitem", { name: "花鸟" }));
    expect(onSelectedChange).toHaveBeenLastCalledWith("hua");
    // 选中后关闭
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("子级：行尾右箭头，点击打开子面板，子项可选中", async () => {
    const onSelect = vi.fn();
    render(<Menu entries={entries} trigger={<Button>导航</Button>} onSelect={onSelect} />);
    await userEvent.click(screen.getByRole("button", { name: "导航" }));
    const parent = screen.getByRole("menuitem", { name: /册页/ });
    expect(parent.querySelector(".ax-menu__arrow")).not.toBeNull();
    await userEvent.click(parent);
    expect(screen.getByRole("menuitem", { name: "十二开" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("menuitem", { name: "十二开" }));
    expect(onSelect).toHaveBeenCalledWith("album-a");
  });

  it("紧凑模式：面板带 compact 类", async () => {
    render(<Menu entries={entries} compact trigger={<Button>导航</Button>} defaultOpen />);
    expect(screen.getByRole("menu")).toHaveClass("ax-menu__panel--compact");
  });

  it("Esc 关闭", async () => {
    render(<Menu entries={entries} trigger={<Button>导航</Button>} defaultOpen />);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
  });
});
