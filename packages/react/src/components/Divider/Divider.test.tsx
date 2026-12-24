import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Divider } from "./Divider";

describe("Divider", () => {
  it("默认是水平分隔线，role=separator", () => {
    render(<Divider />);
    const divider = screen.getByRole("separator");
    expect(divider).toHaveClass("ax-divider");
    expect(divider).not.toHaveAttribute("aria-orientation", "vertical");
  });

  it("带文字时不加 role，文字作为普通文本可被读出", () => {
    render(<Divider>或</Divider>);
    expect(screen.queryByRole("separator")).toBeNull();
    expect(screen.getByText("或")).toHaveClass("ax-divider__text");
  });

  it("竖直分隔标注方向", () => {
    render(<Divider orientation="vertical" />);
    expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
    expect(screen.getByRole("separator")).toHaveClass("ax-divider--vertical");
  });

  it("虚线仅对水平分隔生效", () => {
    render(<Divider dashed />);
    expect(screen.getByRole("separator")).toHaveClass("ax-divider--dashed");
  });
});
