import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Breadcrumb } from "./Breadcrumb";

const four = [
  { key: "1", title: "馆藏", href: "/collections" },
  { key: "2", title: "宋代", href: "/collections/song" },
  { key: "3", title: "山水", href: "/collections/song/shanshui" },
  { key: "4", title: "溪山行旅" },
];

const six = [
  { key: "1", title: "一级" },
  { key: "2", title: "二级" },
  { key: "3", title: "三级" },
  { key: "4", title: "四级" },
  { key: "5", title: "五级" },
  { key: "6", title: "当前页" },
];

describe("Breadcrumb", () => {
  it("渲染 nav + ol，末级为 aria-current 的不可点文本", () => {
    render(<Breadcrumb items={four} />);
    const nav = screen.getByRole("navigation", { name: "面包屑" });
    expect(nav.querySelector("ol")).toHaveClass("ax-breadcrumb__list");
    const current = screen.getByText("溪山行旅");
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current).toHaveClass("ax-breadcrumb__current");
    expect(current.querySelector("a, button")).toBeNull();
  });

  it("中间层级渲染为链接或按钮，可点击", async () => {
    const onClick = vi.fn();
    render(
      <Breadcrumb
        items={[
          { key: "1", title: "馆藏", href: "/collections" },
          { key: "2", title: "宋代", onClick },
          { key: "3", title: "溪山行旅" },
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: "馆藏" })).toHaveAttribute("href", "/collections");
    await userEvent.click(screen.getByRole("button", { name: "宋代" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("不超过 4 级时不折叠", () => {
    render(<Breadcrumb items={four} />);
    for (const title of ["馆藏", "宋代", "山水", "溪山行旅"]) {
      expect(screen.getByText(title)).toBeInTheDocument();
    }
    expect(screen.queryByRole("button", { name: "展开被折叠的层级" })).toBeNull();
  });

  it("超 4 级折叠中间层级，点击「…」展开全部", async () => {
    render(<Breadcrumb items={six} />);
    // 折叠时：首级 + … + 末两级
    expect(screen.getByText("一级")).toBeInTheDocument();
    expect(screen.queryByText("二级")).toBeNull();
    expect(screen.queryByText("三级")).toBeNull();
    expect(screen.queryByText("四级")).toBeNull();
    expect(screen.getByText("五级")).toBeInTheDocument();
    expect(screen.getByText("当前页")).toBeInTheDocument();

    const expand = screen.getByRole("button", { name: "展开被折叠的层级" });
    expect(expand).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(expand);
    for (const title of ["二级", "三级", "四级"]) {
      expect(screen.getByText(title)).toBeInTheDocument();
    }
    expect(screen.queryByText("展开被折叠的层级")).toBeNull();
  });

  it("可自定义折叠阈值与展开按钮名称", () => {
    render(<Breadcrumb items={six} collapseAfter={2} expandLabel="展开更多层级" />);
    expect(screen.getByRole("button", { name: "展开更多层级" })).toBeInTheDocument();
  });
});
