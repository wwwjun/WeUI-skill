import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Steps } from "./Steps";

const items = [
  { key: "1", title: "拍摄" },
  { key: "2", title: "装裱" },
  { key: "3", title: "展出" },
];

describe("Steps", () => {
  it("按 current 推导状态：之前 finish、当前 process、之后 wait", () => {
    render(<Steps items={items} current={1} />);
    expect(screen.getByText("拍摄").closest("li")).toHaveClass("ax-steps__item--finish");
    expect(screen.getByText("装裱").closest("li")).toHaveClass("ax-steps__item--process");
    expect(screen.getByText("展出").closest("li")).toHaveClass("ax-steps__item--wait");
  });

  it("当前步带 aria-current=step", () => {
    render(<Steps items={items} current={1} />);
    expect(screen.getByText("装裱").closest("li")).toHaveAttribute("aria-current", "step");
    expect(screen.getByText("拍摄").closest("li")).not.toHaveAttribute("aria-current");
  });

  it("显式 status 覆盖推导；错误步转 danger 且空心", () => {
    render(
      <Steps
        items={[{ key: "1", title: "拍摄" }, { key: "2", title: "装裱", status: "error" }, { key: "3", title: "展出" }]}
      />,
    );
    expect(screen.getByText("装裱").closest("li")).toHaveClass("ax-steps__item--error");
    // current 缺省 0：拍摄 process、展出 wait
    expect(screen.getByText("拍摄").closest("li")).toHaveClass("ax-steps__item--process");
    expect(screen.getByText("展出").closest("li")).toHaveClass("ax-steps__item--wait");
  });

  it("超过 4 步自动转纵向", () => {
    const five = [1, 2, 3, 4, 5].map((n) => ({ key: String(n), title: `第 ${n} 步` }));
    const { container } = render(<Steps items={five} />);
    expect(container.querySelector(".ax-steps")).toHaveClass("ax-steps--vertical");
  });

  it("direction 显式覆盖自动推断", () => {
    const five = [1, 2, 3, 4, 5].map((n) => ({ key: String(n), title: `第 ${n} 步` }));
    const { container } = render(<Steps items={five} direction="horizontal" />);
    expect(container.querySelector(".ax-steps")).not.toHaveClass("ax-steps--vertical");
  });

  it("渲染序号与描述", () => {
    render(<Steps items={[{ key: "1", title: "拍摄", description: "高清扫描" }]} current={0} />);
    expect(screen.getByText("1")).toHaveClass("ax-steps__node");
    expect(screen.getByText("高清扫描")).toHaveClass("ax-steps__desc");
  });
});
