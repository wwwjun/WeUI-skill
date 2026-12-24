import { useMemo, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { cx } from "../../utils";
import {
  WEEK_LABELS,
  addDays,
  addMonths,
  formatDate,
  isSameDay,
  isWeekend,
  monthGrid,
  parseDate,
} from "../_date";

export interface CalendarProps {
  /** 选中的日期（yyyy-mm-dd，本地时区） */
  value?: string;
  defaultValue?: string;
  onChange?: (date: string) => void;
  /** 事件点：这些日期在数字下显示 4px 圆点 */
  events?: string[];
  /** 返回 true 的日期禁用（可读、不可选） */
  disabledDate?: (date: Date) => boolean;
  className?: string;
}

/** 周 × 日网格；roving tabindex：焦点跟随选中日（无选中跟今天） */
export function Calendar(props: CalendarProps) {
  const { value: valueProp, defaultValue, onChange, events, disabledDate, className } = props;
  const [inner, setInner] = useState<string | undefined>(defaultValue);
  const value = valueProp !== undefined ? valueProp : inner;
  const selected = value ? parseDate(value) : null;

  const today = new Date();
  const [view, setView] = useState(() => {
    const base = selected ?? today;
    return { year: base.getFullYear(), month: base.getMonth() };
  });

  const days = useMemo(() => monthGrid(view.year, view.month), [view.year, view.month]);
  const eventSet = new Set(events ?? []);

  const commit = (date: Date) => {
    const iso = formatDate(date);
    if (valueProp === undefined) setInner(iso);
    onChange?.(iso);
  };

  const focusableDate = selected ?? today;
  const focusableIso = formatDate(focusableDate);

  const moveAndCommit = (date: Date) => {
    setView({ year: date.getFullYear(), month: date.getMonth() });
    if (!disabledDate?.(date)) commit(date);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const iso = target.getAttribute("data-date");
    if (!iso) return;
    const current = parseDate(iso)!;
    const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (event.key in step) {
      event.preventDefault();
      moveAndCommit(addDays(current, step[event.key]!));
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      // Home/End：本月首日 / 末日
      const dir = event.key === "Home" ? 0 : 1;
      const first = new Date(view.year, view.month, 1 + dir);
      moveAndCommit(first);
    } else if (event.key === "PageUp" || event.key === "PageDown") {
      event.preventDefault();
      setView((v) => {
        const next = addMonths(new Date(v.year, v.month, 1), event.key === "PageUp" ? -1 : 1);
        return { year: next.getFullYear(), month: next.getMonth() };
      });
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!disabledDate?.(current)) commit(current);
    }
  };

  return (
    <div className={cx("ax-calendar", className)}>
      <div className="ax-calendar__head">
        <button
          type="button"
          className="ax-calendar__nav"
          aria-label="上一个月"
          onClick={() => {
            const next = addMonths(new Date(view.year, view.month, 1), -1);
            setView({ year: next.getFullYear(), month: next.getMonth() });
          }}
        >
          ‹
        </button>
        <span className="ax-calendar__title" aria-live="polite">
          {view.year} 年 {view.month + 1} 月
        </span>
        <button
          type="button"
          className="ax-calendar__nav"
          aria-label="下一个月"
          onClick={() => {
            const next = addMonths(new Date(view.year, view.month, 1), 1);
            setView({ year: next.getFullYear(), month: next.getMonth() });
          }}
        >
          ›
        </button>
      </div>
      <div className="ax-calendar__grid" role="grid" onKeyDown={handleKeyDown}>
        <div role="row" className="ax-calendar__row">
          {WEEK_LABELS.map((label) => (
            <span key={label} role="columnheader" className="ax-calendar__weekday">
              {label}
            </span>
          ))}
        </div>
        {Array.from({ length: 6 }, (_, week) => (
          <div key={week} role="row" className="ax-calendar__row">
            {days.slice(week * 7, week * 7 + 7).map((date) => {
              const iso = formatDate(date);
              const inMonth = date.getMonth() === view.month;
              const isSelected = selected !== null && isSameDay(date, selected);
              const isToday = isSameDay(date, today);
              const disabled = disabledDate?.(date) ?? false;
              return (
                <button
                  key={iso}
                  type="button"
                  role="gridcell"
                  data-date={iso}
                  aria-selected={isSelected || undefined}
                  aria-disabled={disabled || undefined}
                  aria-current={isToday ? "date" : undefined}
                  tabIndex={iso === focusableIso ? 0 : -1}
                  className={cx("ax-calendar__day", {
                    "ax-calendar__day--outside": !inMonth,
                    "ax-calendar__day--selected": isSelected,
                    "ax-calendar__day--today": isToday && !isSelected,
                    "ax-calendar__day--weekend": isWeekend(date) && inMonth,
                    "ax-calendar__day--disabled": disabled,
                    "ax-calendar__day--event": eventSet.has(iso),
                  })}
                  onClick={() => {
                    if (!disabled) commit(date);
                  }}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
