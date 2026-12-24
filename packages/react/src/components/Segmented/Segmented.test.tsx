import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Segmented } from "./Segmented";

const options = [
  { value: "all", label: "全部" },
  { value: "done", label: "已完成" },
  { value: "draft", label: "草稿" },
];

describe("Segmented", () => {
  it("渲染 radiogroup；默认选中首项", () => {
    render(<Segmented options={options} ariaLabel="筛选" />);
    const group = screen.getByRole("radiogroup", { name: "筛选" });
    expect(group).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "全部" })).toBeChecked();
  });

  it("点击切换；onChange 回调", async () => {
    const onChange = vi.fn();
    render(<Segmented options={options} onChange={onChange} />);
    await userEvent.click(screen.getByRole("radio", { name: "草稿" }));
    expect(onChange).toHaveBeenCalledWith("draft", "all");
    expect(screen.getByRole("radio", { name: "草稿" })).toBeChecked();
  });

  it("左右键切换", async () => {
    render(<Segmented options={options} defaultValue="done" />);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "已完成" }));
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "草稿" }));
  });

  it("disabled 项不可选", async () => {
    const onChange = vi.fn();
    render(
      <Segmented
        options={[...options, { value: "off", label: "停用", disabled: true }]}
        onChange={onChange}
      />,
    );
    await userEvent.click(screen.getByRole("radio", { name: "停用" }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("radio", { name: "停用" })).toBeDisabled();
  });
});
