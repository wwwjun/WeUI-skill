import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FloatButton, FloatButtonGroup } from "./FloatButton";
import { Icon } from "../Icon/Icon";

describe("FloatButton", () => {
  it("渲染图标按钮；aria-label 必填；点击回调", () => {
    const onClick = vi.fn();
    render(
      <FloatButton ariaLabel="新建画卷" onClick={onClick}>
        <Icon name="plus" />
      </FloatButton>,
    );
    const button = screen.getByRole("button", { name: "新建画卷" });
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
    // 无 dot
    expect(document.querySelector(".ax-floatbutton__dot")).toBeNull();
  });

  it("dot 徽标渲染且 aria-hidden", () => {
    render(
      <FloatButton ariaLabel="消息" dot>
        <Icon name="edit" />
      </FloatButton>,
    );
    const dot = document.querySelector(".ax-floatbutton__dot")!;
    expect(dot).toBeInTheDocument();
    expect(dot.getAttribute("aria-hidden")).toBe("true");
  });

  it("disabled 不触发点击", () => {
    const onClick = vi.fn();
    render(
      <FloatButton ariaLabel="禁用操作" disabled onClick={onClick}>
        <Icon name="plus" />
      </FloatButton>,
    );
    fireEvent.click(screen.getByRole("button", { name: "禁用操作" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("组内按钮不再各自 fixed（position: static 生效由 CSS 保证，这里验证结构与堆叠容器）", () => {
    render(
      <FloatButtonGroup>
        <FloatButton ariaLabel="主操作">
          <Icon name="plus" />
        </FloatButton>
        <FloatButton ariaLabel="次操作">
          <Icon name="edit" />
        </FloatButton>
      </FloatButtonGroup>,
    );
    const group = document.querySelector(".ax-floatbutton-group")!;
    expect(group.querySelectorAll(".ax-floatbutton")).toHaveLength(2);
  });
});
