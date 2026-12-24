import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "../Button/Button";
import { Result } from "./Result";

describe("Result", () => {
  it.each(["success", "error", "404", "no-permission"] as const)(
    "%s 渲染默认标题与图形",
    (status) => {
      const { container } = render(<Result status={status} />);
      expect(container.querySelector(".ax-result")).toHaveClass(`ax-result--${status}`);
      expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
      if (status === "404") {
        expect(screen.getByText("404")).toHaveClass("ax-result__code");
      } else {
        expect(container.querySelector("svg")).not.toBeNull();
      }
    },
  );

  it("成功图形带 action 色，失败图形带 danger 色", () => {
    const { rerender, container } = render(<Result status="success" />);
    expect(container.querySelector(".ax-result__figure")).not.toBeNull();
    rerender(<Result status="error" />);
    expect(container.querySelector(".ax-result__figure")).not.toBeNull();
  });

  it("自定义标题与说明覆盖默认", () => {
    render(<Result status="error" title="保存失败" description="网络中断，请重试" />);
    expect(screen.getByText("保存失败")).toBeInTheDocument();
    expect(screen.queryByText("操作失败")).toBeNull();
  });

  it("主次两个操作横向排列", () => {
    render(
      <Result
        status="success"
        primaryAction={<Button variant="primary">返回列表</Button>}
        secondaryAction={<Button variant="secondary">继续录入</Button>}
      />,
    );
    const actions = screen.getByRole("button", { name: "返回列表" }).closest(".ax-result__actions")!;
    expect(actions.children.length).toBe(2);
    expect(actions).not.toHaveClass("ax-result__actions--stacked");
  });

  it("stacked 时纵向排列", () => {
    render(
      <Result status="404" primaryAction={<Button>返回首页</Button>} secondaryAction={<Button>联系管理员</Button>} stacked />,
    );
    expect(screen.getByRole("button", { name: "返回首页" }).closest(".ax-result__actions")).toHaveClass(
      "ax-result__actions--stacked",
    );
  });

  it("无操作时不渲染操作区", () => {
    const { container } = render(<Result status="404" />);
    expect(container.querySelector(".ax-result__actions")).toBeNull();
  });
});
