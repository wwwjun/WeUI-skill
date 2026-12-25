# WeUI-skill · 平台中立的 UI 设计规范

> **58 类组件契约 × 2 套自包含风格包 × 机器可读验收清单**。
> 为「让 AI 生成规范、可落地、无障碍达标的界面」而设计，不绑定任何技术框架。

**在线预览站**：<https://wwwjun.github.io/WeUI-skill/>（极简 `/minimal/` · 宋代美学 `/song-aesthetic/`）

## 这是什么

一套可以直接投喂给 AI 的 UI 设计规范。它的特点是：

- **平台中立**：规范只写可判定的规则与数值，Web / iOS / Android / React / Vue 均可实现。 token 到各端的映射见 [`references/platform-mapping.md`](references/platform-mapping.md)。
- **单文件自包含**：每个风格包只有一个入口文件 `styles/<风格>/style.md`，token（浅/深）、规则、尺寸阶梯、58 类组件取值全在内——AI 读完这一个文件即可生成页面，省 token、不易漏读。
- **换风格只换数值**：两套风格共用同一组语义 token 名称与组件契约，切换风格不新增 token、不放宽结构与无障碍底线。
- **机器可验收**：`scripts/verify.mjs` 自动校验 token 一致性、WCAG 对比度、组件齐全度；`references/a11y-checklist.json` 提供逐项断言清单。
- **已有参考实现**：[WeUI-react](https://github.com/wwwjun/WeUI-react)（独立仓库）是按本规范落地的 React 组件库（目前为宋代美学，68 个导出组件），既可直接用于 React 项目，也可作为其他框架实现时的对照。

## 目录结构

```
WeUI-skill/
├── SKILL.md                        # Skill 入口（Claude Code / Trae 原生识别）
├── AGENTS.md                       # Codex / Cursor / WorkBuddy 等的兼容入口
├── package.json + bin/weui-skill.mjs # npm 包与 CLI（npx weui-skill）
├── styles/
│   ├── minimal/                    # 极简主义 Minimal（黑白灰 + 单一状态色，0 圆角无阴影）
│   │   ├── style.md                # ★ 唯一入口，自包含
│   │   └── preview/                # 预览站：index / components / templates / showcase / list / form / article
│   └── song-aesthetic/             # 宋代美学 Song Aesthetic（米白纸底 + 釉色一点 + 极浅纸影）
│       ├── style.md                # ★ 唯一入口，自包含
│       └── preview/
├── references/                     # 可选深读，按需查，不要预先全读
│   ├── foundations.md              # 地基：栅格、排版、层级、响应式、文案、深色模式、图表
│   ├── components.md               # 58 类组件的结构、状态、键盘、无障碍底线
│   ├── patterns.md                 # 八类页面级交互模式（搜索筛选/批量/拖拽/加载等）
│   ├── implementation.md           # 命名约定、文件组织、参考实现范式（浮层/焦点锁/键盘漫游）
│   ├── platform-mapping.md         # token → Web / iOS / Android / Tailwind 映射 + 移动触觉反馈
│   └── a11y-checklist.json         # 机器可读验收断言清单
├── tokens/design-tokens.json       # 中性基准值（W3C Design Tokens 格式），仅供构建导出
└── scripts/verify.mjs              # 全量校验脚本（Node ≥ 18，零依赖）
```

## 快速开始

### 方式一：npx 一键安装（推荐）

```bash
npx weui-skill init --tool claude            # 装到当前项目 .claude/skills/
npx weui-skill init --tool claude --global   # 装到用户全局
```

支持 `--tool claude | trae | codex | cursor | workbuddy | generic`：

| 工具 | 安装位置 | 说明 |
|---|---|---|
| Claude Code | `.claude/skills/weui-skill/` | 原生识别 SKILL.md |
| Trae | `.trae/skills/weui-skill/` | 原生识别 SKILL.md |
| Codex | `.agents/skills/` + 项目根 `AGENTS.md` 注入指引 | 读 AGENTS.md 约定 |
| Cursor | `.cursor/skills/` + `.cursor/rules/weui-skill.mdc` | 规则文件 + 技能 |
| WorkBuddy / 通用 | `--global` 装到 `~/.workbuddy/skills/`（原生 SKILL.md）；项目级装到 `.agents/skills/` + `AGENTS.md` 注入指引 | |

安装后，直接用自然语言下任务即可，例如：

```
用极简风格生成一个用户管理后台的列表页，包含搜索、批量删除、分页
```

```
按宋代美学风格做这个产品的官网落地页
```

AI 会按 `SKILL.md` 中的「任务 → 必读路由」自动只读需要的文件。

### 方式二：手动安装 Skill

本仓库遵循 Agent Skill 约定（根目录含 `SKILL.md`），也可以直接克隆放进对应目录：

- **Claude Code**：`~/.claude/skills/weui-skill/`（全局）或项目 `.claude/skills/`。
- **Trae**：技能目录，或项目 `.trae/skills/`。
- **Codex / Cursor / WorkBuddy**：参考根目录 `AGENTS.md` 的使用指引。

### 方式三：不装 Skill，直接用

没有 Skill 机制的工具也没关系——把两份文件给 AI 即可：

1. 必给：`styles/<风格>/style.md`（含全部数值与规则）。
2. 按需给：`references/components.md`（键盘 / aria 底线）、`references/patterns.md`（列表与批量交互）、`references/foundations.md`（栅格与响应式）。

### 人类浏览：预览站

线上已部署：**<https://wwwjun.github.io/WeUI-skill/>**（推送 main 自动更新）。本地起服预览：

每个风格包带一个零依赖的静态预览站（深浅切换、组件示例、页面模板）：

```bash
cd styles/minimal/preview && python3 -m http.server 8000
# 打开 http://localhost:8000
```

- `index.html` 规范首页 · `components.html` 58 组件 + 侧栏 · `templates.html` 五个页面模板（仪表盘 / 列表 / 详情 / 设置 / 空态）· `showcase.html` 作品。

## 两套风格

| | 极简主义 Minimal | 宋代美学 Song Aesthetic |
|---|---|---|
| 一句话 | 结构即装饰：黑白灰 + 单一状态色 | 克制留白：米白纸底 + 釉色一点 |
| 圆角 / 阴影 | 0 圆角、无阴影 | 0 圆角、极浅纸影 elevation |
| 点缀色 | danger 红仅作状态 | 青瓷绿（`action`） |
| 适用 | 工具类产品、编辑器、后台、作品集 | 品牌站、文化内容、阅读与营销长页 |
| 不适用 | 氛围型营销页、儿童产品 | 高密度后台、强警示操作台 |

## React 组件库（独立仓库）

React 组件库 `@weui-skill/react` 已迁至独立仓库 **[WeUI-react](https://github.com/wwwjun/WeUI-react)**：

- 68 个导出组件，覆盖本规范 58 类组件契约的全部 58 类；目前实现宋代美学风格，尚未发布到 npm。
- 主题 token 源固化为该仓库 `tokens/<风格>/theme.css`（固化自本仓库 `styles/<风格>/preview/theme.css`）；本仓库 token 升级后需同步该文件并重新生成主题。
- 用法、约定与开发命令见该仓库 README.md。

## 生成页面时的硬性约定

无论用哪种方式接入，产出都必须满足（AI 会自动执行，人工复核可对照）：

1. 只引用语义 token 名（`color.action`、`space.md`），**不写字面色值、零散字号、魔法 z-index**。
2. 深浅模式只换 token 值，布局、间距、字号、组件结构一律不变。
3. 正文对比度 ≥ 4.5:1；焦点环 2px + 2px 偏移；点击区 ≥ 44。
4. 五态齐全：default / hover / active / focus-visible / disabled，且不只靠颜色区分状态。

## 校验

```bash
node scripts/verify.mjs        # 仓库内；或等价的 npx weui-skill verify
# 校验各风格包：token 表 ↔ CSS 变量一致、WCAG 对比度（浅/深 8 组合×2 包）、
# 58 组件行齐全、组件页锚点齐全、阴影规则合规
# 输出：0 errors, 0 warnings 即通过
```

自定义风格或改 token 后请跑一次；组件实现完成后用 `references/a11y-checklist.json` 逐项断言。

组件样式的逐条检查（字面色值 / 阴影 / 字面尺寸、语义层级 z-index、变量定义齐全、样式入口完整）已随组件库迁至 WeUI-react 仓库（`scripts/verify-css.mjs`）。

## 扩展

- **新增风格**：复制 `styles/minimal/style.md`，只改数值与规则、不新增 token 名称，按 `SKILL.md` 中「新增风格 checklist」逐项完成后跑 `node scripts/verify.mjs`。
- **新增 / 废弃组件**：走 `SKILL.md` 中「组件增废流程」（先查契约是否已有组件可覆盖 → 提案三条底线 → 共享契约加行 → 各风格补取值 → 预览页补节）。

## Roadmap

- [x] 平台中立的规范层（token / 契约 / 模式 / 验收）
- [x] 两套自包含风格包 + 预览站
- [x] **React 组件库**：按本规范落地（`@weui-skill/react`，宋代美学，68 个导出组件 / 58 类契约全覆盖），已迁至独立仓库 [WeUI-react](https://github.com/wwwjun/WeUI-react) 继续维护（其待办：极简风格主题、发布到 npm）。
- [ ] 可能的后续：Vue / SwiftUI / Jetpack Compose 映射实现。

## 相关文档

- **预览站**：<https://wwwjun.github.io/WeUI-skill/>
- [`SKILL.md`](SKILL.md) —— Skill 视角的使用说明与任务路由
- [`AGENTS.md`](AGENTS.md) —— Codex / Cursor / WorkBuddy 等工具的兼容入口
- [`styles/minimal/style.md`](styles/minimal/style.md) / [`styles/song-aesthetic/style.md`](styles/song-aesthetic/style.md) —— 两套风格的唯一入口
