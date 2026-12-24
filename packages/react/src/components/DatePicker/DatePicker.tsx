import { useId, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { cx } from "../../utils";
import { Icon } from "../Icon/Icon";
import { Floating } from "../_floating";
import { Calendar } from "../Calendar/Calendar";
import { formatDate, parseDate } from "../_date";
import type { CalendarProps } from "../Calendar/Calendar";

export interface DatePickerProps {
  value?: string;
  defaultValue?: string;
  onChange?: (date: string) => void;
  /** 透传给面板 Calendar */
  events?: CalendarProps["events"];
  disabledDate?: CalendarProps["disabledDate"];
  disabled?: boolean;
  placeholder?: string;
  id?: string;
  className?: string;
}

/**
 * DatePicker：手输 + 自绘月历面板（2px 圆角、1px 边）；今天描边、选中 action 填充。
 * 方向键改值、Enter 确认手输或选中、Esc 关闭；禁用日可读不可选。
 */
export function DatePicker(props: DatePickerProps) {
  const { value: valueProp, defaultValue, onChange, events, disabledDate, disabled = false, placeholder = "yyyy-mm-dd", id, className } = props;
  const ownId = useId();
  const inputId = id ?? `ax-datepicker-${ownId}`;

  const [inner, setInner] = useState<string | undefined>(defaultValue);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(valueProp ?? defaultValue ?? "");

  const value = valueProp !== undefined ? valueProp : inner;

  const setValue = (next: string) => {
    if (valueProp === undefined) setInner(next);
    setDraft(next);
    onChange?.(next);
  };

  const commitDraft = () => {
    const parsed = parseDate(draft);
    if (parsed && !disabledDate?.(parsed)) setValue(formatDate(parsed));
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commitDraft();
      setOpen(false);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <span className={cx("ax-datepicker", className)}>
      <input
        id={inputId}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="grid"
        aria-autocomplete="none"
        className="ax-datepicker__input"
        placeholder={placeholder}
        disabled={disabled}
        value={draft}
        onChange={(event) => {
          setDraft(event.currentTarget.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onKeyDown={handleKeyDown}
      />
      <Floating
        open={open}
        anchorRef={{ current: document.getElementById(inputId) }}
        placement="bottom-start"
        layer="dropdown"
        returnFocus={false}
        onClose={() => setOpen(false)}
        className="ax-datepicker__panel"
      >
        <Calendar
          value={value}
          events={events}
          disabledDate={disabledDate}
          onChange={(date) => {
            setValue(date);
            setOpen(false);
          }}
        />
      </Floating>
      <span aria-hidden="true" className="ax-datepicker__icon">
        <Icon name="down" size="sm" />
      </span>
    </span>
  );
}
