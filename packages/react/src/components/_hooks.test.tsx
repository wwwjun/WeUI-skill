import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { useControllableState, useRovingFocus } from "./_hooks";
import { Icon } from "./Icon/Icon";

function Counter({ value, onChange }: { value?: number; onChange?: (n: number, p: number) => void }) {
  const [count, setCount] = useControllableState(value, 0, onChange);
  return <button onClick={() => setCount((c) => c + 1)}>计数 {String(count)}</button>;
}

describe("useControllableState", () => {
  it("非受控：内部维护状态并回调 onChange(next, prev)", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Counter onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: "计数 0" }));
    expect(screen.getByRole("button", { name: "计数 1" })).toBeInTheDocument();
    expect(onChange).toHaveBeenCalledWith(1, 0);
  });

  it("受控：不自行改变，只回调", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Counter value={5} onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: "计数 5" }));
    expect(screen.getByRole("button", { name: "计数 5" })).toBeInTheDocument();
    expect(onChange).toHaveBeenCalledWith(6, 5);
  });

  it("值未变化时不回调", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    function Same() {
      const [, set] = useControllableState(undefined, 1, onChange);
      return <button onClick={() => set(1)}>不变</button>;
    }
    render(<Same />);
    await user.click(screen.getByRole("button", { name: "不变" }));
    expect(onChange).not.toHaveBeenCalled();
  });
});

function RovingList({ orientation = "vertical" as "horizontal" | "vertical" | "both" }) {
  const [active, setActive] = useState(0);
  const { onKeyDown } = useRovingFocus({ itemSelector: "[role=option]", orientation, typeahead: true, onMove: setActive });
  const items = ["苹果", "香蕉", "樱桃", "Durian"];
  return (
    <div role="listbox" aria-label="水果" onKeyDown={onKeyDown}>
      {items.map((item, i) => (
        <div key={item} role="option" aria-selected={i === active} tabIndex={i === active ? 0 : -1}>
          {item}
        </div>
      ))}
    </div>
  );
}

const option = (name: string) => screen.getByRole("option", { name });

describe("useRovingFocus", () => {
  it("只有当前项可 Tab 进入，其余为 -1", () => {
    render(<RovingList />);
    expect(option("苹果")).toHaveAttribute("tabindex", "0");
    expect(option("香蕉")).toHaveAttribute("tabindex", "-1");
  });

  it("↓ ↓ 循环回第一项，↑ 回到末项，Home / End 到首尾；焦点与选中同步", async () => {
    const user = userEvent.setup();
    render(<RovingList />);
    option("苹果").focus();

    await user.keyboard("{ArrowDown}");
    expect(option("香蕉")).toHaveFocus();
    expect(option("香蕉")).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(option("苹果")).toHaveFocus();

    await user.keyboard("{ArrowUp}");
    expect(option("Durian")).toHaveFocus();

    await user.keyboard("{End}");
    expect(option("Durian")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(option("苹果")).toHaveFocus();
  });

  it("竖排时左右键不漫游", async () => {
    const user = userEvent.setup();
    render(<RovingList />);
    option("苹果").focus();
    await user.keyboard("{ArrowRight}");
    expect(option("苹果")).toHaveFocus();
  });

  it("横向排列时只响应左右键", async () => {
    const user = userEvent.setup();
    render(<RovingList orientation="horizontal" />);
    option("苹果").focus();
    await user.keyboard("{ArrowDown}");
    expect(option("苹果")).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(option("香蕉")).toHaveFocus();
  });

  it("首字母跳转；800ms 内的连续输入按前缀匹配，间隔更久则重新开始", async () => {
    // 用可控时钟驱动「连续输入」的时间窗，不依赖真实等待
    let now = 1_000_000;
    const clock = vi.spyOn(Date, "now").mockImplementation(() => now);
    try {
      const user = userEvent.setup();
      render(<RovingList />);
      option("苹果").focus();

      await user.keyboard("d");
      expect(option("Durian")).toHaveFocus();

      // 紧接着输入 u：前缀变为 du，仍匹配 Durian
      now += 100;
      await user.keyboard("u");
      expect(option("Durian")).toHaveFocus();

      // 超过时间窗后再输入：前缀重新从 樱 开始
      now += 900;
      await user.keyboard("樱");
      expect(option("樱桃")).toHaveFocus();
    } finally {
      clock.mockRestore();
    }
  });

  it("容器没有焦点时按方向键，从第一项开始", async () => {
    const user = userEvent.setup();
    render(<RovingList />);
    const list = screen.getByRole("listbox", { name: "水果" });
    list.tabIndex = 0;
    list.focus();
    await user.keyboard("{ArrowDown}");
    expect(option("香蕉")).toHaveFocus();
  });
});

describe("Icon", () => {
  it("默认作为装饰隐藏于辅助技术，尺寸 20", () => {
    const { container } = render(<Icon name="search" />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveClass("ax-icon", "ax-icon--md");
    expect(svg).toHaveAttribute("stroke-width", "1");
    expect(svg).toHaveAttribute("viewBox", "0 0 24 24");
  });

  it("传入 aria-label 时成为带名称的图像", () => {
    render(<Icon name="close" aria-label="关闭" size="sm" />);
    expect(screen.getByRole("img", { name: "关闭" })).toBeInTheDocument();
  });

  it("三档尺寸对应三个类名", () => {
    const { container } = render(
      <>
        <Icon name="check" size="sm" />
        <Icon name="check" size="lg" />
      </>,
    );
    const [sm, lg] = container.querySelectorAll("svg");
    expect(sm).toHaveClass("ax-icon--sm");
    expect(lg).toHaveClass("ax-icon--lg");
  });

  it("实心圆点图标用填充绘制", () => {
    const { container } = render(<Icon name="more" />);
    const dots = container.querySelectorAll("circle");
    expect(dots).toHaveLength(3);
    dots.forEach((dot) => expect(dot).toHaveAttribute("fill", "currentColor"));
  });
});
