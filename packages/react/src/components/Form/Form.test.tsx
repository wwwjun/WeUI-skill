import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Form, FormGroup } from "./Form";

function Field({ label, id, error }: { label: string; id: string; error?: string }) {
  return (
    <div className="ax-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} name={id} aria-invalid={error ? "true" : undefined} />
      {error ? <p role="alert">{error}</p> : null}
    </div>
  );
}

describe("Form", () => {
  it("默认单列 + 必填图例；legend=false 可关闭", () => {
    const { rerender, container } = render(
      <Form>
        <Field label="题名" id="title" />
      </Form>,
    );
    expect(container.querySelector(".ax-form--two-columns")).toBeNull();
    expect(screen.getByText("＊ 为必填项")).toBeInTheDocument();
    rerender(
      <Form legend={false}>
        <Field label="题名" id="title" />
      </Form>,
    );
    expect(screen.queryByText("＊ 为必填项")).toBeNull();
  });

  it("提交校验全部：通过回触 onSubmit；未通过回触 onInvalidSubmit 且不提交", async () => {
    const onSubmit = vi.fn();
    const onInvalidSubmit = vi.fn();
    const { rerender } = render(
      <Form
        validate={(v) => {
          const errors: Record<string, string> = {};
          if (!v.title) errors.title = "请填写题名";
          if (!/^\d+$/.test(v.year ?? "")) errors.year = "年份须为数字";
          return errors;
        }}
        onSubmit={onSubmit}
        onInvalidSubmit={onInvalidSubmit}
      >
        <Field label="题名" id="title" error="请填写题名" />
        <Field label="年份" id="year" />
        <button type="submit">提交</button>
      </Form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "提交" }));
    expect(onInvalidSubmit).toHaveBeenCalledWith({ title: "请填写题名", year: "年份须为数字" });
    expect(onSubmit).not.toHaveBeenCalled();

    rerender(
      <Form
        validate={(v): Record<string, string> => (v.title ? {} : { title: "请填写题名" })}
        onSubmit={onSubmit}
      >
        <Field label="题名" id="title" />
        <button type="submit">提交</button>
      </Form>,
    );
    await userEvent.type(screen.getByLabelText("题名"), "溪山行旅");
    await userEvent.click(screen.getByRole("button", { name: "提交" }));
    expect(onSubmit).toHaveBeenCalledWith({ title: "溪山行旅" });
  });

  it("校验未通过时滚动并聚焦首个错误控件", async () => {
    const scrollIntoView = vi.fn();
    const focus = vi.fn();
    render(
      <Form validate={() => ({ title: "必填" })}>
        <Field label="题名" id="title" error="必填" />
        <button type="submit">提交</button>
      </Form>,
    );
    const invalid = screen.getByLabelText("题名");
    invalid.scrollIntoView = scrollIntoView;
    invalid.focus = focus;
    await userEvent.click(screen.getByRole("button", { name: "提交" }));
    expect(scrollIntoView).toHaveBeenCalled();
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it("FormGroup 渲染分组标题，间距 32 类生效", () => {
    render(
      <Form>
        <FormGroup title="装裱信息">
          <Field label="锦缎" id="silk" />
        </FormGroup>
      </Form>,
    );
    expect(screen.getByText("装裱信息")).toBeInTheDocument();
    expect(document.querySelector(".ax-form__group")).not.toBeNull();
  });
});
