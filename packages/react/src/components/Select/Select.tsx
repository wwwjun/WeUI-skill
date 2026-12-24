import { useRef, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { Floating } from "../_floating";
import { useControllableState, useRovingFocus } from "../_hooks";
import { Icon } from "../Icon/Icon";
import { cx } from "../../utils";

export interface SelectOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  /** 选中值；内部统一为数组（单选时长度 ≤ 1） */
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  /** 多选：面板保持打开，回显弱化标签 */
  multiple?: boolean;
  placeholder?: string;
  disabled?: boolean;
  /** 标签在上 */
  label?: string;
  className?: string;
}

/**
 * Select：下划线触发器 + 16px 线描箭头（展开转 180°）；面板 surface + 1px 边 + 2px 圆角、
 * 无投影，项高 32；选中 = action 文字 + 左侧 1px 竖线；多选弱化标签回显（可移除、
 * 末行「+ 添加」、>3 折叠 +N）；自绘面板，不用原生弹层。
 */
export function Select(props: SelectProps) {
  const { options, value: valueProp, defaultValue, onChange, multiple = false, placeholder, disabled = false, label, className } = props;
  const [value, setValue] = useControllableState<string[]>(
    valueProp,
    defaultValue ?? [],
    onChange,
  );
  const [open, setOpen] = useControllableState<boolean>(undefined, false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const roving = useRovingFocus({ itemSelector: ".ax-select__option", orientation: "vertical" });

  const close = () => setOpen(false);
  const shown = options.filter((option) => value.includes(option.value));

  const pick = (option: SelectOption) => {
    if (option.disabled) return;
    if (multiple) {
      setValue(value.includes(option.value) ? value.filter((v) => v !== option.value) : [...value, option.value]);
    } else {
      setValue([option.value]);
      close();
    }
  };

  const remove = (v: string) => {
    setValue(value.filter((item) => item !== v));
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    roving.onKeyDown(event);
    if (event.defaultPrevented) return;
    // 多选下 Enter/Space 由 option 的 click 处理（button 天生支持）
  };

  const trigger = (
    <button
      type="button"
      ref={triggerRef}
      className={cx("ax-select__trigger", { "ax-select__trigger--disabled": disabled })}
      disabled={disabled}
      aria-haspopup="listbox"
      aria-expanded={open}
      aria-label={label}
      onClick={() => setOpen(!open)}
    >
      {multiple && shown.length > 0 ? (
        <span className="ax-select__tags">
          {shown.slice(0, 3).map((option) => (
            <span key={option.value} className="ax-select__tag">
              {option.label}
              {/* 触发器本身是 button：移除控件用 role="button" 的 span，避免嵌套 button */}
              <span
                role="button"
                tabIndex={0}
                className="ax-select__tag-remove"
                aria-label={`移除 ${typeof option.label === "string" ? option.label : option.value}`}
                onClick={(event) => {
                  event.stopPropagation();
                  remove(option.value);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    event.stopPropagation();
                    remove(option.value);
                  }
                }}
              >
                <Icon name="close" size="sm" />
              </span>
            </span>
          ))}
          {shown.length > 3 ? (
            <span className="ax-select__more">+{shown.length - 3}</span>
          ) : null}
          <span className="ax-select__add">
            <Icon name="down" size="sm" />
            添加
          </span>
        </span>
      ) : shown.length > 0 ? (
        <span className="ax-select__value">{shown[0].label}</span>
      ) : (
        <span className="ax-select__placeholder">{placeholder ?? "请选择"}</span>
      )}
      <Icon name="down" size="sm" className="ax-select__arrow" />
    </button>
  );

  return (
    <span className={cx("ax-select", className)}>
      {label ? <span className="ax-select__label">{label}</span> : null}
      {trigger}
      <Floating
        open={open && !disabled}
        anchorRef={triggerRef}
        layer="dropdown"
        matchWidth
        initialFocus={shown.length === 0 ? "first" : "none"}
        onClose={close}
        role="listbox"
        aria-multiselectable={multiple || undefined}
        aria-label={label}
        className="ax-select__panel"
        onKeyDown={handleKeyDown}
      >
        {options.map((option) => {
          const selected = value.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={selected}
              className={cx("ax-select__option", {
                "ax-select__option--selected": selected,
                "ax-select__option--disabled": option.disabled,
              })}
              disabled={option.disabled}
              onClick={() => pick(option)}
            >
              <span className="ax-select__option-label">{option.label}</span>
            </button>
          );
        })}
      </Floating>
    </span>
  );
}
