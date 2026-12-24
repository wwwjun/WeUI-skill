import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Spinner } from "./Spinner";

describe("Spinner", () => {
  it("默认 md 档，对辅助技术隐藏", () => {
    render(<Spinner />);
    const spinner = document.querySelector(".ax-spinner");
    expect(spinner).toHaveClass("ax-spinner", "ax-spinner--md");
    expect(spinner).toHaveAttribute("aria-hidden", "true");
  });

  it("提供 label 时成为 role=status 并带可访问名称", () => {
    render(<Spinner size="sm" label="正在加载" />);
    expect(screen.getByRole("status", { name: "正在加载" })).toHaveClass("ax-spinner--sm");
  });
});
