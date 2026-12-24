import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Checkbox, Radio, CheckGroup } from "./Check";

describe("Checkbox", () => {
  it("整行可点：点击标签文字切换", async () => {
    render(<Checkbox>同意服务条款</Checkbox>);
    const checkbox = screen.getByRole("checkbox", { name: "同意服务条款" });
    expect(checkbox).not.toBeChecked();
    await userEvent.click(screen.getByText("同意服务条款"));
    expect(checkbox).toBeChecked();
  });

  it("空格键切换", async () => {
    render(<Checkbox>订阅</Checkbox>);
    const checkbox = screen.getByRole("checkbox", { name: "订阅" });
    checkbox.focus();
    await userEvent.keyboard(" ");
    expect(checkbox).toBeChecked();
  });

  it("半选：通过原生 indeterminate 暴露给辅助技术", () => {
    const { rerender } = render(<Checkbox indeterminate>全选</Checkbox>);
    expect(screen.getByRole("checkbox")).toHaveProperty("indeterminate", true);
    rerender(<Checkbox indeterminate={false}>全选</Checkbox>);
    expect(screen.getByRole("checkbox")).toHaveProperty("indeterminate", false);
  });

  it("禁用：原生 disabled，点击整行也不切换", async () => {
    render(<Checkbox disabled>已停用</Checkbox>);
    const checkbox = screen.getByRole("checkbox", { name: "已停用" });
    expect(checkbox).toBeDisabled();
    await userEvent.click(screen.getByText("已停用"));
    expect(checkbox).not.toBeChecked();
  });

  it("没有可见文字时用 aria-label 提供名称", () => {
    render(<Checkbox aria-label="全选当前页" />);
    expect(screen.getByRole("checkbox", { name: "全选当前页" })).toBeInTheDocument();
  });
});

describe("Radio", () => {
  it("同一 name 的单选项互斥，键盘方向键可切换", async () => {
    render(
      <>
        <Radio name="size">小</Radio>
        <Radio name="size">大</Radio>
      </>,
    );
    const small = screen.getByRole("radio", { name: "小" });
    const large = screen.getByRole("radio", { name: "大" });
    await userEvent.click(small);
    expect(small).toBeChecked();
    small.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(large).toBeChecked();
    expect(small).not.toBeChecked();
  });
});

describe("CheckGroup", () => {
  it("role=group，文字标签作为可访问名称", () => {
    render(<CheckGroup label="通知方式">内容</CheckGroup>);
    expect(screen.getByRole("group", { name: "通知方式" })).toHaveClass("ax-check-group");
  });

  it("非字符串标签通过 aria-labelledby 关联", () => {
    render(<CheckGroup label={<strong>通知方式</strong>}>内容</CheckGroup>);
    const group = screen.getByRole("group");
    expect(group).toHaveAttribute("aria-labelledby");
    expect(document.getElementById(group.getAttribute("aria-labelledby")!)).toHaveTextContent("通知方式");
  });

  it("竖排布局", () => {
    render(<CheckGroup orientation="vertical">内容</CheckGroup>);
    expect(screen.getByRole("group")).toHaveClass("ax-check-group--vertical");
  });

  it("标准 HTML 属性透传到容器；role 与可访问名称仍由组件掌管", () => {
    const { rerender } = render(
      <CheckGroup id="mount" title="装裱形式" data-testid="mount-group" style={{ marginTop: 4 }}>
        内容
      </CheckGroup>,
    );
    const group = screen.getByRole("group");
    expect(group).toHaveAttribute("id", "mount");
    expect(group).toHaveAttribute("title", "装裱形式");
    expect(group).toHaveAttribute("data-testid", "mount-group");
    expect(group).toHaveStyle({ marginTop: "4px" });

    // 名称只认 label：直接传入的 aria-labelledby 不生效
    rerender(<CheckGroup aria-labelledby="elsewhere">内容</CheckGroup>);
    expect(screen.getByRole("group")).not.toHaveAttribute("aria-labelledby");
  });
});
