import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "./Badge";

describe("Badge 计数", () => {
  it("1–99 直显", () => {
    render(<Badge count={12}>图标</Badge>);
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText("图标").closest(".ax-badge")).toContainElement(screen.getByText("12"));
  });

  it("计数为 0 默认隐藏", () => {
    render(<Badge count={0}>图标</Badge>);
    expect(screen.queryByText("0")).toBeNull();
    expect(screen.getByText("图标")).toBeInTheDocument();
  });

  it("showZero 时 0 直显", () => {
    render(
      <Badge count={0} showZero>
        图标
      </Badge>,
    );
    expect(screen.getByText("0")).toBeInTheDocument();
  });

  it("超过 overflow 截断为 99+", () => {
    render(<Badge count={128}>图标</Badge>);
    expect(screen.getByText("99+")).toBeInTheDocument();
  });

  it("自定义 overflow", () => {
    render(
      <Badge count={128} overflow={999}>
        图标
      </Badge>,
    );
    expect(screen.getByText("128")).toBeInTheDocument();
  });

  it("无宿主时独立渲染", () => {
    render(<Badge count={3} />);
    expect(screen.getByText("3").closest(".ax-badge")).toHaveClass("ax-badge--inline");
  });
});

describe("Badge 圆点", () => {
  it("圆点为 role=img 并带默认可读标签「有新内容」", () => {
    render(
      <Badge dot>
        <button type="button">消息</button>
      </Badge>,
    );
    expect(screen.getByRole("img", { name: "有新内容" })).toHaveClass("ax-badge__dot");
    expect(screen.getByRole("button", { name: "消息" })).toBeInTheDocument();
  });

  it("dotLabel 自定义可读标签", () => {
    render(
      <Badge dot dotLabel="有未读回复">
        <span>讨论</span>
      </Badge>,
    );
    expect(screen.getByRole("img", { name: "有未读回复" })).toBeInTheDocument();
  });

  it("圆点优先于计数", () => {
    render(
      <Badge dot count={5}>
        图标
      </Badge>,
    );
    expect(screen.getByRole("img", { name: "有新内容" })).toBeInTheDocument();
    expect(screen.queryByText("5")).toBeNull();
  });

  it("无内容且无指示物时返回 null", () => {
    const { container } = render(<Badge count={0} />);
    expect(container).toBeEmptyDOMElement();
  });
});
