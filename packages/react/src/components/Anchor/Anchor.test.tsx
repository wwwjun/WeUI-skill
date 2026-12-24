import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Anchor } from "./Anchor";

const items = [
  { key: "a", title: "第一章", href: "#sec-a" },
  { key: "b", title: "第二章", href: "#sec-b" },
  { key: "c", title: "小节", href: "#sec-c" },
];

function mountSections() {
  document.body.innerHTML = "";
  const host = render(
    <div>
      <div id="sec-a">甲</div>
      <div id="sec-b">乙</div>
      <div id="sec-c">丙</div>
      <Anchor items={items} ariaLabel="文章目录" />
    </div>,
  );
  return host;
}

describe("Anchor", () => {
  let scrollIntoViewMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    // jsdom 未实现 scrollIntoView，手动挂桩
    scrollIntoViewMock = vi.fn();
    (HTMLElement.prototype as unknown as { scrollIntoView: unknown }).scrollIntoView = scrollIntoViewMock;
  });

  afterEach(() => {
    delete (HTMLElement.prototype as unknown as { scrollIntoView?: unknown }).scrollIntoView;
    document.body.innerHTML = "";
  });

  it("渲染两级目录；当前项有 aria-current", () => {
    render(<Anchor items={[...items, { key: "g", title: "子条目", href: "#sec-c", children: [{ key: "g1", title: "孙条目", href: "#sec-b" }] }]} />);
    const nav = screen.getByRole("navigation", { name: "页面目录" });
    // 3 个一级 + 1 个二级父项 + 1 个二级子项
    expect(nav.querySelectorAll("a")).toHaveLength(5);
    // 未滚动前默认高亮第一个
    expect(screen.getByText("第一章")).toHaveAttribute("aria-current");
    expect(screen.getByText("第二章")).not.toHaveAttribute("aria-current");
  });

  it("点击平滑滚动到目标区块并立即切换高亮", () => {
    mountSections();
    const link = screen.getByText("第二章");
    fireEvent.click(link);
    expect(scrollIntoViewMock).toHaveBeenCalledWith(expect.objectContaining({ behavior: "smooth" }));
    expect(screen.getByText("第二章")).toHaveAttribute("aria-current");
    expect(screen.getByText("第一章")).not.toHaveAttribute("aria-current");
  });

  it("reduced-motion 下滚动退化为 auto", () => {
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
    mountSections();
    fireEvent.click(screen.getByText("第二章"));
    expect(scrollIntoViewMock).toHaveBeenCalledWith(expect.objectContaining({ behavior: "auto" }));
    matchMedia.mockRestore();
  });

  it("滚动联动高亮：取偏移线以上最后一个区块，onChange 通知", () => {
    const onChange = vi.fn();
    const { unmount } = render(
      <div>
        <div id="sec-a">甲</div>
        <div id="sec-b">乙</div>
        <Anchor items={items.slice(0, 2)} onChange={onChange} />
      </div>,
    );
    // 全部区块都在偏移线以上 → 当前为最后一个
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const top = this.id === "sec-a" ? 10 : 50;
      return { top, bottom: 0, left: 0, right: 0, width: 0, height: 0, x: 0, y: top, toJSON: () => ({}) } as DOMRect;
    });
    fireEvent.scroll(window);
    expect(screen.getByText("第二章")).toHaveAttribute("aria-current");
    expect(onChange).toHaveBeenLastCalledWith("b");
    // 滚回顶部：只有第一章进入偏移线 → 回到第一章
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const top = this.id === "sec-a" ? 10 : 400;
      return { top, bottom: 0, left: 0, right: 0, width: 0, height: 0, x: 0, y: top, toJSON: () => ({}) } as DOMRect;
    });
    fireEvent.scroll(window);
    expect(screen.getByText("第一章")).toHaveAttribute("aria-current");
    expect(onChange).toHaveBeenLastCalledWith("a");
    unmount();
  });
});
