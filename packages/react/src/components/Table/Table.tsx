import { useEffect, useMemo, useState, type ReactNode } from "react";
import { cx } from "../../utils";
import { Icon } from "../Icon/Icon";
import { Skeleton } from "../Skeleton/Skeleton";
import { Dropdown } from "../Dropdown/Dropdown";

export interface TableColumn {
  key: string;
  title: string;
  /** 数字列右对齐等宽 */
  align?: "left" | "right";
  /** 建议列宽（px 数字），随列设置持久化顺序仅顺序参与 */
  width?: number;
  /** 固定列：sticky + 渐隐遮罩 */
  fixed?: "left" | "right";
  /** 可排序：点击表头切换升 / 降 / 不排 */
  sorter?: (a: Record<string, unknown>, b: Record<string, unknown>) => number;
}

export interface TableRowData {
  key: string;
  children?: TableRowData[];
  [field: string]: unknown;
}

export interface TableProps {
  columns: TableColumn[];
  data: TableRowData[];
  /** 默认按 data.key */
  rowKey?: (row: TableRowData) => string;
  /** 行可选（首列勾选框，半选联动） */
  selectable?: boolean;
  selectedKeys?: string[];
  defaultSelectedKeys?: string[];
  onSelectedKeysChange?: (keys: string[]) => void;
  size?: "lg" | "md";
  loading?: boolean;
  emptyText?: ReactNode;
  /** 列设置持久化（显示 / 顺序），存 localStorage */
  settingsKey?: string;
  /** 列设置变更提示文案回调 */
  onSettingsChange?: (note: string) => void;
  className?: string;
}

const VIRTUAL_THRESHOLD = 100;
const DEFAULT_ROW_H = 64;
const COMPACT_ROW_H = 48;
const INDENT = 24;

interface FlatRow {
  row: TableRowData;
  depth: number;
  hasChildren: boolean;
  expanded: boolean;
}

/** 深度 ≤ 3 的展平（缩进 24/层，规范层级 ≤ 3） */
function flattenRows(rows: TableRowData[], expanded: Set<string>, depth = 0, out: FlatRow[] = []): FlatRow[] {
  if (depth > 3) return out;
  for (const row of rows) {
    const hasChildren = Boolean(row.children?.length);
    out.push({ row, depth, hasChildren, expanded: hasChildren && expanded.has(row.key) });
    if (hasChildren && expanded.has(row.key)) flattenRows(row.children!, expanded, depth + 1, out);
  }
  return out;
}

interface ColumnSettings {
  order: string[];
  hidden: string[];
}

function loadSettings(settingsKey: string, columns: TableColumn[]): ColumnSettings {
  try {
    const raw = localStorage.getItem(`ax-table:${settingsKey}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ColumnSettings>;
      const order = (parsed.order ?? []).filter((k) => columns.some((c) => c.key === k));
      // 新增列补到末尾
      for (const c of columns) if (!order.includes(c.key)) order.push(c.key);
      return { order, hidden: (parsed.hidden ?? []).filter((k) => columns.some((c) => c.key === k)) };
    }
  } catch {
    /* 损坏的持久化数据按无设置处理 */
  }
  return { order: columns.map((c) => c.key), hidden: [] };
}

/**
 * Table：表头 12px 大写；行高 64 / 48；数字右对齐等宽；无斑马纹与竖线，悬停 surface-muted；
 * 可排序 th[aria-sort]；空态保留表头；固定列 sticky + 渐隐遮罩；树数据缩进 24/层 + aria-expanded；
 * 行数 > 100 虚拟滚动（行高恒定）；列设置（显示 / 顺序）持久化，变更经 onSettingsChange 提示。
 */
export function Table(props: TableProps) {
  const {
    columns,
    data,
    rowKey = (row) => String(row.key),
    selectable = false,
    selectedKeys: selectedProp,
    defaultSelectedKeys = [],
    onSelectedKeysChange,
    size = "lg",
    loading = false,
    emptyText = "暂无数据",
    settingsKey,
    onSettingsChange,
    className,
  } = props;

  const [innerSelected, setInnerSelected] = useState<Set<string>>(() => new Set(defaultSelectedKeys));
  const selected = selectedProp !== undefined ? new Set(selectedProp) : innerSelected;
  const setSelect = (next: Set<string>) => {
    if (selectedProp === undefined) setInnerSelected(new Set(next));
    onSelectedKeysChange?.([...next]);
  };

  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc" | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportH, setViewportH] = useState(0);

  // 列设置（持久化）
  const [settings, setSettings] = useState<ColumnSettings>(() =>
    settingsKey ? loadSettings(settingsKey, columns) : { order: columns.map((c) => c.key), hidden: [] },
  );
  useEffect(() => {
    if (!settingsKey) return;
    localStorage.setItem(`ax-table:${settingsKey}`, JSON.stringify(settings));
  }, [settingsKey, settings]);

  const orderedColumns = useMemo(() => {
    const byKey = new Map(columns.map((c) => [c.key, c] as const));
    return settings.order.map((k) => byKey.get(k)!).filter(Boolean).filter((c) => !settings.hidden.includes(c.key));
  }, [columns, settings]);

  const sortedRows = useMemo(() => {
    if (!sortKey || !sortDir) return data;
    const column = columns.find((c) => c.key === sortKey);
    if (!column?.sorter) return data;
    const sorted = [...data].sort(column.sorter);
    return sortDir === "desc" ? sorted.reverse() : sorted;
  }, [data, columns, sortKey, sortDir]);

  const flatRows = useMemo(() => flattenRows(sortedRows, expanded), [sortedRows, expanded]);

  // 虚拟滚动：>100 行启用，行高恒定
  const rowH = size === "lg" ? DEFAULT_ROW_H : COMPACT_ROW_H;
  const virtual = flatRows.length > VIRTUAL_THRESHOLD;
  const overscan = 6;
  const start = virtual ? Math.max(0, Math.floor(scrollTop / rowH) - overscan) : 0;
  const end = virtual ? Math.min(flatRows.length, Math.ceil((scrollTop + Math.max(viewportH, 600)) / rowH) + overscan) : flatRows.length;
  const visibleRows = flatRows.slice(start, end);

  const toggleSort = (column: TableColumn) => {
    if (!column.sorter) return;
    if (sortKey !== column.key) {
      setSortKey(column.key);
      setSortDir("asc");
    } else if (sortDir === "asc") {
      setSortDir("desc");
    } else {
      setSortKey(null);
      setSortDir(null);
    }
  };

  const toggleExpand = (key: string) => {
    const next = new Set(expanded);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setExpanded(next);
  };

  /** 全选按「当前可见顶层行」的整棵子树计 */
  const leafKeys = useMemo(() => {
    const out: string[] = [];
    const walk = (rows: TableRowData[]) => {
      for (const row of rows) {
        if (row.children?.length) walk(row.children);
        else out.push(rowKey(row));
      }
    };
    walk(sortedRows);
    return out;
  }, [sortedRows, rowKey]);

  const selectedLeafCount = leafKeys.filter((k) => selected.has(k)).length;
  const allSelected = leafKeys.length > 0 && selectedLeafCount === leafKeys.length;
  const someSelected = selectedLeafCount > 0 && !allSelected;

  const toggleAll = () => {
    const next = new Set(selected);
    if (allSelected) for (const k of leafKeys) next.delete(k);
    else for (const k of leafKeys) next.add(k);
    setSelect(next);
  };

  const toggleRow = (row: TableRowData) => {
    const next = new Set(selected);
    const subtree: string[] = [];
    const walk = (r: TableRowData) => {
      if (r.children?.length) r.children.forEach(walk);
      else subtree.push(rowKey(r));
    };
    walk(row);
    const allIn = subtree.every((k) => next.has(k));
    for (const k of subtree) {
      if (allIn) next.delete(k);
      else next.add(k);
    }
    setSelect(next);
  };

  const ariaSort = (key: string) => {
    if (sortKey !== key) return undefined;
    return sortDir === "asc" ? "ascending" : "descending";
  };

  const hasFixed = orderedColumns.some((c) => c.fixed);

  /** 渲染列设置下拉 */
  const settingsPanel =
    settingsKey !== undefined ? (
      <Dropdown
        trigger={
          <button type="button" className="ax-table__settings" aria-label="列设置">
            <Icon name="down" size="sm" aria-hidden="true" />
            列设置
          </button>
        }
        items={orderedColumns.map((c) => ({ key: c.key, label: c.title }))}
        onSelect={(key) => {
          const nextHidden = settings.hidden.includes(key)
            ? settings.hidden.filter((k) => k !== key)
            : [...settings.hidden, key];
          const next = { ...settings, hidden: nextHidden };
          setSettings(next);
          onSettingsChange?.(`列「${columns.find((c) => c.key === key)?.title ?? key}」已${nextHidden.includes(key) ? "隐藏" : "显示"}`);
        }}
      />
    ) : null;

  return (
    <div className={cx("ax-table-wrap", className)}>
      {settingsPanel && <div className="ax-table__toolbar">{settingsPanel}</div>}
      <div
        className="ax-table__scroll"
        onScroll={(event) => {
          if (!virtual) return;
          setScrollTop(event.currentTarget.scrollTop);
          setViewportH(event.currentTarget.clientHeight);
        }}
      >
        <table
          className={cx("ax-table", `ax-table--${size}`, {
            "ax-table--virtual": virtual,
            "ax-table--fixed": hasFixed,
          })}
        >
          <thead>
            <tr>
              {selectable && (
                <th scope="col" className="ax-table__check-cell ax-table__check-cell--fixed" aria-label="全选">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={someSelected ? "mixed" : allSelected}
                    aria-label="全选"
                    className={cx("ax-table__check", {
                      "ax-table__check--on": allSelected,
                      "ax-table__check--half": someSelected,
                    })}
                    onClick={toggleAll}
                  />
                </th>
              )}
              {orderedColumns.map((column) => {
                const fixedStyle =
                  column.fixed === "left"
                    ? { left: `var(--table-check-w)` }
                    : column.fixed === "right"
                      ? { right: 0 }
                      : undefined;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={ariaSort(column.key)}
                    className={cx("ax-table__th", {
                      "ax-table__th--sortable": Boolean(column.sorter),
                      "ax-table__th--right": column.align === "right",
                      "ax-table__th--fixed": Boolean(column.fixed),
                      "ax-table__th--fixed-left": column.fixed === "left",
                      "ax-table__th--fixed-right": column.fixed === "right",
                    })}
                    style={fixedStyle}
                  >
                    {column.sorter ? (
                      <button type="button" className="ax-table__sort" onClick={() => toggleSort(column)}>
                        {column.title}
                        <span aria-hidden="true" className={cx("ax-table__arrows", { "ax-table__arrows--on": sortKey === column.key })}>
                          ↕
                        </span>
                      </button>
                    ) : (
                      column.title
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={orderedColumns.length + (selectable ? 1 : 0)}>
                  <Skeleton lines={3} />
                </td>
              </tr>
            ) : flatRows.length === 0 ? (
              // 空态保留表头
              <tr className="ax-table__empty-row">
                <td colSpan={orderedColumns.length + (selectable ? 1 : 0)} className="ax-table__empty">
                  {emptyText}
                </td>
              </tr>
            ) : (
              <>
                {virtual && start > 0 && (
                  <tr aria-hidden="true" style={{ height: start * rowH }}>
                    <td colSpan={orderedColumns.length + (selectable ? 1 : 0)} />
                  </tr>
                )}
                {visibleRows.map(({ row, depth, hasChildren, expanded: rowExpanded }) => {
                  const key = rowKey(row);
                  return (
                    <tr key={key} className="ax-table__row">
                      {selectable && (
                        <td className="ax-table__check-cell">
                          {row.children?.length ? (
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={(() => {
                                const subs: string[] = [];
                                const walk = (r: TableRowData) => {
                                  if (r.children?.length) r.children.forEach(walk);
                                  else subs.push(rowKey(r));
                                };
                                walk(row);
                                const n = subs.filter((k) => selected.has(k)).length;
                                return n === 0 ? false : n === subs.length ? true : "mixed";
                              })()}
                              aria-label={`选择 ${String(row.title ?? key)}`}
                              className="ax-table__check"
                              onClick={() => toggleRow(row)}
                            />
                          ) : (
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={selected.has(key)}
                              aria-label={`选择 ${String(row.title ?? key)}`}
                              className={cx("ax-table__check", { "ax-table__check--on": selected.has(key) })}
                              onClick={() => toggleRow(row)}
                            />
                          )}
                        </td>
                      )}
                      {orderedColumns.map((column, colIndex) => (
                        <td
                          key={column.key}
                          className={cx("ax-table__td", {
                            "ax-table__td--right": column.align === "right",
                            "ax-table__td--fixed": Boolean(column.fixed),
                            "ax-table__td--fixed-left": column.fixed === "left",
                            "ax-table__td--fixed-right": column.fixed === "right",
                          })}
                          style={
                            column.fixed === "left"
                              ? { left: `calc(var(--check-size) + var(--space-sm) * ${colIndex})` }
                              : undefined
                          }
                        >
                          {colIndex === 0 && (
                            <span style={{ display: "inline-block", width: INDENT * depth }} aria-hidden="true" />
                          )}
                          {colIndex === 0 && hasChildren ? (
                            <button
                              type="button"
                              className="ax-table__expand"
                              aria-expanded={rowExpanded}
                              aria-label={rowExpanded ? `收起 ${String(row.title ?? key)}` : `展开 ${String(row.title ?? key)}`}
                              onClick={() => toggleExpand(key)}
                            >
                              <Icon name="right" size="sm" aria-hidden="true" />
                            </button>
                          ) : null}
                          <span className={cx({ "ax-table__num": column.align === "right" })}>
                            {String(row[column.key] ?? "")}
                          </span>
                        </td>
                      ))}
                    </tr>
                  );
                })}
                {virtual && end < flatRows.length && (
                  <tr aria-hidden="true" style={{ height: (flatRows.length - end) * rowH }}>
                    <td colSpan={orderedColumns.length + (selectable ? 1 : 0)} />
                  </tr>
                )}
              </>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
