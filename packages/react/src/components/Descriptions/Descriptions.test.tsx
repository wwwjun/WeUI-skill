import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Descriptions } from "./Descriptions";

const items = [
  { key: "1", label: "作者", value: "范宽" },
  { key: "2", label: "年代", value: "北宋" },
  { key: "3", label: "材质", value: "绢本水墨" },
];

describe("Descriptions", () => {
  it("渲染 dl / dt / dd 键值对", () => {
    const { container } = render(<Descriptions items={items} />);
    expect(container.querySelector("dl")).not.toBeNull();
    expect(screen.getByText("作者").tagName.toLowerCase()).toBe("dt");
    expect(screen.getByText("范宽").tagName.toLowerCase()).toBe("dd");
    expect(screen.getAllByRole("term").length).toBe(3);
  });

  it("标签 12px 节点、值 14px 节点", () => {
    render(<Descriptions items={items} />);
    expect(screen.getByText("作者")).toHaveClass("ax-descriptions__label");
    expect(screen.getByText("范宽")).toHaveClass("ax-descriptions__value");
  });

  it("bordered 变体加外框修饰类", () => {
    const { container } = render(<Descriptions items={items} bordered />);
    expect(container.querySelector(".ax-descriptions")).toHaveClass("ax-descriptions--bordered");
  });

  it("colon 追加全角冒号", () => {
    render(<Descriptions items={items} colon />);
    expect(screen.getByText("作者：")).toBeInTheDocument();
  });

  it("渲染标题", () => {
    render(<Descriptions items={items} title="作品信息" />);
    expect(screen.getByText("作品信息")).toHaveClass("ax-descriptions__title");
  });
});
