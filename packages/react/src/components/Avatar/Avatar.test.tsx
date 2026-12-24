import { render, screen } from "@testing-library/react";
import { fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Avatar, AvatarGroup } from "./Avatar";

describe("Avatar", () => {
  it("默认 md 尺寸；sm / lg 映射到对应类", () => {
    render(
      <div>
        <Avatar>苏轼</Avatar>
        <Avatar size="sm">米芾</Avatar>
        <Avatar size="lg">赵佶</Avatar>
      </div>,
    );
    const [md, sm, lg] = Array.from(document.querySelectorAll(".ax-avatar"));
    expect(md).toHaveClass("ax-avatar", "ax-avatar--md");
    expect(sm).toHaveClass("ax-avatar--sm");
    expect(lg).toHaveClass("ax-avatar--lg");
  });

  it("无图时取姓氏首字", () => {
    render(<Avatar>王维</Avatar>);
    expect(screen.getByText("王")).toBeInTheDocument();
    expect(screen.queryByText("王维")).toBeNull();
  });

  it("有图时渲染 img 并带 alt；失败回退首字", () => {
    render(
      <Avatar src="/xi-shan.jpg" alt="溪山行旅">
        范宽
      </Avatar>,
    );
    const img = screen.getByRole("img", { name: "溪山行旅" });
    expect(img).toHaveClass("ax-avatar__img");
    fireEvent.error(img);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("范")).toBeInTheDocument();
  });

  it("img 缺省 alt 时空字符串，不致读出 URL", () => {
    const { container } = render(<Avatar src="/a.png">佚名</Avatar>);
    const img = container.querySelector("img")!;
    expect(img).toHaveAttribute("alt", "");
  });

  it.each([
    ["success", "ax-avatar__dot--success"],
    ["warning", "ax-avatar__dot--warning"],
    ["danger", "ax-avatar__dot--danger"],
  ] as const)("状态圆点 %s 映射到对应类，且对辅助技术隐藏", (status, cls) => {
    render(<Avatar status={status}>米友仁</Avatar>);
    const dot = document.querySelector(".ax-avatar__dot");
    expect(dot).toHaveClass(cls);
    expect(dot).toHaveAttribute("aria-hidden", "true");
  });
});

describe("AvatarGroup", () => {
  it("默认最多展示 4 个，超出折叠为 +N 计数", () => {
    render(
      <AvatarGroup>
        <Avatar>甲</Avatar>
        <Avatar>乙</Avatar>
        <Avatar>丙</Avatar>
        <Avatar>丁</Avatar>
        <Avatar>戊</Avatar>
        <Avatar>己</Avatar>
      </AvatarGroup>,
    );
    const group = document.querySelector(".ax-avatar-group")!;
    expect(group.querySelectorAll(".ax-avatar").length).toBe(5); // 4 + 1 个计数
    expect(screen.getByText("+2")).toBeInTheDocument();
    expect(screen.queryByText("戊")).toBeNull();
  });

  it("max 内全部展示且不渲染计数", () => {
    render(
      <AvatarGroup max={2}>
        <Avatar>甲</Avatar>
        <Avatar>乙</Avatar>
      </AvatarGroup>,
    );
    expect(document.querySelectorAll(".ax-avatar").length).toBe(2);
    expect(document.querySelector(".ax-avatar--more")).toBeNull();
  });

  it("size 注入未指定 size 的子头像", () => {
    render(
      <AvatarGroup size="lg">
        <Avatar>甲</Avatar>
        <Avatar size="sm">乙</Avatar>
      </AvatarGroup>,
    );
    const [a, b] = Array.from(document.querySelectorAll(".ax-avatar"));
    expect(a).toHaveClass("ax-avatar--lg");
    expect(b).toHaveClass("ax-avatar--sm");
  });
});
