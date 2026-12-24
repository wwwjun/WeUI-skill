import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type MutableRefObject,
  type NamedExoticComponent,
  type ReactNode,
  type Ref,
} from "react";
import { cx } from "../../utils";

/**
 * 分组容器。除以下几项外，标准 HTML 属性（id、style、data-* 等）原样透传到容器元素：
 * role 固定为 group；可访问名称统一由 label 提供，所以不开放 aria-label / aria-labelledby。
 */
export interface CheckGroupProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "role" | "aria-label" | "aria-labelledby" | "className"> {
  /** 组的可访问名称 */
  label?: ReactNode;
  /** 横排（默认，间距 20）或竖排 */
  orientation?: "horizontal" | "vertical";
  className?: string;
  children: ReactNode;
}

/** Checkbox / Radio 的分组容器：role=group + 可访问名称 */
export function CheckGroup({ label, orientation = "horizontal", className, children, ...rest }: CheckGroupProps) {
  const labelId = useId();
  const labelledBy = label && typeof label !== "string" ? labelId : undefined;

  return (
    <div
      {...rest}
      role="group"
      aria-label={typeof label === "string" ? label : undefined}
      aria-labelledby={labelledBy}
      className={cx("ax-check-group", { "ax-check-group--vertical": orientation === "vertical" }, className)}
    >
      {labelledBy && (
        <span id={labelledBy} className="ax-visually-hidden">
          {label}
        </span>
      )}
      {children}
    </div>
  );
}

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "prefix"> {
  /** 作为可见标签的文字；不提供时必须给 aria-label */
  children?: ReactNode;
  /** 半选：只对 checkbox 有意义，通过原生 indeterminate 暴露给辅助技术（读作 mixed） */
  indeterminate?: boolean;
}

export type RadioProps = Omit<CheckboxProps, "indeterminate">;

/** 把节点同时交给外部 ref 与内部 ref */
function useMergedRefs<T>(external: Ref<T>, internal: MutableRefObject<T | null>) {
  const latest = useRef(external);
  latest.current = external;
  return useCallback(
    (node: T | null) => {
      internal.current = node;
      const ref = latest.current;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [internal],
  );
}

function createCheck(type: "checkbox" | "radio", displayName: string) {
  const Component = forwardRef<HTMLInputElement, CheckboxProps>(function Check(props, ref) {
    const { children, className, indeterminate: indeterminateProp, ...rest } = props;
    const innerRef = useRef<HTMLInputElement>(null);
    const mergedRef = useMergedRefs(ref, innerRef);
    const indeterminate = type === "checkbox" && Boolean(indeterminateProp);

    useEffect(() => {
      if (innerRef.current) innerRef.current.indeterminate = indeterminate;
    }, [indeterminate]);

    return (
      <label className={cx("ax-check", `ax-check--${type}`, className)}>
        <input {...rest} ref={mergedRef} type={type} className="ax-check__input" />
        {children !== undefined && <span className="ax-check__label">{children}</span>}
      </label>
    );
  });
  Component.displayName = displayName;
  return Component;
}

/** Checkbox · 原生 input 即可见控件，整行 label 可点（点击区高度 ≥ 44） */
export const Checkbox = createCheck("checkbox", "Checkbox");

/** Radio · 同一 name 的单选项为一组 */
export const Radio: NamedExoticComponent<RadioProps> = createCheck("radio", "Radio") as unknown as NamedExoticComponent<RadioProps>;
