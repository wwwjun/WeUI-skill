import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Card } from "./Card";

describe("Card", () => {
  it("渲染标题 + 正文；默认 pad md", () => {
    render(
      <Card title="溪山行旅">
        北宋范宽代表作，绢本水墨。
      </Card>,
    );
    const root = screen.getByText("北宋范宽代表作，绢本水墨。").closest(".ax-card")!;
    expect(root).toHaveClass("ax-card");
    const title = screen.getByText("溪山行旅");
    expect(title.tagName.toLowerCase()).toBe("h3");
    expect(title).toHaveClass("ax-card__title");
    expect(root.querySelector(".ax-card__body")).not.toHaveClass("ax-card__body--md");
  });

  it("pad sm / lg 映射到对应类", () => {
    render(
      <div>
        <Card pad="sm">小内距</Card>
        <Card pad="lg">大内距</Card>
      </div>,
    );
    const [sm, lg] = screen.getAllByText(/小内距|大内距/).map((el) => el.closest(".ax-card")!);
    expect(sm.querySelector(".ax-card__body")).toHaveClass("ax-card__body--sm");
    expect(lg.querySelector(".ax-card__body")).toHaveClass("ax-card__body--lg");
  });

  it("cover 渲染在顶部封面容器内", () => {
    render(
      <Card cover={<img src="/cover.png" alt="封面" />}>
        正文
      </Card>,
    );
    const cover = screen.getByRole("img", { name: "封面" }).closest(".ax-card__cover")!;
    expect(cover).toBeInTheDocument();
  });

  it("无 cover 时不渲染封面容器", () => {
    const { container } = render(<Card>正文</Card>);
    expect(container.querySelector(".ax-card__cover")).toBeNull();
  });

  it("操作行最多渲染 3 个，带 1px 上边的操作容器", () => {
    render(
      <Card actions={[<button key="1" type="button">收藏</button>, <button key="2" type="button">分享</button>, <button key="3" type="button">下载</button>, <button key="4" type="button">第四个</button>]}>
        正文
      </Card>,
    );
    const actions = screen.getByText("收藏").closest(".ax-card__actions")!;
    expect(actions.querySelectorAll("button").length).toBe(3);
    expect(screen.queryByText("第四个")).toBeNull();
  });

  it("整卡可点：提供 button role、可聚焦，点击与回车 / 空格触发", async () => {
    const onClick = vi.fn();
    render(<Card onClick={onClick}>可点卡片</Card>);
    const card = screen.getByText("可点卡片").closest(".ax-card") as HTMLElement;
    expect(card).toHaveAttribute("role", "button");
    expect(card).toHaveAttribute("tabindex", "0");
    await userEvent.click(card);
    expect(onClick).toHaveBeenCalledTimes(1);
    card.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(3);
    expect(card).toHaveClass("ax-card--clickable");
  });

  it("整卡可点时，点击卡片内部元素冒泡触发 onClick", async () => {
    const onClick = vi.fn();
    render(
      <Card onClick={onClick}>
        <button type="button">内部按钮</button>
      </Card>,
    );
    await userEvent.click(screen.getByText("内部按钮"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("不可点时无 role / tabindex / 点击类", () => {
    render(<Card>静态卡片</Card>);
    const card = screen.getByText("静态卡片").closest(".ax-card")!;
    expect(card).not.toHaveAttribute("role");
    expect(card).not.toHaveAttribute("tabindex");
    expect(card).not.toHaveClass("ax-card--clickable");
  });
});
