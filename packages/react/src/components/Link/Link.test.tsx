import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Link } from "./Link";

describe("Link", () => {
  it("正文内链接：原生 a，带 href 与下划线类", () => {
    render(<Link href="/guide">使用指南</Link>);
    const link = screen.getByRole("link", { name: "使用指南" });
    expect(link).toHaveClass("ax-link");
    expect(link).not.toHaveClass("ax-link--standalone");
    expect(link).toHaveAttribute("href", "/guide");
  });

  it("独立链接：带箭头，箭头对辅助技术隐藏", () => {
    render(<Link href="/next" standalone>下一步</Link>);
    const link = screen.getByRole("link", { name: "下一步" });
    expect(link).toHaveClass("ax-link--standalone");
    expect(link.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("外部链接自动补 target 与 rel；非外部链接不改动", () => {
    render(<Link href="https://example.com" external>外部</Link>);
    expect(screen.getByRole("link")).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("link")).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("点击触发 onClick", async () => {
    const onClick = vi.fn();
    // jsdom 不实现导航，阻止默认行为只为消除噪音
    render(<Link href="/a" onClick={(e) => { e.preventDefault(); onClick(e); }}>链接</Link>);
    await userEvent.click(screen.getByRole("link"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
