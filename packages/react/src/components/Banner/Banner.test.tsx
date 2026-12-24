import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Banner } from "./Banner";

describe("Banner", () => {
  afterEach(() => {
    localStorage.clear();
  });

  it("默认 role=status；urgent 转 alert；四类状态落对应 class", () => {
    const { rerender } = render(<Banner>常规通知</Banner>);
    expect(screen.getByRole("status")).toHaveTextContent("常规通知");
    expect(document.querySelector(".ax-banner--info")).not.toBeNull();
    rerender(<Banner urgent>紧急通知</Banner>);
    expect(screen.getByRole("alert")).toHaveTextContent("紧急通知");
    rerender(<Banner variant="danger">失败通知</Banner>);
    expect(document.querySelector(".ax-banner--danger")).not.toBeNull();
    rerender(<Banner variant="success">成功通知</Banner>);
    expect(document.querySelector(".ax-banner--success")).not.toBeNull();
    rerender(<Banner variant="warning">警告通知</Banner>);
    expect(document.querySelector(".ax-banner--warning")).not.toBeNull();
  });

  it("closable 关闭后消失并回调；未配 storageKey 不写 localStorage", () => {
    const onClose = vi.fn();
    render(
      <Banner closable onClose={onClose}>
        可关闭通知
      </Banner>,
    );
    fireEvent.click(screen.getByRole("button", { name: "关闭横幅" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("status")).toBeNull();
    expect(localStorage.length).toBe(0);
  });

  it("storageKey 关闭偏好持久化，重挂载不再出现", () => {
    const onClose = vi.fn();
    const { unmount } = render(
      <Banner closable storageKey="notice-2026" onClose={onClose}>
        停机维护公告
      </Banner>,
    );
    fireEvent.click(screen.getByRole("button", { name: "关闭横幅" }));
    expect(localStorage.getItem("ax-banner-notice-2026")).toBe("closed");
    unmount();
    render(
      <Banner closable storageKey="notice-2026">
        停机维护公告
      </Banner>,
    );
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("action 插槽渲染操作", () => {
    render(
      <Banner action={<button type="button">查看详情</button>}>新版本已发布</Banner>,
    );
    expect(screen.getByRole("button", { name: "查看详情" })).toBeInTheDocument();
  });
});
