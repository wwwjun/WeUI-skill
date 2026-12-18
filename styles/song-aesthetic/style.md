# 宋代美学 Song Aesthetic

> 版本 1.3 · 2026-12-18
> 变更记录：1.3 — 新增 BackTop / FloatButton / Banner 三组件（55→58）、Table 高级能力契约（固定列 / 树数据 / 虚拟滚动 / 列设置持久化）；1.2 — 无障碍修正：浅色 warning 加深至 #8A5E20（4.5:1 达标）、border-strong 浅 #8F8471 / 深 #807868（≥3:1）；1.1 — 单文件化、首页改为规范介绍、55 组件补全与侧栏导航、AntD 对齐（21 组件补充变体）、Tag 总数/hover/禁用、Switch 文字变体、主题开关滑钮内图标；1.0 — 初版。

克制、留白、釉色与墨色。米白底、墨色字、青瓷绿作唯一点缀；标题宋体、正文黑体；层级靠留白与 1px 细线，阴影近乎不可见。适配品牌站、文化内容、阅读与营销长页；不适合高密度后台与强警示操作台。

本文件自包含：token、规则、58 类组件取值全在内，读完即可生成页面。

## Token

颜色（深色为同页切换值，名称不变）：

| Token | 浅色 | 深色 |
|---|---|---|
| bg | #F7F4ED | #15130F |
| surface | #FFFDF8 | #1C1914 |
| surface-muted | #EFE9DE | #25211A |
| text | #2E2C27 | #EDE6D8 |
| text-muted | #6F6A5F | #9C9384 |
| text-inverse | #FBF8F0 | #15130F |
| border | #DCD3C3 | #2F2A22 |
| border-strong | #8F8471 | #807868 |
| action | #43554A | #9DB4A6 |
| action-hover | #38483E | #B0C4B8 |
| action-active | #2F3D34 | #C3D3C9 |
| on-action | #FBF8F0 | #15130F |
| focus-ring | #43554A | #B0C4B8 |
| danger | #9E3B2C | #D27A68 |
| danger-hover | #87301F | #E0917F |
| warning | #8A5E20 | #D2A45C |
| success | #4C6747 | #9CB894 |
| selection | #E4E9E0 | #2E3A32 |
| scrim | #2E2C2766 | #000000A6 |

字体：heading `"Songti SC", "Source Han Serif SC", "Noto Serif SC", serif`；body `"PingFang SC", "Source Han Sans SC", "Noto Sans SC", sans-serif`；mono `"JetBrains Mono", ui-monospace, Menlo, monospace`。小字号（≤14）不排宋体。

| 组 | 值 |
|---|---|
| 字号 | xs 12 / sm 14 / md 16 / lg 18 / xl 22 / 2xl 28，只此 6 档 |
| 行高 | tight 1.35 / normal 1.75 / relaxed 1.9 |
| 字重 | regular 300 / medium 400 / semibold 500（不用 600 以上） |
| 间距 | 4 / 8 / 12 / 20 / 32 / 48 / 72；页面边距 32 |
| 圆角 | sm·md 0（控件）；lg 2px（卡片、浮层）；full 999（头像、单选、开关轨道） |
| 描边 | 一律 1px；2px 仅用于焦点环、Alert 状态竖线、Menu 选中指示线 |
| 控件 | sm 32 / md 40 / lg 48；图标 16 / 20 / 24；点击区 ≥ 44 |
| 阴影 | sm `0 1px 2px #2E2C2708` / md `0 2px 6px #2E2C270A` / lg `0 4px 12px #2E2C270D`；仅浮层用 lg |
| 动效 | fast 220 / base 380 / slow 560ms；ease cubic-bezier(.22,.61,.36,1)；位移 ≤ 8px |
| 层级 | dropdown 100 / sticky 200 / overlay 300 / modal 400 / toast 500 / tooltip 600 |

## 规则

- 强调色（青瓷）只出现在主操作、选中态与焦点环；不铺大面积色块。
- 字重上限 500；标题可降到 300 并略放宽字距。
- 状态：default / hover / active / focus-visible / disabled 五态齐全；可选中加 selected，可输入加 error，可提交加 loading。
- 焦点：2px 实线环 + 2px 偏移，任何底色可见。
- 状态不只靠颜色：至少叠加文字、图形或位置之一。
- 禁止：渐变、玻璃拟态、霓虹、发光、2px 以上描边、高饱和色块、>4px 圆角、纹样与书法笔触作 UI 元素、纹理（需要时仅 ≤4% 不透明度的纸感噪点）。
- 结构变体（竖排文本、超大留白、无边框卡片）需页面级声明，并单独验证 ≤375px 窄屏、表单可用性、表格可读性、焦点顺序。

## 尺寸阶梯与状态

控件三档共用高度，禁止各自定义：

| 档位 | 高度 | 字号 | 横向内边距 | 图标 | 场景 |
|---|---|---|---|---|---|
| sm | 32 | 12 | 12 | 16 | 导航、表格工具条、行内操作 |
| md | 40 | 14 | 20 | 20 | 表单与常规操作（默认） |
| lg | 48 | 16 | 32 | 24 | 首屏主操作、空状态引导 |

| 状态 | 前景 | 背景 | 描边 |
|---|---|---|---|
| 默认 | text | surface / 透明 | border-strong |
| 悬停 | text | surface-muted | border-strong |
| 按下 | text | surface-muted（或 action） | action |
| 选中 | on-action | action | action |
| 危险 | danger | 透明（确认时 danger 填充） | danger |
| 禁用 | text-muted | surface | border |

## 组件

结构与无障碍继承 `references/components.md`；下表只给视觉取值。

| 组件 | 取值 |
|---|---|
| Button | 主操作为青瓷填充 + `on-action` 字；次操作为透明 + 1px 边；文字按钮悬停出下划线；虚线按钮（1px dashed）用于「添加」；危险默认透明 + danger 边，仅最终确认时填充；图标按钮 40px 方形带 `aria-label`；整行按钮仅表单提交与空状态；加载保留原宽 |
| Link | 正文内 1px 下划线；独立链接 1px 底线 + 箭头；不整段染色 |
| Input | 默认下划线形态（1px `border-strong`），容器内（搜索/筛选/工具条）可用 1px 方框；标签在上 12px、字距 0.08em；前置 16px 线描图标；后置计数 `4 / 20` 等宽 12px，超限转 danger；错误 = danger 边 + 12px 文案 |
| Textarea | 最小 3 行，仅纵向拉伸，内边距 12；带计数，超限转错 |
| Select | 下划线触发器 + 16px 线描箭头（展开转 180°）；面板 surface + 1px 边 + 2px 圆角、无投影，项高 32，选中 = action 文字 + 左侧 1px 竖线；多选以弱化标签回显（可移除，末行「+ 添加」，>3 折叠 +N）；自绘不用原生弹层 |
| Checkbox / Radio | 16px 方框 1px 边；选中 = action 填充 + 1px 对勾；半选 = action 填充 + 1px 横线；单选 16px 圆环 + 6px 实心点；标签间距 8，整行可点 ≥44；短选项可横排一组（间距 20） |
| Switch | 轨道 40×24 直角，滑钮 16px 方形；开 = action 填充；必须有可见标签；轨道内文字：控件加 `data-on` / `data-off` 属性，轨道自动加宽至 56px（文字完整展示；更多文字可显式覆盖宽度），10px，选中反白、未选 `text-muted`，与可见标签并用；禁用滑钮 `border`、整控 0.6 |
| Tag | 高 24、内边距 8、1px 边、0 圆角、12px 字距 0.06em；描边 / 弱化 / 实心（仅状态强调）/ 可勾选（选中转实心 + `aria-pressed`）；hover：描边转 `border-strong`、选中态填充转 `action-hover`；禁用：0.5 透明度 + `not-allowed`，选中态退为 `surface-muted` 填充，不响应悬停；带总数：名称后接等宽数字（间距 4、继承文字色、0.75 透明度），选中实心时数字随文字反色，计数为 0 时整个标签隐藏；同屏最多两种变体 |
| Avatar | 24 / 32 / 40 圆形，无图用姓氏单字（`surface-muted` 底）；1px `border` 描边；组内重叠 -8，最多 4 + 计数；状态圆点 8px 叠右上角，外圈 2px `surface` |
| Card | 1px 边 + 2px 圆角 + surface，内边距 20 / 32 / 48；不投影；标题宋体 18，正文 14 / 400，行高 1.75；封面卡顶部 16:9 通栏（`surface-muted`）；操作行 1px 上边 + 12px 文字按钮（悬停转 action），最多 3 个 |
| Divider | 1px `border`；竖直分隔高度随容器、左右 20；虚线仅次要分节；带文字 12px、字距 0.2em、两侧 20 |
| Alert | 1px 边 + surface 底 + 左侧 2px 状态竖线；前置 20px 线描状态图标（错误/警告/成功）；标题 14 / 500，正文 14 / 400；可关闭带热区；同级多条堆叠间距 12 |
| Toast | 单条轻反馈、4s 消失；surface + 1px 边、无投影；进入只做透明度；`role="status"` |
| Modal | 宽 ≤ 480，内边距 32，2px 圆角，surface，无重投影；遮罩 `scrim`；标题宋体 22；确认形态标题前置 24px 圆形「？」（1px warning 边 + warning 字），danger 确认用 danger 边；焦点锁定、Esc、焦点回原位 |
| Drawer | 侧滑 400 宽，2px 圆角侧、1px 边；关闭按钮、Esc、遮罩点击三条路径齐全 |
| Dropdown | 面板 surface + 1px 边 + 2px 圆角 + `elevation-lg`，项高 32；危险项 1px 线隔离；上下键、Enter、Esc |
| Tooltip | 墨色底（action）+ `on-action` 字，2px 圆角，内边距 8×12，12px，最大宽 240，底部 4px 箭头；虚线下划线触发器（`cursor: help`），悬停或聚焦显示，淡入 220ms；`aria-describedby` + `role="tooltip"` |
| Tabs | 文字页签 + 1px 底线（action），未选 `text-muted`，间距 32；禁用 0.5、不可点、无底线；切换只做底线位移 220ms |
| Breadcrumb | 12px；当前页 `aria-current` 不可点；超 4 级用「…」展开按钮折叠中间层级 |
| Pagination | 文字页码 + 1px 下划线标当前；组成：总数（`共 168 条`）→ 16px 竖线 → 页码组 → 竖线 → 每页条数 → 竖线 → 跳转（48px 等宽输入）；>7 页折叠 |
| Table | 表头 12px 大写 `text-muted`，行高 64 / 48；数字右对齐等宽；无斑马纹与竖线，悬停 `surface-muted`；可排序列为文字按钮 + 双箭头，`th[aria-sort]` 转 action；空态保留表头；固定列 sticky + `border-strong` 分隔 + 渐隐遮罩；树数据缩进 24/层 + `aria-expanded`；行数 > 100 虚拟滚动；列设置持久化；空态保留表头 |
| List | 行内边距 20 + 1px 分隔；主信息超长省略；行内操作 12px 下划线按钮 ≤2 个，危险项 danger，间距 12 |
| Accordion | `details/summary` 或 `aria-expanded`，标题行高 48，1px 分隔 |
| Steps | 序号宋体 14，节点 20px 细边圆；完成段 action；当前 `aria-current="step"`；错误步节点与文字转 danger（空心）；>4 步转纵向 |
| Progress | 线形：轨道与填充各 2px、方角；不确定用 1px 线段平移 380ms，数值列显示「…」；环形 64px = 1px 轨道环 + 1px 填充环（12 点起顺时针），中心 12px 等宽百分比；必须给百分比或阶段 |
| Empty | 居中最大宽 320；标题宋体 18、说明 14 `text-muted`、一个主操作；48px 1px 线描通用图形：无数据（文档框）/ 无结果（放大镜）/ 无权限（挂锁）；三场景文案与操作不同，并列间距 48 |
| Skeleton | 块高 12/16，`surface-muted`，0 圆角；透明度 0.6→1 循环 1.2s；组合骨架 = 40px 圆头像 + 标题 + 两行；>1s 出现 |
| Result | 居中最大宽 480；48px 1px 线描状态图形 + 标题 22 + 说明 14 + 操作区；成功（✓ action 圆环）/ 失败（✕ danger）/ 404（等宽大字 `404`，`text-muted`，无边框）/ 无权限；每类主次两个操作，纵向排列时 1px 线分隔 |
| Notification | 右上堆叠，宽 ≤ 360，surface + 1px 边 + 2px 圆角 + `elevation-lg`，内边距 20；状态圆点并入标题行（`.n-head` 弹性居中，偏差 ≤1px），可 success / danger；8s 或手动关闭 |
| Search | 下划线或方框输入 + 线描放大镜 + 清除按钮；防抖；空结果行内提示 |
| Upload | 拖拽区 1px 虚线（唯一虚线强调例外）+ 2px 圆角，内边距 32，居中 14px 文案；文件项 = 名称（超长省略）+ 状态（成功 `success`「已上传」/ 失败 `danger` 原因 + 「重试」下划线），项间 1px 分隔；单文件失败不影响其他 |
| Badge / Spinner / Kbd | 圆点 8px 表「有新内容」（`role="img"` + 标签）；加载为 1px 线框圆环 32px（按钮内 16px）；键帽 1px 边、0 圆角、等宽 12px |
| Badge 计数 | 16px 高 action 底 `on-action` 字徽标，偏移 8；0 隐藏、1–99 直显、99+ 截断；无数字时用圆点 |
| Form | 单列优先；≥768 可两列；字段间距 20、分组 32；必填标签前置朱色「＊」并配图例；失焦校验格式、提交校验全部，滚动到首个错误 |
| Menu | 导航菜单 220 宽，surface + 1px 边 + 2px 圆角，项高 40（紧凑 32），每项 16px 线描图标；选中三层信号 = 左侧 2px action 线 + `surface-muted` 底 + 图标文字转 action；分组用 12px 组标题不加线；子级行尾右箭头；层级 ≤3；与 Dropdown 区分 |
| Popover | 触发器 + 1px 边 + 2px 圆角面板；点击外部 / Esc 关闭；复杂表单改 Modal |
| Popconfirm | 标题 + 说明 + 两按钮，2px 圆角面板，默认焦点在取消；不可逆操作改 Modal |
| DatePicker | 手输 + 自绘面板（2px 圆角、1px 边）；今天描边、选中 action 填充；方向键 / Enter / Esc |
| InputNumber | 输入 + 步进按钮（32px，边界禁用）；步长 / 精度 / 范围可见；数字等宽 |
| Slider | 轨道 2px、已选段 action；滑钮 16px 方形；右侧等宽当前值；有分档时轨道下 14px 显示 12px 刻度（首尾对齐端点）；←/→、Home/End |
| Segmented | 2–5 项同宽，1px 边容器，2px 圆角；选中 action 填充 + `on-action`；左右键切换；超出改 Select |
| Descriptions | 两列键值（标签 12px `text-muted`，值 14）；带边框变体 = 1px 外框 + 单元格 8×20 + 行间 1px 线 + 奇数列右线 + 键列宽 72；窄屏一列 |
| Layout / Grid / Space | 12 列栅格，窄屏堆叠 1 列；间距用 Space 不用空 div |
| Anchor | 侧边目录，当前项 action 文字 + 1px 左边线；层级 ≤2；平滑滚动尊重 `prefers-reduced-motion` |
| Timeline | 1px 竖线 + 节点；完成 / 进行中 / 待办三态，不只靠颜色；时间戳 12px 等宽 |
| Statistic | 数值 28–32 等宽；趋势必须带「上升 / 下降」文字 |
| Tree | 缩进 + 16px 展开箭头；选中 / 半选 / 展开三态；层级 ≤4；上下 / 左右 / Enter |
| Cascader / TreeSelect | 分列或树形面板（2px 圆角、1px 边）；已选路径可视化，其余 `text-muted`；左右切列、Esc |
| AutoComplete | 输入 + 建议列表；匹配段用 500 字重不用彩色；防抖；上下键 + Enter |
| Transfer | 双栏 + 移动按钮；面板 1px 边 + 2px 圆角，表头 12px 带已选计数；窄屏改上下 |
| Rate | 5 个线性图形 + 文字结果（如 `4.0 / 5`）；选中 action；←/→ 调整；不能只靠颜色 |
| Carousel | 固定比例容器；指示点 4px，当前 action；间隔 ≥5s，提供暂停；reduced-motion 关闭自动播放 |
| Image | 固定比例容器防抖动；失败 = 同比例 1px 虚线框 + 「加载失败 · 点击重试」；必须 alt |
| Calendar | 月视图 7 列；今天描边、选中 action 填充、事件点 4px；键盘切换日期 |
| Typography | 六档字号；标题宋体 300–500、正文 300；行宽 45–75 字符；行内 `code` = 等宽 12px + 1px 边 + `surface-muted` 底；标记文字 = action 色 + 1px 底线；复制按钮 12px 悬停转 action |
| BackTop | 40px 方框按钮 + 上箭头，滚动 > 400px 出现；固定右下 24；透明度进出；`aria-label="回到顶部"`；reduced-motion 直接跳顶 |
| FloatButton / FAB | 48px `action` 底反色图标方按钮，固定右下（BackTop 上方 56）；同屏一组一个主操作；五态同 Button；移动端避让手势条 |
| Banner | 页面顶部全宽：16px 状态图标 + 文案 + 操作，内边距 12×20，1px 下边线；四类状态色图标；可关闭（偏好持久化）；`role=status`；多条合并为一条 |
## 验收

- [ ] 无渐变；阴影仅浮层且不超过 2 档
- [ ] 无 2px 以上线条（焦点环、Alert 竖线、Menu 选中线除外）
- [ ] 标题 serif、正文 sans，小字号未排宋体
- [ ] 青瓷色只出现在主操作、选中态、焦点环
- [ ] 间距取自 7 档 space token，无 13px / 18px 类零散值
- [ ] 所有可交互元素五态齐全、点击区 ≥ 44、焦点环可见

## 预览

`preview/index.html`（规范首页）· `components.html`（58 组件 + 侧栏）· `templates.html`（页面模板）· `showcase.html`（作品）· `list.html` · `form.html`。深浅由页面右上按钮切换，选择存 `localStorage`；`theme.css` + `theme.js`。
