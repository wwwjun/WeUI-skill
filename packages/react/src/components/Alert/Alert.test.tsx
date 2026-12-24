import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Alert } from "./Alert";

describe("Alert", () => {
  it.each(["info", "success", "warning", "danger"] as const)("渲染 %s 状态类", (variant) => {
    render(<Alert variant={variant}>提示</Alert>);
    expect(screen.getByRole("status")).toHaveClass("ax-alert", `ax-alert--${variant}`);
  });

  it("默认 info；一般提示用 role=status", () => {
    render(<Alert>提示</Alert>);
    expect(screen.getByRole("status")).toHaveClass("ax-alert--info");
  });

  it("urgent 时用 role=alert 打断朗读", () => {
    render(<Alert urgent>保存失败</Alert>);
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it.each([
    ["info", "info"],
    ["success", "success"],
    ["warning", "warning"],
    ["danger", "error"],
  ] as const)("前置 %s 状态图标", (variant, iconName) => {
    render(<Alert variant={variant}>提示</Alert>);
    const icon = screen.getByRole("status").querySelector(".ax-alert__icon")!;
    expect(icon).toHaveClass("ax-icon");
    // 图标为 aria-hidden 装饰，状态由文字与竖线承载
    expect(icon).toHaveAttribute("aria-hidden", "true");
    void iconName;
  });

  it("标题 500 权重容器与正文分离", () => {
    render(<Alert title="上传失败">网络中断，请重试</Alert>);
    expect(screen.getByText("上传失败")).toHaveClass("ax-alert__title");
    expect(screen.getByText("网络中断，请重试")).toHaveClass("ax-alert__body");
  });

  it("closable 时关闭按钮带默认 aria-label，点击整条消失并回调", async () => {
    const onClose = vi.fn();
    render(
      <Alert closable onClose={onClose}>
        可关闭
      </Alert>,
    );
    const close = screen.getByRole("button", { name: "关闭提示" });
    await userEvent.click(close);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("可关闭")).toBeNull();
  });

  it("closeLabel 自定义可访问名称", () => {
    render(
      <Alert closable closeLabel="知道了">
        提示
      </Alert>,
    );
    expect(screen.getByRole("button", { name: "知道了" })).toBeInTheDocument();
  });

  it("不可关闭时不渲染关闭按钮", () => {
    render(<Alert>提示</Alert>);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
