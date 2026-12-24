import { fireEvent, render, screen, act } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Carousel } from "./Carousel";

function renderCarousel(overrides?: Partial<Parameters<typeof Carousel>[0]>) {
  return render(
    <Carousel
      ariaLabel="画卷轮播"
      slides={[<div key="1">第一张</div>, <div key="2">第二张</div>, <div key="3">第三张</div>]}
      {...overrides}
    />,
  );
}

describe("Carousel", () => {
  afterEach(() => vi.useRealTimers());

  it("渲染幻灯片 / 指示点 / 箭头；当前张可见，其余 aria-hidden", () => {
    renderCarousel({ autoplay: false });
    const region = screen.getByRole("region", { name: "画卷轮播" });
    expect(region.getAttribute("aria-roledescription")).toBe("轮播");
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    expect(screen.getByRole("tab", { name: "第 2 张" })).toHaveAttribute("aria-selected", "false");
    // 幻灯片容器 = 文本外层最近的 role=group 元素；初始当前张为第一张
    const slideOf = (text: string) => screen.getByText(text).closest("[role='group']")!;
    expect(slideOf("第一张")).not.toHaveAttribute("aria-hidden");
    expect(slideOf("第二张")).toHaveAttribute("aria-hidden");
    // 箭头
    fireEvent.click(screen.getByRole("button", { name: "下一张" }));
    expect(screen.getByRole("tab", { name: "第 2 张" })).toHaveAttribute("aria-selected", "true");
    expect(slideOf("第一张")).toHaveAttribute("aria-hidden");
    expect(slideOf("第二张")).not.toHaveAttribute("aria-hidden");
    fireEvent.click(screen.getByRole("button", { name: "上一张" }));
    expect(screen.getByRole("tab", { name: "第 1 张" })).toHaveAttribute("aria-selected", "true");
  });

  it("键盘左右键切换", () => {
    renderCarousel({ autoplay: false });
    fireEvent.keyDown(screen.getByRole("region", { name: "画卷轮播" }), { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "第 2 张" })).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(screen.getByRole("region", { name: "画卷轮播" }), { key: "ArrowLeft" });
    expect(screen.getByRole("tab", { name: "第 1 张" })).toHaveAttribute("aria-selected", "true");
  });

  it("自动播放按 ≥5s 间隔前进；暂停按钮停住；onChange 通知", async () => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    renderCarousel({ interval: 1000, onChange }); // 传入 1s 会被抬到 5s
    act(() => {
      vi.advanceTimersByTime(4900);
    });
    expect(onChange).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(onChange).toHaveBeenCalledWith(1);
    // 暂停后不再前进
    fireEvent.click(screen.getByRole("button", { name: "暂停轮播" }));
    act(() => {
      vi.advanceTimersByTime(30000);
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    // 恢复播放
    fireEvent.click(screen.getByRole("button", { name: "播放轮播" }));
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it("reduced-motion 下不渲染暂停按钮、不自动播放", () => {
    const matchMedia = vi.spyOn(window, "matchMedia");
    matchMedia.mockImplementation(((query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      onchange: null,
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia);
    renderCarousel();
    expect(screen.queryByRole("button", { name: "暂停轮播" })).toBeNull();
    // 手动切换仍可用
    fireEvent.click(screen.getByRole("button", { name: "下一张" }));
    expect(screen.getByRole("tab", { name: "第 2 张" })).toHaveAttribute("aria-selected", "true");
    matchMedia.mockRestore();
  });

  it("单张时不渲染箭头与指示点", () => {
    render(<Carousel ariaLabel="单图" slides={[<div key="1">唯一一张</div>]} />);
    expect(screen.queryByRole("tab")).toBeNull();
    expect(screen.queryByRole("button", { name: "下一张" })).toBeNull();
  });
});
