import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createEvent } from "@testing-library/dom";
import { describe, expect, it, vi } from "vitest";
import { Upload } from "./Upload";
import type { UploadFileItem } from "./Upload";

function makeFiles(names: string[]): File[] {
  return names.map((name) => new File(["content"], name, { type: "text/plain" }));
}

describe("Upload", () => {
  it("拖拽区渲染按钮 + 提示；选择文件后清单出现上传中项", async () => {
    const onPick = vi.fn();
    render(<Upload hint="或拖入文件" onPick={onPick} />);
    expect(screen.getByText("或拖入文件")).toBeInTheDocument();
    expect(screen.queryByText("题跋.txt")).toBeNull();

    const input = document.querySelector<HTMLInputElement>(".ax-upload__input")!;
    expect(input).toHaveAttribute("type", "file");
    const files = makeFiles(["题跋.txt"]);
    // 直接通过 input change 派发文件
    fireEvent.change(input, { target: { files } });
    expect(onPick).toHaveBeenCalledWith(files);
    expect(screen.getByText("题跋.txt")).toBeInTheDocument();
    expect(screen.getByText("上传中…")).toBeInTheDocument();
  });

  it("受控清单：成功/失败状态与重试", async () => {
    const onRetry = vi.fn();
    const list: UploadFileItem[] = [
      { key: "1", name: "山水.jpg", status: "success" },
      { key: "2", name: "花鸟.png", status: "error", reason: "超过大小限制" },
    ];
    render(<Upload fileList={list} onRetry={onRetry} />);
    expect(screen.getByText("已上传")).toBeInTheDocument();
    expect(screen.getByText("超过大小限制")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledWith(list[1]);
  });

  it("拖入文件触发 onPick", () => {
    const onPick = vi.fn();
    render(<Upload onPick={onPick} />);
    const drop = screen.getByTestId("upload-drop");
    const files = makeFiles(["册页.pdf"]);
    const dropEvent = createEvent.drop(drop);
    Object.defineProperty(dropEvent, "dataTransfer", { value: { files } });
    fireEvent(drop, dropEvent);
    expect(onPick).toHaveBeenCalledWith(files);
    expect(screen.getByText("册页.pdf")).toBeInTheDocument();
  });
});
