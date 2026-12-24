import { useRef, type FormEvent, type ReactNode } from "react";
import { cx } from "../../utils";

export interface FormProps {
  /** 提交时全量校验：返回以控件 id/name 为键的错误表，空对象表示通过 */
  validate?: (values: Record<string, string>) => Record<string, string>;
  /** 校验通过后的提交 */
  onSubmit?: (values: Record<string, string>) => void;
  /** 校验未通过：带错误表回触，随后滚动并聚焦首个错误控件 */
  onInvalidSubmit?: (errors: Record<string, string>) => void;
  /** ≥768px 起两列排布（默认单列） */
  twoColumns?: boolean;
  /** 必填图例，默认「＊ 为必填项」；传 false 关闭 */
  legend?: ReactNode | false;
  className?: string;
  children: ReactNode;
}

const DEFAULT_LEGEND = "＊ 为必填项";

/**
 * Form：单列优先（≥768 可两列）；字段间距 20、分组 32；
 * 提交校验全部，未通过时滚动并聚焦首个错误控件。
 * 失焦校验格式由输入控件与调用方在 blur 时完成，Form 不拦截。
 */
export function Form(props: FormProps) {
  const { validate, onSubmit, onInvalidSubmit, twoColumns = false, legend = DEFAULT_LEGEND, className, children } = props;
  const rootRef = useRef<HTMLFormElement>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = rootRef.current;
    if (!form) return;
    const values: Record<string, string> = {};
    for (const [key, entry] of new FormData(form).entries()) {
      if (typeof entry === "string") values[key] = entry;
    }
    const errors = validate?.(values) ?? {};
    const failed = Object.keys(errors).length > 0;
    if (failed) {
      onInvalidSubmit?.(errors);
      // 滚动并聚焦首个错误控件
      const firstInvalid = form.querySelector<HTMLElement>('[aria-invalid="true"]');
      if (firstInvalid) {
        if (typeof firstInvalid.scrollIntoView === "function") {
          firstInvalid.scrollIntoView({ block: "center", behavior: "smooth" });
        }
        firstInvalid.focus({ preventScroll: true });
      }
      return;
    }
    onSubmit?.(values);
  };

  return (
    <form
      ref={rootRef}
      className={cx("ax-form", { "ax-form--two-columns": twoColumns }, className)}
      noValidate
      onSubmit={handleSubmit}
    >
      {legend !== false ? <p className="ax-form__legend">{legend}</p> : null}
      <div className="ax-form__body">{children}</div>
    </form>
  );
}

/** Form 分组：分组间距 32（大于字段间距 20） */
export function FormGroup({ title, className, children }: { title?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={cx("ax-form__group", className)}>
      {title !== undefined ? <p className="ax-form__group-title">{title}</p> : null}
      {children}
    </section>
  );
}
