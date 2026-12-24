import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  it("默认是次操作、md 档、type=button", () => {
    render(<Button>保存</Button>);
    const button = screen.getByRole("button", { name: "保存" });
    expect(button).toHaveClass("ax-button", "ax-button--secondary", "ax-button--md", "ax-hit-area");
    expect(button).toHaveAttribute("type", "button");
  });

  it.each([
    ["primary", "ax-button--primary"],
    ["ghost", "ax-button--ghost"],
    ["danger", "ax-button--danger"],
  ] as const)("支持 %s 变体", (variant, cls) => {
    render(<Button variant={variant}>操作</Button>);
    expect(screen.getByRole("button")).toHaveClass(cls);
  });

  it.each([
    ["sm", "ax-button--sm"],
    ["lg", "ax-button--lg"],
  ] as const)("支持 %s 档", (size, cls) => {
    render(<Button size={size}>操作</Button>);
    expect(screen.getByRole("button")).toHaveClass(cls);
  });

  it("虚线与整行修饰", () => {
    render(<Button dashed block type="submit">添加</Button>);
    const button = screen.getByRole("button");
    expect(button).toHaveClass("ax-button--dashed", "ax-button--block");
    expect(button).toHaveAttribute("type", "submit");
  });

  it("禁用使用原生 disabled，而不是仅置灰", () => {
    render(<Button disabled>保存</Button>);
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("加载：aria-busy、保留原文字占位、不响应点击、向屏幕阅读器播报", async () => {
    const onClick = vi.fn();
    render(<Button loading loadingLabel="正在提交">提交</Button>);
    const button = screen.getByRole("button", { name: "提交" });
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveClass("is-loading");
    // 文字节点仍在（CSS 只做透明），因此宽度不变
    expect(button.querySelector(".ax-button__label")).toHaveTextContent("提交");
    expect(screen.getByRole("status")).toHaveTextContent("正在提交");
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("图标按钮：有 aria-label 且没有 children 时成为方形", () => {
    render(<Button aria-label="关闭设置" icon={<svg />} />);
    const button = screen.getByRole("button", { name: "关闭设置" });
    expect(button).toHaveClass("ax-button--icon-only");
    expect(button.querySelector(".ax-button__icon")).not.toBeNull();
  });

  it("点击触发 onClick；前置与后置图标对辅助技术隐藏", async () => {
    const onClick = vi.fn();
    render(
      <Button icon={<svg data-testid="lead" />} iconAfter={<svg data-testid="trail" />} onClick={onClick}>
        下一步
      </Button>,
    );
    await userEvent.click(screen.getByRole("button", { name: "下一步" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("lead").parentElement).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByTestId("trail").parentElement).toHaveAttribute("aria-hidden", "true");
  });

  it("透传原生属性与自定义 class", () => {
    render(<Button className="my-btn" name="save">保存</Button>);
    const button = screen.getByRole("button");
    expect(button).toHaveClass("my-btn");
    expect(button).toHaveAttribute("name", "save");
  });
});
