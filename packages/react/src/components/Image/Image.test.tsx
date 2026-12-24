import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Image } from "./Image";

describe("Image", () => {
  it("加载完成后显示图片与预览入口", () => {
    render(<Image src="/a.png" alt="青瓷碗" />);
    const img = screen.getByAltText("青瓷碗");
    expect(img).toBeInTheDocument();
    // 加载中无预览入口
    expect(screen.queryByRole("button", { name: "查看大图：青瓷碗" })).toBeNull();
    fireEvent.load(img);
    expect(screen.getByRole("button", { name: "查看大图：青瓷碗" })).toBeInTheDocument();
  });

  it("失败占位可点击重试；重试后回到加载态", () => {
    render(<Image src="/broken.png" alt="残卷" />);
    fireEvent.error(screen.getByAltText("残卷"));
    const retry = screen.getByRole("button", { name: "加载失败，点击重试：残卷" });
    expect(screen.getByText("加载失败 · 点击重试")).toBeInTheDocument();
    fireEvent.click(retry);
    // 回到加载态：图片重新挂载（key 变化），失败占位消失
    expect(screen.queryByText("加载失败 · 点击重试")).toBeNull();
    expect(screen.getByAltText("残卷")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "查看大图：残卷" })).toBeNull();
  });

  it("预览入口弹出 Modal，Esc 关闭", () => {
    render(<Image src="/a.png" alt="青瓷碗" />);
    fireEvent.load(screen.getByAltText("青瓷碗"));
    fireEvent.click(screen.getByRole("button", { name: "查看大图：青瓷碗" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("预览")).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("preview=false 时不渲染预览入口", () => {
    render(<Image src="/a.png" alt="朴素图" preview={false} />);
    fireEvent.load(screen.getByAltText("朴素图"));
    expect(screen.queryByRole("button", { name: "查看大图：朴素图" })).toBeNull();
  });
});
