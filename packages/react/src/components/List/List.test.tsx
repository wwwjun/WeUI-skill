import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { List } from "./List";

const items = [
  {
    key: "1",
    title: "溪山行旅图",
    description: "北宋 · 范宽",
    extra: "已数字化",
    actions: [
      { key: "view", label: "查看" },
      { key: "delete", label: "删除", danger: true },
    ],
  },
  { key: "2", title: "早春图", actions: [{ key: "view", label: "查看", href: "/items/2" }] },
  { key: "3", title: "千里江山图" },
];

describe("List", () => {
  it("渲染 ul / li 列表语义", () => {
    render(<List items={items} />);
    expect(screen.getByRole("list").children.length).toBe(3);
    expect(screen.getByText("溪山行旅图")).toBeInTheDocument();
    expect(screen.getByText("北宋 · 范宽")).toBeInTheDocument();
  });

  it("行内操作渲染为下划线文字按钮；危险项带 danger 类", () => {
    render(<List items={items} />);
    const view = screen.getByRole("button", { name: "查看" });
    expect(view).toHaveClass("ax-list__action");
    expect(view).not.toHaveClass("ax-list__action--danger");
    expect(screen.getByRole("button", { name: "删除" })).toHaveClass("ax-list__action--danger");
  });

  it("href 操作渲染为链接", () => {
    render(<List items={items} />);
    expect(screen.getByRole("link", { name: "查看" })).toHaveAttribute("href", "/items/2");
  });

  it("操作超过 2 个时截断", () => {
    render(
      <List
        items={[
          {
            key: "1",
            title: "多操作",
            actions: [
              { key: "a", label: "操作一" },
              { key: "b", label: "操作二" },
              { key: "c", label: "操作三" },
            ],
          },
        ]}
      />,
    );
    expect(screen.getAllByRole("button").length).toBe(2);
    expect(screen.queryByText("操作三")).toBeNull();
  });

  it("无操作不渲染操作容器", () => {
    const { container } = render(<List items={[{ key: "1", title: "无操作" }]} />);
    expect(container.querySelector(".ax-list__actions")).toBeNull();
  });

  it("extra 渲染在行尾", () => {
    render(<List items={items} />);
    expect(screen.getByText("已数字化").closest(".ax-list__extra")).toBeInTheDocument();
  });

  it("操作点击回调", async () => {
    const onClick = vi.fn();
    render(
      <List items={[{ key: "1", title: "项", actions: [{ key: "a", label: "动作", onClick }] }]} />,
    );
    await userEvent.click(screen.getByRole("button", { name: "动作" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
