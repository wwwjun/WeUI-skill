import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Skeleton } from "./Skeleton";

describe("Skeleton", () => {
  it("渲染 role=status 的加载占位", () => {
    render(<Skeleton />);
    expect(screen.getByRole("status", { name: "加载中" })).toBeInTheDocument();
  });

  it("lines 控制文本块行数", () => {
    const { container } = render(<Skeleton lines={5} />);
    expect(container.querySelectorAll(".ax-skeleton__block").length).toBe(5);
  });

  it("组合骨架：头像块 + 标题 + 两行", () => {
    const { container } = render(<Skeleton avatar />);
    expect(container.querySelector(".ax-skeleton__avatar")).not.toBeNull();
    expect(container.querySelectorAll(".ax-skeleton__block").length).toBe(3);
    expect(container.querySelector(".ax-skeleton__block--md")).not.toBeNull();
  });

  it("块对辅助技术隐藏（载体为 body 容器）", () => {
    const { container } = render(<Skeleton lines={2} />);
    expect(container.querySelector(".ax-skeleton__body")).toHaveAttribute("aria-hidden", "true");
  });
});
