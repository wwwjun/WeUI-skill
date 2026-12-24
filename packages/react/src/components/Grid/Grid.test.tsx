import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Col, Layout, Row, Space } from "./Grid";

describe("Space", () => {
  it("默认水平、sm 间距；size 阶梯映射到对应类", () => {
    render(
      <div>
        <Space>
          <span>甲</span>
          <span>乙</span>
        </Space>
        <Space size="xs">
          <span>丙</span>
        </Space>
        <Space size="lg">
          <span>丁</span>
        </Space>
      </div>,
    );
    const found = screen.getAllByText(/甲|乙|丙|丁/).map((el) => el.closest(".ax-space")!);
    const [d, xs, lg] = [found[0], found[2], found[3]];
    expect(d).toHaveClass("ax-space", "ax-space--sm");
    expect(xs).toHaveClass("ax-space--xs");
    expect(lg).toHaveClass("ax-space--lg");
  });

  it("direction vertical 时加纵向类", () => {
    render(
      <Space direction="vertical">
        <span>上</span>
        <span>下</span>
      </Space>,
    );
    expect(screen.getByText("上").closest(".ax-space")).toHaveClass("ax-space--vertical");
  });

  it("wrap 时加换行类", () => {
    render(
      <Space wrap>
        <span>换行容器</span>
      </Space>,
    );
    expect(screen.getByText("换行容器").closest(".ax-space")).toHaveClass("ax-space--wrap");
  });

  it("split 时相邻子项之间插入分隔内容", () => {
    render(
      <Space split={<span>·</span>}>
        <span>甲</span>
        <span>乙</span>
        <span>丙</span>
      </Space>,
    );
    const splits = document.querySelectorAll(".ax-space__split");
    expect(splits.length).toBe(2);
    // 分隔内容对辅助技术隐藏，间距不靠空 div
    expect(splits[0]).toHaveAttribute("aria-hidden", "true");
    expect(splits[0].previousElementSibling).toHaveTextContent("甲");
    expect(splits[1].previousElementSibling).toHaveTextContent("乙");
    // 分隔符只出现在相邻子项之间：首项之前、末项之后没有
    expect(document.querySelectorAll(".ax-space__item")[0].firstElementChild).toHaveTextContent("甲");
    expect(screen.getByText("丙").parentElement!.querySelector(".ax-space__split")).toBeNull();
  });
});

describe("Row / Col", () => {
  it("Col 默认 span 12，span 映射到对应类", () => {
    render(
      <Row>
        <Col>整行</Col>
        <Col span={4}>四列</Col>
      </Row>,
    );
    expect(screen.getByText("整行")).toHaveClass("ax-col", "ax-col--12");
    expect(screen.getByText("四列")).toHaveClass("ax-col--4");
  });

  it("Row 默认 gutter md 不加修饰类，其他阶梯映射到对应类", () => {
    render(
      <div>
        <Row gutter="xs" data-a="1">
          <Col>a</Col>
        </Row>
        <Row gutter="lg" data-a="2">
          <Col>b</Col>
        </Row>
      </div>,
    );
    const rows = document.querySelectorAll(".ax-row");
    expect(rows[0]).toHaveClass("ax-row--gutter-xs");
    expect(rows[1]).toHaveClass("ax-row--gutter-lg");
    render(
      <Row>
        <Col>默认</Col>
      </Row>,
    );
    const defaultRow = screen.getByText("默认").closest(".ax-row")!;
    expect(defaultRow.className).not.toContain("ax-row--gutter");
  });
});

describe("Layout", () => {
  it("渲染 section 骨架，Header / Sider / Content / Footer 使用语义标签", () => {
    render(
      <Layout>
        <Layout.Header>页头</Layout.Header>
        <Layout.Sider>侧栏</Layout.Sider>
        <Layout.Content>内容</Layout.Content>
        <Layout.Footer>页脚</Layout.Footer>
      </Layout>,
    );
    const root = screen.getByText("内容").closest(".ax-layout")!;
    expect(root.tagName.toLowerCase()).toBe("section");
    expect(root).toHaveClass("ax-layout");
    expect(screen.getByText("页头").tagName.toLowerCase()).toBe("header");
    expect(screen.getByText("页头")).toHaveClass("ax-layout__header");
    expect(screen.getByText("侧栏").tagName.toLowerCase()).toBe("aside");
    expect(screen.getByText("侧栏")).toHaveClass("ax-layout__sider");
    expect(screen.getByText("内容").tagName.toLowerCase()).toBe("main");
    expect(screen.getByText("内容")).toHaveClass("ax-layout__content");
    expect(screen.getByText("页脚").tagName.toLowerCase()).toBe("footer");
    expect(screen.getByText("页脚")).toHaveClass("ax-layout__footer");
  });

  it("子级含 Sider 时自动切换为横向骨架", () => {
    render(
      <Layout>
        <Layout.Sider>侧栏</Layout.Sider>
        <Layout.Content>内容</Layout.Content>
      </Layout>,
    );
    expect(screen.getByText("内容").closest(".ax-layout")).toHaveClass("ax-layout--has-sider");
  });

  it("无 Sider 时不加横向骨架类；hasSider 显式覆盖", () => {
    render(
      <Layout>
        <Layout.Content>纯内容</Layout.Content>
      </Layout>,
    );
    expect(screen.getByText("纯内容").closest(".ax-layout")).not.toHaveClass("ax-layout--has-sider");

    render(
      <Layout hasSider={false}>
        <Layout.Sider>侧栏</Layout.Sider>
        <Layout.Content>覆盖</Layout.Content>
      </Layout>,
    );
    expect(screen.getByText("覆盖").closest(".ax-layout")).not.toHaveClass("ax-layout--has-sider");
  });
});
