import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Kbd } from "./Kbd";

describe("Kbd", () => {
  it("渲染 kbd 语义标签", () => {
    render(
      <p>
        按 <Kbd>Ctrl</Kbd> + <Kbd>C</Kbd> 复制
      </p>,
    );
    const keys = screen.getAllByText(/Ctrl|C/);
    expect(keys.length).toBe(2);
    for (const key of keys) {
      expect(key.tagName.toLowerCase()).toBe("kbd");
      expect(key).toHaveClass("ax-kbd");
    }
  });

  it("保留子内容原样", () => {
    render(<Kbd>Esc</Kbd>);
    expect(screen.getByText("Esc").tagName.toLowerCase()).toBe("kbd");
  });
});
