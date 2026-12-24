import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Search } from "./Search";

describe("Search", () => {
  it("渲染输入框 + 放大镜 + 清除按钮；输入后清除可用", async () => {
    const onChange = vi.fn();
    render(<Search placeholder="检索画卷" onChange={onChange} />);
    const input = screen.getByPlaceholderText("检索画卷");
    expect(screen.queryByRole("button", { name: "清除" })).toBeNull();
    await userEvent.type(input, "山水");
    expect(onChange).toHaveBeenLastCalledWith("山水");
    const clear = screen.getByRole("button", { name: "清除" });
    await userEvent.click(clear);
    expect(onChange).toHaveBeenLastCalledWith("");
    expect(input).toHaveValue("");
  });

  it("回车触发 onSearch", async () => {
    const onSearch = vi.fn();
    render(<Search onSearch={onSearch} defaultValue="花鸟" />);
    fireEvent.keyDown(screen.getByRole("searchbox"), { key: "Enter" });
    expect(onSearch).toHaveBeenCalledWith("花鸟");
  });

  it("受控 value：外部变化同步", async () => {
    const { rerender } = render(<Search value="初" />);
    expect(screen.getByRole("searchbox")).toHaveValue("初");
    rerender(<Search value="雪" />);
    expect(screen.getByRole("searchbox")).toHaveValue("雪");
  });
});
