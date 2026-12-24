import { useId, useState, type ReactNode } from "react";
import { cx } from "../../utils";
import { Floating } from "../_floating";

export interface AutoCompleteOption {
  value: string;
  /** 展示内容，缺省用 value */
  label?: ReactNode;
  disabled?: boolean;
}

export interface AutoCompleteProps {
  options: AutoCompleteOption[];
  /** 受控输入值 */
  value?: string;
  defaultValue?: string;
  /** 输入变化（含建议选中回填） */
  onChange?: (value: string) => void;
  /** 选中某条建议 */
  onSelect?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}

/**
 * AutoComplete：输入建议列表。
 * 匹配段 500 字重；上下键 + Enter 选择；Esc 关闭；选中回填输入框。
 */
export function AutoComplete(props: AutoCompleteProps) {
  const {
    options,
    value: valueProp,
    defaultValue = "",
    onChange,
    onSelect,
    placeholder,
    disabled = false,
    id,
    className,
  } = props;
  const ownId = useId();
  const inputId = id ?? `ax-autocomplete-${ownId}`;
  const listboxId = `${inputId}-listbox`;

  const [ownValue, setOwnValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const value = valueProp !== undefined ? valueProp : ownValue;
  const setValue = (next: string) => {
    if (valueProp === undefined) setOwnValue(next);
    onChange?.(next);
  };

  // 简单包含匹配；空输入不展示
  const matches = value.trim() === "" ? [] : options.filter((o) => o.value.includes(value.trim()));
  const listOpen = open && matches.length > 0;

  const commit = (option: AutoCompleteOption) => {
    setValue(option.value);
    onSelect?.(option.value);
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!listOpen) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((i) => {
        let next = i + 1;
        while (next < matches.length && matches[next].disabled) next += 1;
        return next < matches.length ? next : i;
      });
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => {
        let next = i - 1;
        while (next >= 0 && matches[next].disabled) next -= 1;
        return next >= 0 ? next : i;
      });
    } else if (event.key === "Enter") {
      const option = matches[activeIndex];
      if (option && !option.disabled) {
        event.preventDefault();
        commit(option);
      }
    }
  };

  /** 把 value 中匹配输入的段加 500 字重 */
  const renderLabel = (option: AutoCompleteOption) => {
    if (option.label !== undefined) return option.label;
    const query = value.trim();
    const idx = option.value.indexOf(query);
    if (idx < 0 || query === "") return option.value;
    return (
      <>
        {option.value.slice(0, idx)}
        <strong className="ax-autocomplete__match">{option.value.slice(idx, idx + query.length)}</strong>
        {option.value.slice(idx + query.length)}
      </>
    );
  };

  return (
    <span className={cx("ax-autocomplete", className)}>
      <input
        id={inputId}
        type="text"
        role="combobox"
        aria-expanded={listOpen}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-activedescendant={activeIndex >= 0 ? `${listboxId}-${activeIndex}` : undefined}
        className="ax-autocomplete__input"
        placeholder={placeholder}
        disabled={disabled}
        value={value}
        onChange={(event) => {
          setValue(event.currentTarget.value);
          setOpen(true);
          setActiveIndex(-1);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
      />
      <Floating
        open={listOpen}
        anchorRef={{ current: document.getElementById(inputId) }}
        placement="bottom-start"
        layer="dropdown"
        closeOnEscape={false}
        returnFocus={false}
        onClose={() => setOpen(false)}
        id={listboxId}
        role="listbox"
        className="ax-autocomplete__panel"
      >
        {matches.map((option, index) => (
          <button
            key={option.value}
            type="button"
            id={`${listboxId}-${index}`}
            role="option"
            aria-selected={index === activeIndex}
            className={cx("ax-autocomplete__option", {
              "ax-autocomplete__option--active": index === activeIndex,
              "ax-autocomplete__option--disabled": option.disabled,
            })}
            disabled={option.disabled}
            onMouseDown={(event) => {
              // mousedown 提交，避免 input blur 先关面板
              event.preventDefault();
              commit(option);
            }}
          >
            {renderLabel(option)}
          </button>
        ))}
      </Floating>
    </span>
  );
}
