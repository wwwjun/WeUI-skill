import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "../Button/Button";
import { Empty } from "./Empty";

describe("Empty", () => {
  it.each(["no-data", "no-results", "no-permission"] as const)(
    "%s 场景渲染默认文案与对应图形",
    (scene) => {
      render(<Empty scene={scene} />);
      const root = screen.getByRole("heading").closest(".ax-empty")!;
      expect(root).toHaveClass("ax-empty");
      expect(root.querySelector(".ax-empty__figure")).not.toBeNull();
    },
  );

  it("默认场景为 no-data，文案为「暂无数据」", () => {
    render(<Empty />);
    expect(screen.getByRole("heading")).toHaveTextContent("暂无数据");
    expect(screen.getByText("这里还没有任何内容")).toBeInTheDocument();
  });

  it("no-results 场景默认给出口建议", () => {
    render(<Empty scene="no-results" />);
    expect(screen.getByText("没有找到结果")).toBeInTheDocument();
    expect(screen.getByText("换个关键词试试，或调整筛选条件")).toBeInTheDocument();
  });

  it("no-permission 场景默认给申请出口", () => {
    render(<Empty scene="no-permission" />);
    expect(screen.getByText("无访问权限")).toBeInTheDocument();
    expect(screen.getByText("你没有查看此内容的权限，可向管理员申请")).toBeInTheDocument();
  });

  it("自定义标题与说明覆盖默认文案", () => {
    render(<Empty title="画册为空" description="收藏的作品会出现在这里" />);
    expect(screen.getByText("画册为空")).toBeInTheDocument();
    expect(screen.queryByText("暂无数据")).toBeNull();
  });

  it("渲染一个主操作", () => {
    render(
      <Empty
        action={
          <Button variant="primary">上传作品</Button>
        }
      />,
    );
    expect(screen.getByRole("button", { name: "上传作品" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "上传作品" }).closest(".ax-empty__action")).toBeInTheDocument();
  });

  it("标题容器带 heading 语义", () => {
    render(<Empty />);
    expect(screen.getByRole("heading", { name: "暂无数据" })).toHaveClass("ax-empty__title");
  });
});
