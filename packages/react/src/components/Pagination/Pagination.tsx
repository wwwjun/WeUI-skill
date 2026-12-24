import { useState, type KeyboardEvent } from "react";
import { cx } from "../../utils";

export interface PaginationProps {
  total: number;
  /** 受控当前页（从 1 起） */
  current?: number;
  defaultCurrent?: number;
  /** 受控每页条数 */
  pageSize?: number;
  defaultPageSize?: number;
  pageSizeOptions?: number[];
  /** 页码或每页条数变化时回调 */
  onChange?: (page: number, pageSize: number) => void;
  /** 页码折叠阈值，默认 7 */
  foldAfter?: number;
  /** 是否显示跳转输入，默认显示 */
  showJump?: boolean;
  /** 跳转输入的可访问名称 */
  jumpLabel?: string;
  className?: string;
}

type PageToken = number | "ellipsis";

function buildPages(current: number, count: number, foldAfter: number): PageToken[] {
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (count <= foldAfter) return range(1, count);
  // 折叠：首尾常显，当前页与左右各一页常显，间隙用「…」
  const keep = new Set([1, count, current - 1, current, current + 1]);
  const sorted = [...keep].filter((p) => p >= 1 && p <= count).sort((a, b) => a - b);
  const out: PageToken[] = [];
  let prev = 0;
  for (const p of sorted) {
    if (p - prev > 1) out.push("ellipsis");
    out.push(p);
    prev = p;
  }
  return out;
}

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50];

/**
 * Pagination · 文字页码 + 1px 下划线标当前；
 * 组成：总数 → 竖线 → 页码组 → 竖线 → 每页条数 → 竖线 → 跳转；> 7 页折叠。
 */
export function Pagination({
  total,
  current,
  defaultCurrent = 1,
  pageSize,
  defaultPageSize = 10,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  onChange,
  foldAfter = 7,
  showJump = true,
  jumpLabel = "跳转到指定页",
  className,
}: PaginationProps) {
  const [innerPage, setInnerPage] = useState(defaultCurrent);
  const [innerSize, setInnerSize] = useState(defaultPageSize);
  const [jumpDraft, setJumpDraft] = useState("");

  const size = pageSize ?? innerSize;
  const page = Math.min(Math.max(1, current ?? innerPage), Math.max(1, Math.ceil(total / size)));
  const count = Math.max(1, Math.ceil(total / size));

  const go = (next: number, nextSize = size) => {
    const clamped = Math.min(Math.max(1, next), Math.max(1, Math.ceil(total / nextSize)));
    if (current === undefined) setInnerPage(clamped);
    onChange?.(clamped, nextSize);
  };

  const changeSize = (nextSize: number) => {
    if (pageSize === undefined) setInnerSize(nextSize);
    // 条数变化后当前页可能越界，回到第 1 页
    if (current === undefined) setInnerPage(1);
    onChange?.(1, nextSize);
  };

  const handleJump = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    const value = Number.parseInt(jumpDraft, 10);
    if (Number.isFinite(value)) go(value);
    setJumpDraft("");
  };

  return (
    <nav aria-label="分页" className={cx("ax-pagination", className)}>
      <span className="ax-pagination__total">{`共 ${total} 条`}</span>
      <span className="ax-pagination__sep" aria-hidden="true" />

      <button
        type="button"
        className="ax-pagination__nav"
        aria-label="上一页"
        disabled={page <= 1}
        onClick={() => go(page - 1)}
      >
        上一页
      </button>

      {buildPages(page, count, foldAfter).map((token, index) =>
        token === "ellipsis" ? (
          <span key={`e${index}`} className="ax-pagination__ellipsis" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={token}
            type="button"
            className={cx("ax-pagination__page", token === page && "is-current")}
            aria-current={token === page ? "page" : undefined}
            onClick={() => go(token)}
          >
            {token}
          </button>
        ),
      )}

      <button
        type="button"
        className="ax-pagination__nav"
        aria-label="下一页"
        disabled={page >= count}
        onClick={() => go(page + 1)}
      >
        下一页
      </button>

      <span className="ax-pagination__sep" aria-hidden="true" />
      <select
        className="ax-pagination__size"
        aria-label="每页条数"
        value={size}
        onChange={(event) => changeSize(Number(event.target.value))}
      >
        {pageSizeOptions.map((option) => (
          <option key={option} value={option}>
            {option} 条/页
          </option>
        ))}
      </select>

      {showJump ? (
        <>
          <span className="ax-pagination__sep" aria-hidden="true" />
          <label className="ax-pagination__jump-label">
            <span>跳至</span>
            <input
              type="number"
              className="ax-pagination__jump"
              aria-label={jumpLabel}
              min={1}
              max={count}
              value={jumpDraft}
              placeholder={`${page}`}
              onChange={(event) => setJumpDraft(event.target.value)}
              onKeyDown={handleJump}
            />
            <span>页</span>
          </label>
        </>
      ) : null}
    </nav>
  );
}
