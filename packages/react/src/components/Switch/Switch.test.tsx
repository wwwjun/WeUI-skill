import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Switch } from "./Switch";

describe("Switch", () => {
  it("role=switch，可见标签即它的可访问名称", () => {
    render(<Switch>邮件通知</Switch>);
    expect(screen.getByRole("switch", { name: "邮件通知" })).not.toBeChecked();
  });

  it("点击标签或按空格键切换", async () => {
    render(<Switch>邮件通知</Switch>);
    const control = screen.getByRole("switch", { name: "邮件通知" });
    await userEvent.click(screen.getByText("邮件通知"));
    expect(control).toBeChecked();
    control.focus();
    await userEvent.keyboard(" ");
    expect(control).not.toBeChecked();
  });

  it("状态不只靠颜色：滑钮位置之外，原生 checked 状态同步变化（受控）", () => {
    const { rerender } = render(<Switch checked onChange={() => {}}>邮件通知</Switch>);
    expect(screen.getByRole("switch")).toBeChecked();
    rerender(<Switch checked={false} onChange={() => {}}>邮件通知</Switch>);
    expect(screen.getByRole("switch")).not.toBeChecked();
  });

  it("轨道内文字变体：data-on / data-off 落在控件上", () => {
    render(<Switch onText="开" offText="关">邮件通知</Switch>);
    const control = screen.getByRole("switch");
    expect(control).toHaveAttribute("data-on", "开");
    expect(control).toHaveAttribute("data-off", "关");
  });

  it("禁用：原生 disabled，点击不切换", async () => {
    render(<Switch disabled>邮件通知</Switch>);
    const control = screen.getByRole("switch");
    expect(control).toBeDisabled();
    await userEvent.click(screen.getByText("邮件通知"));
    expect(control).not.toBeChecked();
  });
});
