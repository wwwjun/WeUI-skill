import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Timeline } from "./Timeline";

const items = [
  { key: "1", title: "入藏", time: "2026-11-02 10:24", status: "finish" as const },
  { key: "2", title: "修复", description: "虫蛀区域已加固", status: "process" as const },
  { key: "3", title: "展出", status: "wait" as const },
];

describe("Timeline", () => {
  it("渲染 ul / li 与标题", () => {
    render(<Timeline items={items} />);
    const list = screen.getByRole("list", { name: "时间线" });
    expect(list.children.length).toBe(3);
    expect(screen.getByText("入藏")).toBeInTheDocument();
    expect(screen.getByText("虫蛀区域已加固")).toBeInTheDocument();
  });

  it("三态映射到修饰类（不只靠颜色：实心 / 空心中点 / 空节点）", () => {
    const { container } = render(<Timeline items={items} />);
    expect(container.querySelector(".ax-timeline__item--finish")).not.toBeNull();
    expect(container.querySelector(".ax-timeline__item--process")).not.toBeNull();
    expect(container.querySelector(".ax-timeline__item--wait")).not.toBeNull();
  });

  it("时间戳渲染为等宽节点", () => {
    render(<Timeline items={items} />);
    expect(screen.getByText("2026-11-02 10:24")).toHaveClass("ax-timeline__time");
  });

  it("无 status 的项不带状态类", () => {
    const { container } = render(<Timeline items={[{ key: "1", title: "记录" }]} />);
    const item = container.querySelector(".ax-timeline__item")!;
    expect(item.className).not.toContain("ax-timeline__item--");
  });
});
