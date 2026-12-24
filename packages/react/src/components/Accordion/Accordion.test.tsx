import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Accordion } from "./Accordion";

const items = [
  { key: "a", title: "青绿山水", content: "以石青石绿为主色的山水传统。" },
  { key: "b", title: "水墨", content: "墨分五色，淡墨轻岚。" },
  { key: "c", title: "界画", content: "以界尺引线的建筑画。", disabled: true },
];

/** 收起的面板带 hidden 属性，role 查询会排除，这里按序取 DOM 节点 */
function panelAt(index: number): HTMLElement {
  const panels = document.querySelectorAll<HTMLElement>("[role='region']");
  expect(panels.length).toBe(items.length);
  return panels[index];
}

describe("Accordion", () => {
  it("默认全部收起；触发器带 aria-expanded 与 aria-controls 关联面板", () => {
    render(<Accordion items={items} />);
    const triggers = screen.getAllByRole("button");
    for (const trigger of triggers) {
      expect(trigger).toHaveAttribute("aria-expanded", "false");
    }
    const panel = panelAt(0);
    expect(panel).toHaveAttribute("hidden");
    expect(panel.id).toBe(triggers[0].getAttribute("aria-controls"));
    expect(panel.getAttribute("aria-labelledby")).toBe(triggers[0].id);
  });

  it("点击展开 / 再点收起，回调 null 表示收起", async () => {
    const onToggle = vi.fn();
    render(<Accordion items={items} onToggle={onToggle} />);
    const trigger = screen.getByRole("button", { name: "青绿山水" });
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(panelAt(0)).not.toHaveAttribute("hidden");
    expect(onToggle).toHaveBeenLastCalledWith("a");
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(panelAt(0)).toHaveAttribute("hidden");
    expect(onToggle).toHaveBeenLastCalledWith(null);
  });

  it("同一时刻至多展开一项", async () => {
    render(<Accordion items={items} defaultOpenKey="a" />);
    expect(panelAt(0)).not.toHaveAttribute("hidden");
    await userEvent.click(screen.getByRole("button", { name: "水墨" }));
    expect(panelAt(1)).not.toHaveAttribute("hidden");
    expect(panelAt(0)).toHaveAttribute("hidden");
  });

  it("受控 openKey 不自行切换，只回调", async () => {
    const onToggle = vi.fn();
    render(<Accordion items={items} openKey="a" onToggle={onToggle} />);
    await userEvent.click(screen.getByRole("button", { name: "水墨" }));
    expect(panelAt(1)).toHaveAttribute("hidden");
    expect(onToggle).toHaveBeenCalledWith("b");
  });

  it("禁用项不可展开", async () => {
    const onToggle = vi.fn();
    render(<Accordion items={items} onToggle={onToggle} />);
    const disabled = screen.getByRole("button", { name: "界画" });
    expect(disabled).toBeDisabled();
    await userEvent.click(disabled);
    expect(onToggle).not.toHaveBeenCalled();
  });

  it("受控传 null 可编程收起", () => {
    render(<Accordion items={items} openKey={null} />);
    for (const trigger of screen.getAllByRole("button")) {
      expect(trigger).toHaveAttribute("aria-expanded", "false");
    }
    for (let i = 0; i < items.length; i += 1) {
      expect(panelAt(i)).toHaveAttribute("hidden");
    }
  });
});
