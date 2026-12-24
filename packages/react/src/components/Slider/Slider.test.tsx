import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Slider } from "./Slider";

describe("Slider", () => {
  it("role=slider + aria 值域；右侧等宽当前值", () => {
    render(<Slider defaultValue={40} min={0} max={100} ariaLabel="透明度" />);
    const control = screen.getByRole("slider", { name: "透明度" });
    expect(control).toHaveAttribute("aria-valuemin", "0");
    expect(control).toHaveAttribute("aria-valuemax", "100");
    expect(control).toHaveAttribute("aria-valuenow", "40");
    expect(screen.getByText("40")).toBeInTheDocument();
  });

  it("左右键调整；Home/End 跳首尾", async () => {
    const onChange = vi.fn();
    render(<Slider defaultValue={50} min={0} max={100} onChange={onChange} />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenLastCalledWith(51, 50);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "51");
    await userEvent.keyboard("{Home}");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "0");
    await userEvent.keyboard("{End}");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "100");
  });

  it("步长与夹取", async () => {
    render(<Slider defaultValue={98} min={0} max={100} step={5} />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "100");
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "100");
  });

  it("分档刻度：passed 转 action，首尾对齐端点", () => {
    render(<Slider defaultValue={50} marks={[0, 50, 100]} />);
    const marks = document.querySelector(".ax-slider__marks")!;
    const items = marks.querySelectorAll(".ax-slider__mark");
    expect(items).toHaveLength(3);
    expect(items[1]).toHaveClass("ax-slider__mark--passed");
    // 首端不偏移、末端右对齐
    expect((items[0] as HTMLElement).style.transform).toBe("none");
    expect((items[2] as HTMLElement).style.transform).toBe("translateX(-100%)");
  });
});
