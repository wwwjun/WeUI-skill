import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Tag } from "./Tag";

describe("Tag", () => {
  it.each([
    ["outline", "ax-tag--outline"],
    ["soft", "ax-tag--soft"],
    ["solid", "ax-tag--solid"],
  ] as const)("支持 %s 变体", (variant, cls) => {
    render(<Tag variant={variant}>标签</Tag>);
    expect(screen.getByText("标签").closest(".ax-tag")).toHaveClass("ax-tag", cls);
  });

  it("可关闭：关闭按钮带 aria-label，点击触发 onClose", async () => {
    const onClose = vi.fn();
    render(<Tag closable onClose={onClose}>宋代绘画</Tag>);
    const close = screen.getByRole("button", { name: "移除 宋代绘画" });
    await userEvent.click(close);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("可关闭：自定义关闭按钮名称", () => {
    render(<Tag closable closeLabel="删除">标签</Tag>);
    expect(screen.getByRole("button", { name: "删除" })).toBeInTheDocument();
  });

  it("可勾选：渲染为 aria-pressed 的按钮，非受控点击切换", async () => {
    render(<Tag selectable defaultPressed={false}>水墨</Tag>);
    const tag = screen.getByRole("button", { name: "水墨" });
    expect(tag).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(tag);
    expect(tag).toHaveAttribute("aria-pressed", "true");
    expect(tag).toHaveClass("is-selected");
  });

  it("可勾选：受控时不自行改变状态，并回调 onPressedChange", async () => {
    const onPressedChange = vi.fn();
    render(<Tag selectable pressed={false} onPressedChange={onPressedChange}>水墨</Tag>);
    const tag = screen.getByRole("button", { name: "水墨" });
    await userEvent.click(tag);
    expect(tag).toHaveAttribute("aria-pressed", "false");
    expect(onPressedChange).toHaveBeenCalledWith(true, expect.anything());
  });

  it("可勾选且禁用：原生 disabled，不响应点击", async () => {
    const onPressedChange = vi.fn();
    render(
      <Tag selectable disabled pressed={false} onPressedChange={onPressedChange}>
        水墨
      </Tag>,
    );
    const tag = screen.getByRole("button", { name: "水墨" });
    expect(tag).toBeDisabled();
    await userEvent.click(tag);
    expect(onPressedChange).not.toHaveBeenCalled();
  });

  it("带总数：名称后显示等宽数字，并计入可访问名称", () => {
    render(<Tag count={12}>山水</Tag>);
    expect(document.querySelector(".ax-tag__count")).toHaveTextContent("12");
    expect(screen.getByText("山水").closest(".ax-tag")).toHaveTextContent("山水12");
  });

  it("可勾选且带总数：总数随可访问名称读出", () => {
    render(<Tag selectable pressed={false} count={12}>山水</Tag>);
    expect(screen.getByRole("button", { name: "山水12" })).toBeInTheDocument();
  });

  it("计数为 0 时整个标签不渲染", () => {
    render(<Tag count={0}>人物</Tag>);
    expect(screen.queryByText("人物")).toBeNull();
  });

  it("可勾选时不渲染关闭按钮（按钮内不能再嵌按钮）", () => {
    render(<Tag selectable pressed={false} closable>花鸟</Tag>);
    expect(screen.queryByRole("button", { name: /移除/ })).toBeNull();
  });
});
