---
name: weui-skill
description: 平台中立的 UI 规范与多风格主题包。每个风格一个自包含文件（token、规则、58 类组件取值全在内），另附共享地基、组件契约、实现指南、平台映射与机器可读验收清单。当用户要求制定/落地 UI 规范、设计系统、design tokens、组件契约，构建组件库（任意框架），或需要宋代美学与极简风格时使用。
---

# UI 规范与多风格主题包

不绑定框架。规范只写可判定的规则与数值；换风格只换数值，不新增 token 名称，不放宽结构与无障碍底线。

## 目录

| 路径 | 内容 |
|---|---|
| `styles/<风格>/style.md` | **唯一入口，自包含**：token（浅/深）、风格规则、尺寸阶梯、状态映射、58 类组件取值、验收 |
| `styles/<风格>/preview/` | 预览：`index` 规范首页 / `components` 58 组件+侧栏 / `templates` 页面模板 / `showcase` 作品 / `list` / `form` / `article`；`theme.css` + `theme.js`，深浅按钮切换 |
| `references/foundations.md` | 可选：栅格、排版、层级、响应式、数据格式、文案、国际化等风格无关细则 |
| `references/components.md` | 可选：58 类组件的结构、状态、键盘、无障碍底线 |
| `references/patterns.md` | 可选：八类页面级交互模式（搜索筛选、列表–详情、批量操作、增删改、行内编辑、拖拽、加载策略、乐观更新） |
| `references/implementation.md` | 可选：命名约定、文件组织、参考实现范式（AI 生成组件库时读） |
| `references/platform-mapping.md` | 可选：token 到 Web / iOS / Android / Tailwind 的映射规则 |
| `tokens/design-tokens.json` | 可选：中性基准值（W3C 格式，light/dark），仅供构建导出，生成页面时不必读 |
| 参考实现 | 独立仓库 [WeUI-react](https://github.com/wwwjun/WeUI-react)（不在本仓库内）：按本规范落地的 React 组件库 `@weui-skill/react`，宋代美学风格 68 个导出组件覆盖全部 58 类契约，尚未发布到 npm |

现有风格：`minimal`（极简主义）、`song-aesthetic`（宋代美学）。

## 使用方式

1. 只读 `styles/<风格>/style.md`，其中已含生成页面所需的全部数值与规则。
2. 需要更细的交互底线（键盘顺序、aria、错误处理）时再查 `references/components.md`；列表 / 批量 / 拖拽类页面交互可查 `references/patterns.md`；需要栅格、国际化等细项时查 `references/foundations.md`。不要预先全读。
3. 输出的页面只引用语义 token 名，不写字面色值、零散字号与魔法 z-index。
4. 深浅同页切换：只换 token 值，不改结构、间距、字号、动效。

## 任务 → 必读路由

| 任务 | 必读 | 按需 |
|---|---|---|
| 生成一个页面 / 落地页 | 该风格 `style.md` | foundations 响应式小节 |
| 实现某个组件（目标框架） | `style.md` 对应行 + `components.md` 对应行 | `implementation.md` 范式、`platform-mapping.md`；目标框架是 React 且风格为宋代美学时，先看 独立仓库 [WeUI-react](https://github.com/wwwjun/WeUI-react) 里有没有现成组件 |
| 在 React 项目里使用现成组件（宋代美学） | 根目录 `README.md`「React 组件库」一节 | 需要新增组件时：`style.md` 对应行 + `implementation.md` |
| 从零搭组件库 | `style.md` + `components.md` 全文 + `implementation.md` | `a11y-checklist.json` 验收 |
| 跨端（iOS/Android）实现 | `style.md` + `platform-mapping.md` | `components.md` 平台差异备忘 |
| 深色模式接入 | `style.md` Token 表 | foundations 深色模式 |
| 校验产出 | `scripts/verify.mjs`（`node scripts/verify.mjs`，零依赖 Node ≥ 18；组件样式校验已迁至 WeUI-react 仓库（scripts/verify-css.mjs）） | `a11y-checklist.json` |

## 不可让位的底线

- 正文对比度 ≥ 4.5:1；大字与图形 ≥ 3:1；焦点环与相邻背景 ≥ 3:1。
- 2px 焦点环 + 2px 偏移，任何底色可见。
- 点击区 ≥ 44，视觉高度可更小。
- 控件三档 32 / 40 / 48，同一表单或工具条不混档。
- 状态齐全（default / hover / active / focus-visible / disabled），且不只靠颜色区分。

## 新增风格

1. 复制 `styles/minimal/style.md` 为 `styles/<新风格>/style.md`，只改其中数值与规则，保持结构不变；文件头部更新版本号与变更记录。
2. 在预览目录放 `theme.css` + `theme.js`，用同一组 token 名映射新值，验证 320 / 768 / 1280 三档与深浅对比度。
3. 不得新增 token 名称；不得放宽 `references/` 中的状态、点击区与键盘契约。

**新增风格 checklist**（完成逐项勾选）：

- [ ] `style.md`：Token 表 19 色浅/深齐全、58 组件行齐全、头部版本与变更记录
- [ ] `preview/theme.css`：`:root` 与 `[data-theme="dark"]` 19 变量齐全、无 `box-shadow` 字面阴影（除非 style.md 声明 elevation 有效）
- [ ] `preview/index.html`：规范首页（色板/字号/间距/尺寸/规则/入口）
- [ ] `preview/components.html`：左侧折叠分组 58 链接 ↔ 58 个 `<section id>` 一一对应
- [ ] `preview/templates.html`：五个页面模板（仪表盘/列表/详情/设置/空态）
- [ ] `preview/showcase.html` + 统一导航（含模板） + 主题开关（Switch 形态、滑钮内图标）
- [ ] 运行 `node scripts/verify.mjs` 零错误
- [ ] 浏览器抽测：深浅切换、320/768/1280 无横向溢出、控制台无错
- [ ] 更新本文件目录表与「现有风格」行

## 组件增废流程

- **新增组件**：先确认 `references/components.md` 无既有组件可覆盖 → 提案（结构/状态/键盘三条底线）→ 共享契约加行 → 各风格 style.md 加取值行 → 两包预览页加节与侧栏 → `verify.mjs` 通过。
- **废弃组件**：契约行与取值行标记 `（deprecated → 用 Xxx）`；预览节保留并标注；两个版本周期后再移除。
- **修改契约**：共享契约只改底线与结构；数值改动落在各风格 style.md；变更写入该风格变更记录。
