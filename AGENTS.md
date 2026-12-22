# AGENTS.md · UI 设计规范技能包（weui-skill）

本仓库是一个「UI 设计规范」技能包。根目录 `SKILL.md` 是标准 Skill 入口（Claude Code / Trae 原生识别）；读本文件的 Agent（Codex / Cursor / WorkBuddy 等）按以下同一套约定使用，两者内容一致。

## 任务路由

| 任务 | 必读 | 按需 |
|---|---|---|
| 生成一个页面 / 落地页 | `styles/<风格>/style.md` | `references/foundations.md` 响应式小节、`references/patterns.md` |
| 实现某个组件 | `style.md` 对应行 + `references/components.md` 对应行 | `references/implementation.md`、`references/platform-mapping.md` |
| 从零搭组件库 | `style.md` + `components.md` 全文 + `implementation.md` | `references/a11y-checklist.json` 验收 |
| 跨端（iOS/Android） | `style.md` + `platform-mapping.md` | `components.md` 平台差异备忘 |
| 深色模式接入 | `style.md` Token 表 | `foundations.md` 深色模式 |

## 硬性约定

1. 风格唯一入口是 `styles/<风格>/style.md`（token 浅/深、规则、58 类组件取值全在内），读完即可生成页面；`references/` 按需再读，不要预先全读。
2. 现有风格：`minimal`（极简主义）、`song-aesthetic`（宋代美学）。
3. 产出只引用语义 token 名（`color.action`、`space.md`），不写字面色值、零散字号、魔法 z-index。
4. 深浅模式只换 token 值，不改布局、间距、字号、组件结构。
5. 底线：正文对比度 ≥ 4.5:1；焦点环 2px + 2px 偏移；点击区 ≥ 44；五态齐全（default / hover / active / focus-visible / disabled）且不只靠颜色区分。

## 校验

改动规范文件或产出组件库后运行（Node ≥ 18，零依赖）：

```bash
node scripts/verify.mjs        # 或 npx weui-skill verify
```

必须 0 errors 才算通过。扩展方式（新增风格 / 组件增废）见 `SKILL.md`。
