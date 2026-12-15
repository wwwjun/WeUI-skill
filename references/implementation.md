# 实现指南

面向 AI：把 `styles/<风格>/style.md` 的取值 + `references/components.md` 的契约，落成一套风格一致的组件库。本文件约定实现形态，保证不同会话产出可拼装。

## 1. 命名约定

| 对象 | 约定 | 示例 |
|---|---|---|
| CSS 类名 | `ax-` 前缀 + BEM：块 `ax-button`、元素 `ax-button__icon`、修饰 `ax-button--danger`、状态 `is-open` / `is-disabled` | `ax-modal__panel` |
| 组件名 | PascalCase，与契约表同名 | `Modal`、`Popconfirm` |
| props / 参数 | 语义对齐 token：`size: sm|md|lg`、`variant`、`tone: default|danger|warning|success`、`open` / `onOpenChange` | — |
| 事件 | `on` 前缀 + 现在时/过去时分对：`onChange` / `onClose` | — |
| aria | 值必须与契约一致（`aria-haspopup="listbox"` 等），不得省略 | — |
| token 引用 | 样式一律引用语义 token（CSS 变量 / 主题对象），禁止字面色值、字号、魔法 z-index | `var(--space-md)` |

## 2. 文件组织

```
components/
  Button/          # 每组件一目录
    Button.vue|.tsx|.swift
    button.css|.styles.ts     # 样式与组件同放
  _tokens.css      # token 映射（浅/深），全库唯一来源
  _overlay.ts      # 浮层定位、焦点锁定、滚动锁定等共享逻辑
  index            # 统一出口
```

- 共享逻辑（浮层、焦点、滚动锁）只写一份，多组件复用；禁止各组件自行实现。
- 样式按组件拆分，禁止全库单文件堆砌（预览站 `theme.css` 是演示聚合，勿照抄组织方式）。

## 3. 参考实现范式

### 3.1 浮层（Select listbox / Dropdown / Popover / DatePicker 通用）

```js
// 职责：定位 + 翻转 + 碰撞收边；调用方只给锚元素与内容
function positionOverlay(anchor, overlay, { placement = "bottom-start", gap = 4 } = {}) {
  // 1. 先渲染（visibility:hidden）量尺寸，再定位，避免闪烁
  // 2. 首选 placement；端部空间不足则翻转到对侧（bottom↔top, left↔right）
  // 3. 翻转后仍放不下：贴边收齐（clamp 到视口内边距 8px）
  // 4. 窗口 resize / 锚移动时重算；目标框架有 popper 类库可直接替换
}
```

- 关闭路径三件套：Esc、外部点击（含锚点）、显式关闭按钮（有则必接）。
- 打开：`aria-expanded=true`；关闭后焦点回触发器。

### 3.2 焦点锁定（Modal / Drawer 通用）

```js
// 打开时：记录触发器 → 锁 Tab 在面板内 → 关闭回焦
function trapFocus(panel) {
  const sel = 'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])';
  // Tab 到末尾回第一个、Shift+Tab 到开头回最后一个
}
// 面板挂载时聚焦第一个可聚焦元素或面板本身；Esc 关闭；body 加滚动锁（补偿滚动条宽度）
```

### 3.3 键盘漫游（Menu / Tabs / Tree / Rate 通用）

```js
// roving tabindex：容器监听方向键，移动 [tabindex="0"]，其余 -1
// Home / End 到首尾；Esc 关闭并回焦点；可搜索型（Menu）支持首字母跳转
```

### 3.4 反馈生命周期（Toast / Notification / Tooltip 通用）

- Toast：进入 → 停留（默认 4s，悬停暂停）→ 退出；`role="status"`；同屏 ≤ 3 条，超出排队。
- Tooltip：hover/focus 延迟 300ms 显示，离开即隐藏；触屏长按或改用 Popconfirm，不得作为唯一路径。
- 所有定时动画尊重 `prefers-reduced-motion`：跳过位移/缩放，保留出现与消失。

## 4. 状态实现矩阵

每个可交互组件按下表落地，缺一视为不完整：

| 状态 | 实现方式 |
|---|---|
| hover | CSS `:hover`（触屏无效是预期，不靠它传达关键信息） |
| active | CSS `:active` 或按下态 class |
| focus-visible | `:focus-visible`；禁 `outline: none` 无替代 |
| disabled | 原生 `disabled` / `aria-disabled`；禁用态不响应 hover/active |
| selected | `aria-selected` / `aria-pressed` / `aria-current` 按契约 |
| expanded | `aria-expanded` + `aria-controls` |
| error | `aria-invalid` + `aria-describedby` 指向错误文案 |
| loading | `aria-busy`；按钮保留宽度（换文案或叠加 spinner） |

## 5. 从规范到代码的流程

1. 读 `styles/<风格>/style.md` 全文 → 得到 token 值与组件取值。
2. 读 `references/components.md` 对应组件行 → 得到结构与键盘底线。
3. 按 §1–§4 落地；目标框架的具体映射查 `references/platform-mapping.md`。
4. 用 `references/a11y-checklist.json` 对实现做逐项断言（尺寸、aria、键盘路径）。
5. 视觉比对可开预览站对照；预览 demo 的交互实现仅作行为参照，不是代码模板。
