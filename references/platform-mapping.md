# 平台映射规则

token 名称在所有平台保持一致（`color.bg`、`size.control-md`、`space.md`…），映射时只改承载形式，不改名、不新增、不放宽。源文件：`tokens/design-tokens.json`（W3C Design Tokens 格式，`light` / `dark` 两个模式组）。

## 通用规则

| 规则 | 要求 |
|---|---|
| 命名 | token 名即跨平台 ID：kebab-case 语义名，禁止平台化改名（如 `--ax-bg-color`） |
| 取值 | 只能从 token 表取值；实现层出现的字面色值 / 字号 / 间距视为违规 |
| 模式 | 浅 / 深是同一组名字的两套值；切换只换值 |
| 降级 | 平台缺失某能力（如无焦点环概念）时记录映射策略，不静默丢弃 |

## Web（CSS 自定义属性）

- `--color-bg: …` 直接对应 `color.bg`；深色用 `[data-theme="dark"]` 重声明同名变量。
- 尺寸/间距/字号同理：`--space-md`、`--size-control-md`、`--text-md`。
- z-index 用语义变量，不写魔法数字。

## React / Vue / Svelte（样式方案无关）

- 组件 props 命名对齐 token 语义：`variant`、`size: 'sm'|'md'|'lg'`、`tone: 'default'|'danger'|'warning'|'success'`。
- 主题通过 Provider / CSS 变量注入，组件内不 import 具体色值。
- 预览站 `theme.css` 仅作视觉参照；交互实现（焦点、键盘、浮层）按 `references/implementation.md` 范式重写。

## Tailwind

- 在 `theme` 配置中把 token 值挂到对应槽位（`colors.bg`、`spacing.md`、`fontSize.md`…），保留语义名；组件类名通过 config 引用，不散落硬编码值。
- 深色用 `darkMode: ['class', '[data-theme="dark"]']` 对齐同名变量方案。

## iOS（SwiftUI）

| token 组 | SwiftUI 映射 |
|---|---|
| `color.*` | `Asset Catalog` 颜色集（Any/Dark 两观感同名）或 `Color(light:dark:)` 扩展 |
| `typography.*` | 自定义 `Font` 扩展：`.axText(size:weight:leading:)`，用固定 pt 值并支持 Dynamic Type 缩放 |
| `space.*` / `size.*` | `CGFloat` 常量枚举（`AxSpace.md`、`AxControl.md`） |
| `radius.*` / `border-width.*` | 同上常量；0 圆角风格即 `.cornerRadius(0)` |
| `motion.*` | `Animation.easeInOut(duration:)`；尊重「减弱动态效果」设置 |
| 深色 | 依赖系统 `colorScheme`；语义色用颜色集自动切换，无需手动 if |

## Android（Compose）

| token 组 | Compose 映射 |
|---|---|
| `color.*` | 自定义 `ColorScheme`（`MaterialTheme` 复制 or 自建 `AxTheme`），`lightColors/darkColors` 同名参数 |
| `typography.*` | `TextStyle` 常量集，sp 并支持系统字体缩放 |
| `space.*` / `size.*` | `Dp` 常量对象 |
| `motion.*` | `tween(durationMillis)`；尊重系统「移除动画」 |
| 深色 | `isSystemInDarkTheme()` 切换同一套语义名 |

## 触觉与声音反馈（移动端）

| 交互 | iOS（UIImpactFeedbackGenerator） | Android（HapticFeedback） |
|---|---|---|
| 选择/切换成功 | light impact | LongPressPress（轻） |
| 关键操作确认（提交、保存） | medium impact | VirtualKey |
| 警告与错误 | notification(.warning) | Reject |
| 成功提示 | notification(.success) | Confirm |
| 拖拽抓起/放下 | rigid impact | SegmentTick |

- 触觉只作为第二信号，不替代视觉状态；reduced-motion 与触觉偏好关闭时静默。
- 默认关闭声音反馈；开启时只用于关键确认，音量跟随系统。

## 跨端一致性验收

- 同一页面在两端逐 token 对比：色值、字号、间距、圆角、控件高度必须一致。
- 平台原生控件（系统日期选择器等）允许保留原生形态，但触发器与外围尺寸必须走 token。
