import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Table, type TableColumn, type TableRowData } from "./Table";

const columns: TableColumn[] = [
  { key: "title", title: "画作" },
  { key: "author", title: "作者" },
  { key: "year", title: "年份", align: "right", sorter: (a, b) => Number(a.year) - Number(b.year) },
];

const rows: TableRowData[] = [
  { key: "r1", title: "溪山行旅", author: "范宽", year: 1000 },
  { key: "r2", title: "早春图", author: "郭熙", year: 1072 },
  { key: "r3", title: "千里江山", author: "王希孟", year: 1113 },
];

describe("Table", () => {
  beforeEach(() => localStorage.clear());

  it("基础渲染：表头大写类、行数、数字列右对齐等宽", () => {
    render(<Table columns={columns} data={rows} />);
    expect(screen.getByRole("columnheader", { name: "画作" })).toBeInTheDocument();
    expect(screen.getAllByRole("row")).toHaveLength(4); // 表头 + 3 行
    const yearCell = screen.getAllByRole("cell")[2]!;
    expect(yearCell).toHaveClass("ax-table__td--right");
    expect(yearCell.querySelector(".ax-table__num")).toBeInTheDocument();
  });

  it("可排序：点击切换升 / 降 / 不排，aria-sort 同步", async () => {
    render(<Table columns={columns} data={rows} />);
    const sortBtn = screen.getByRole("button", { name: /年份/ });
    const yearTh = sortBtn.closest("th")!;
    expect(yearTh).not.toHaveAttribute("aria-sort");
    await userEvent.click(sortBtn);
    expect(yearTh).toHaveAttribute("aria-sort", "ascending");
    let titles = screen.getAllByRole("row").slice(1).map((r) => r.textContent);
    expect(titles[0]).toContain("溪山行旅");
    await userEvent.click(sortBtn);
    expect(yearTh).toHaveAttribute("aria-sort", "descending");
    titles = screen.getAllByRole("row").slice(1).map((r) => r.textContent);
    expect(titles[0]).toContain("千里江山");
    await userEvent.click(sortBtn);
    expect(yearTh).not.toHaveAttribute("aria-sort");
  });

  it("行选择：全选半选联动", async () => {
    const onChange = vi.fn();
    render(<Table columns={columns} data={rows} selectable onSelectedKeysChange={onChange} />);
    const head = screen.getByRole("checkbox", { name: "全选" });
    expect(head).toHaveAttribute("aria-checked", "false");
    await userEvent.click(screen.getByRole("checkbox", { name: "选择 溪山行旅" }));
    expect(head).toHaveAttribute("aria-checked", "mixed");
    await userEvent.click(screen.getByRole("checkbox", { name: "选择 早春图" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "选择 千里江山" }));
    expect(head).toHaveAttribute("aria-checked", "true");
    expect(onChange).toHaveBeenLastCalledWith(["r1", "r2", "r3"]);
    // 取消全选
    await userEvent.click(head);
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("空态保留表头；loading 渲染骨架", () => {
    const { rerender } = render(<Table columns={columns} data={[]} />);
    expect(screen.getByRole("columnheader", { name: "画作" })).toBeInTheDocument();
    expect(screen.getByText("暂无数据")).toBeInTheDocument();
    rerender(<Table columns={columns} data={rows} loading />);
    expect(document.querySelector(".ax-skeleton")).not.toBeNull();
  });

  it("树数据：展开行 aria-expanded，缩进 24/层", async () => {
    const treeRows: TableRowData[] = [
      { key: "song", title: "宋代", author: "—", year: 0, children: [{ key: "fan", title: "范宽卷", author: "范宽", year: 1000 }] },
    ];
    render(<Table columns={columns} data={treeRows} />);
    expect(screen.queryByText("范宽卷")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "展开 宋代" }));
    expect(screen.getByText("范宽卷")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "收起 宋代" })).toHaveAttribute("aria-expanded", "true");
    // 子行首格有 24px 缩进占位
    const fanRow = screen.getAllByRole("row").find((r) => r.textContent?.includes("范宽卷"))!;
    expect(fanRow.querySelector<HTMLElement>("span[aria-hidden='true']")?.style.width).toBe("24px");
  });

  it("树数据行选择父子联动", async () => {
    const onChange = vi.fn();
    const treeRows: TableRowData[] = [
      { key: "song", title: "宋代", author: "—", year: 0, children: [{ key: "fan", title: "范宽卷", author: "范宽", year: 1000 }] },
    ];
    render(<Table columns={columns} data={treeRows} selectable onSelectedKeysChange={onChange} />);
    // 勾父级 → 子级全选
    await userEvent.click(screen.getByRole("checkbox", { name: "选择 宋代" }));
    expect(onChange).toHaveBeenLastCalledWith(["fan"]);
  });

  it("行数 > 100 启用虚拟滚动：只渲染窗口行 + 占位行", () => {
    const big: TableRowData[] = Array.from({ length: 120 }, (_, i) => ({
      key: `k${i}`,
      title: `卷 ${i}`,
      author: "佚名",
      year: i,
    }));
    render(<Table columns={columns} data={big} />);
    // 占位行在首尾（aria-hidden），可见数据行远小于 120
    const dataRows = screen.getAllByRole("row").filter((r) => !r.hasAttribute("aria-hidden"));
    expect(dataRows.length).toBeLessThan(120);
    expect(dataRows.length).toBeGreaterThan(10);
    // 首行可见
    expect(screen.getByText("卷 0")).toBeInTheDocument();
  });

  it("列设置：隐藏持久化 + 变更提示", async () => {
    const onSettings = vi.fn();
    render(<Table columns={columns} data={rows} settingsKey="test-table" onSettingsChange={onSettings} />);
    await userEvent.click(screen.getByRole("button", { name: "列设置" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "作者" }));
    expect(onSettings).toHaveBeenCalledWith("列「作者」已隐藏");
    expect(screen.queryByRole("columnheader", { name: "作者" })).toBeNull();
    expect(JSON.parse(localStorage.getItem("ax-table:test-table")!).hidden).toEqual(["author"]);
    // 重新挂载恢复隐藏
    render(<Table columns={columns} data={rows} settingsKey="test-table" />);
    expect(screen.queryByRole("columnheader", { name: "作者" })).toBeNull();
  });

  it("固定列表头/单元格带 sticky 类与分隔线", () => {
    const fixedCols: TableColumn[] = [
      { key: "title", title: "画作", fixed: "left" },
      { key: "author", title: "作者" },
      { key: "year", title: "年份", align: "right", fixed: "right" },
    ];
    render(<Table columns={fixedCols} data={rows} />);
    expect(screen.getByRole("columnheader", { name: "画作" })).toHaveClass("ax-table__th--fixed-left");
    expect(screen.getByRole("columnheader", { name: "年份" })).toHaveClass("ax-table__th--fixed-right");
    const firstCell = screen.getAllByRole("row")[1]!.querySelector(".ax-table__td--fixed-left")!;
    expect(firstCell).toBeInTheDocument();
  });
});
