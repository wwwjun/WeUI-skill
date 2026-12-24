import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Rate } from "./Rate";

describe("Rate", () => {
  it("5 个线性图形 + 文字结果（4.0 / 5）", () => {
    render(<Rate defaultValue={4} readOnly />);
    expect(screen.getAllByTestId("ax-rate-star")).toHaveLength(5);
    expect(screen.getByText("4.0 / 5")).toBeInTheDocument();
  });

  it("选中 action + 实心；未选空心（不只靠颜色）", () => {
    render(<Rate defaultValue={2} readOnly />);
    const stars = screen.getAllByTestId("ax-rate-star");
    expect(stars[0]).toHaveClass("ax-rate__star--filled");
    expect(stars[1]).toHaveClass("ax-rate__star--filled");
    expect(stars[2]).not.toHaveClass("ax-rate__star--filled");
  });

  it("点击评分；onChange 回调", async () => {
    const onChange = vi.fn();
    render(<Rate onChange={onChange} />);
    await userEvent.click(screen.getByRole("radio", { name: "4 星" }));
    expect(onChange).toHaveBeenCalledWith(4, 0);
    expect(screen.getByRole("radio", { name: "4 星" })).toBeChecked();
  });

  it("左右键调整", async () => {
    render(<Rate defaultValue={2} />);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "2 星" }));
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "3 星" })).toBeChecked();
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(screen.getByRole("radio", { name: "1 星" })).toBeChecked();
  });
});
