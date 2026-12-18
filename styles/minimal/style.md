# 极简主义 Minimal

> 版本 1.2 · 2026-12-18
> 变更记录：1.2 — 新增 BackTop / FloatButton / Banner 三组件（55→58）、Table 高级能力契约（固定列 / 树数据 / 虚拟滚动 / 列设置持久化）；1.1 — 单文件化、AntD 对齐（29 组件补充变体）、Tag 总数/hover/禁用、Switch 文字变体、主题开关滑钮内图标；1.0 — 初版。

结构即装饰。黑白灰 + 单一状态色，靠网格、对齐、字号字重建立层级；0 圆角、无阴影、无渐变。适配工具类产品、编辑器、作品集、长期高频界面；不适合氛围型营销页与儿童产品。

本文件自包含：token、规则、58 类组件取值全在内，读完即可生成页面。

## Token

颜色（深色为同页切换值，名称不变）：

| Token | 浅色 | 深色 |
|---|---|---|
| bg | #FFFFFF | #0A0A0A |
| surface | #FFFFFF | #121212 |
| surface-muted | #F5F5F5 | #1E1E1E |
| text | #0A0A0A | #FAFAFA |
| text-muted | #666666 | #A3A3A3 |
| text-inverse | #FFFFFF | #0A0A0A |
| border | #E6E6E6 | #262626 |
| border-strong | #0A0A0A | #FAFAFA |
| action | #0A0A0A | #FAFAFA |
| action-hover | #262626 | #E5E5E5 |
| action-active | #404040 | #D4D4D4 |
| on-action | #FFFFFF | #0A0A0A |
| focus-ring | #0A0A0A | #FAFAFA |
| danger | #C81E1E | #F87171 |
| danger-hover | #A81A1A | #FCA5A5 |
| warning | #A16207 | #FBBF24 |
| success | #15803D | #4ADE80 |
| selection | #EDEDED | #2E2E2E |
| scrim | #0A0A0A66 | #000000A6 |

字体：heading/body `Inter, "Helvetica Neue", Arial, sans-serif`；mono `"JetBrains Mono", ui-monospace, Menlo, monospace`。

| 组 | 值 |
|---|---|
| 字号 | xs 12 / sm 14 / md 16 / lg 24 / xl 32 / 2xl 48，只此 6 档 |
| 行高 | tight 1.15 / snug 1.3 / normal 1.55 / relaxed 1.7 |
| 字重 | 400 / 500 / 600（不用 300） |
| 间距 | 4 / 8 / 12 / 20 / 32 / 56 / 88；页面边距 32 |
| 圆角 | sm·md·lg 全 0；full 999（仅头像、圆点、单选） |
| 描边 | thin 1px / medium 2px（2px 只用于焦点环、Alert 状态线、Menu 选中线） |
| 控件 | sm 32 / md 40 / lg 48；图标 16 / 20 / 24；点击区 ≥ 44 |
| 阴影 | 全 none，不使用 |
| 动效 | fast 120 / base 160 / slow 220ms；ease cubic-bezier(.4,0,.2,1)；只做颜色与透明度 |
| 层级 | dropdown 100 / sticky 200 / overlay 300 / modal 400 / toast 500 / tooltip 600 |

## 规则

- 字距：标签、导航、按钮 0.08em 大写；正文 0；标题 -0.02em。
- 状态：default / hover / active / focus-visible / disabled 五态齐全；可选中加 selected，可输入加 error，可提交加 loading。禁用不只置灰，同时 `disabled`。
- 焦点：2px 实线环 + 2px 偏移，任何底色可见；禁止只 `outline: none`。
- 状态不只靠颜色：至少叠加文字、图形或位置之一。
- 层级只用 1px 线与间距；禁止阴影、发光、渐变、玻璃拟态、纹理。
- 同屏颜色 ≤ 3（含黑白灰）；不出第二强调色。
- 图标只做线性 1px，不混填充图标。
- 结构变体（无边框卡片、去网格表格、全屏分割）需页面级声明并单独验证分组与可读性。

## 组件

结构与无障碍继承 `references/components.md`；下表只给视觉取值。

| 组件 | 取值 |
|---|---|
| Button | 方角 1px 边；主操作为黑底白字（`action`/`on-action`）；悬停只变底色，不位移；虚线按钮用于「添加」类轻操作；图标按钮 40px 方形，必须 `aria-label`；整行按钮仅用于表单提交与空状态引导；加载保留原宽 |
| Link | 正文内 1px 下划线，`text-underline-offset: 0.22em`；独立链接用 1px 底线 + 箭头；不整段染色 |
| Input | 方框 1px 边（不用下划线）；聚焦换 `border-strong` 并加焦点环；标签在上 12px 大写；可带前置 16px 线描图标与后置计数 `4 / 20`（等宽，超限转 danger） |
| Textarea | 最小 3 行，仅纵向拉伸；内边距 12；带计数，超限转错 |
| Select | 方框触发器 + 右侧 16px 线描箭头（展开转 180°）；面板 0 圆角、无投影、1px 边，项高 32、选中项左侧 1px 竖线；多选以标签回显（可逐个移除，>3 折叠 +N） |
| Checkbox / Radio | 16px 方框 / 圆环，选中黑底白勾 / 6px 白点；半选为黑底 2px 白横线；整行可点，点击区 ≥ 44；横排组间距 20 |
| Switch | 40×24 直角轨道，16px 方形滑钮；开为 `action` 填充；必须有可见标签；轨道内文字：控件加 `data-on` / `data-off` 属性，轨道自动加宽至 56px（文字完整展示；更多文字可显式覆盖宽度），10px，选中反白、未选 `text-muted`，与可见标签并用；禁用滑钮转 `border`，整控 0.6 |
| Tag | 高 24、1px 边、0 圆角、12px 大写、内边距 8；描边 / 弱化 / 实心三变体，同屏最多两种；可勾选变体选中转黑底白字 + `aria-pressed`，用于筛选多选；hover：描边转 `border-strong`、选中态填充转 `action-hover`；禁用：0.5 透明度 + `not-allowed`，选中态退为 `surface-muted` 填充，不响应悬停；带总数：名称后接等宽数字（间距 4、继承文字色、0.75 透明度），选中实心时数字随文字反色，计数为 0 时整个标签隐藏 |
| Avatar | 24 / 32 / 40 圆形，无图用姓氏单字；组内重叠 -8，最多 4 个 + 计数；状态圆点 8px 叠右上角，外圈 2px `surface` 描边 |
| Card | 0 圆角、无投影、1px 边，内边距 20 / 32；封面卡顶部 16:9 通栏图像区；操作行 1px 上边 + 12px 文字按钮 |
| Divider | 1px `border`；竖直分隔高度随容器、左右 20；虚线分隔仅用于次要分节；带文字用 12px 大写，两侧 20 |
| Alert | 1px 边 + 左侧 2px 状态线；前置 16px 线描状态图标（danger/warning/success 各取状态色）；标题 500 字重；不用底色填充；可关闭需热区 |
| Toast | 0 圆角、无投影、1px 边；单条、4s 自动消失；进入只做透明度；`role="status"` |
| Modal | 0 圆角无投影，宽 ≤ 480，内边距 32；遮罩 `scrim`；确认形态标题前置 24px 方形「？」（1px warning 边）；焦点锁定、Esc、焦点回原位 |
| Drawer | 右侧 400 宽，0 圆角 1px 边；关闭按钮、Esc、遮罩点击三条路径齐全 |
| Dropdown | 触发器 + 面板（0 圆角、1px 边、无投影），项高 32；危险项以 1px 线隔离；上下键、Enter、Esc |
| Tooltip | 虚线下划线触发器 + 黑底气泡（`action`/`on-action`），12px，最大宽 240，底部 4px 箭头；悬停或聚焦显示，淡入 120ms；`aria-describedby` + `role="tooltip"`；只承载说明 |
| Tabs | 文字页签 + 1px 底线，间距 32；选中 `text`，未选 `text-muted`；禁用 0.5 且无底线；切换只做底线位移 220ms |
| Breadcrumb | 12px，`text-muted`；当前页 `aria-current` 且不可点；超 4 级以「…」按钮折叠中间层级 |
| Pagination | 文字页码 + 1px 下划线标当前；组成：总数 → 16px 竖线 → 页码 → 竖线 → 每页条数 → 竖线 → 48px 等宽跳转框；>7 页折叠 |
| Table | 表头 12px 大写 `text-muted`，行高 64 / 48；数字右对齐等宽；无斑马纹与竖线，悬停 `surface-muted`；可排序列为文字按钮 + 8×12 双箭头，`th[aria-sort]` 转 `text`；固定列 sticky + `border-strong` 分隔 + 渐隐遮罩；树数据缩进 24/层 + `aria-expanded`；行数 > 100 虚拟滚动；列设置持久化 |
| List | 行内边距 20，1px 分隔；右侧最多 2 个 12px 文字操作，危险项 `danger`，间距 12 |
| Accordion | `details/summary` 或 `aria-expanded`；标题行高 48，1px 分隔；展开只变内容可见性 |
| Steps | 序号 12px，节点 20px 方角；完成段 `action`；当前 `aria-current="step"`；错误步节点与文字转 `danger`；>4 步转纵向 |
| Progress | 轨道与填充各 2px，方角；线形 / 不确定 / 环形（64px，1px 轨道环 + 1px 填充环，中心等宽百分比）；必须给百分比或阶段 |
| Empty | 居中最大宽 320；标题 24、说明 14 `text-muted`、一个主操作；48px 线描通用图形：无数据（文档框）/ 无结果（放大镜）/ 无权限（挂锁），文案与操作各不相同 |
| Skeleton | 块高 12/16，`surface-muted`，0 圆角；透明度 0.6→1 循环 1.2s；组合骨架 = 40px 方形头像 + 标题 + 两行；>1s 才出现 |
| Result | 居中最大宽 480；状态标记 48 方角线框 + 标题 24 + 说明 14；成功 ✓ / 失败 ✕（`danger`）/ 404 等宽大字（无边框、`text-muted`）；每类主次两个操作 |
| Notification | 右上堆叠，宽 ≤ 360，1px 边，0 圆角无投影，内边距 20；状态圆点并入标题行（`.n-head` 居中对齐），可 danger/success 变体；8s 或手动关闭 |
| Search | 输入 + 16/20px 线描放大镜 + 清除按钮（10px，`aria-label`）；防抖；空结果行内提示 |
| Upload | 拖拽区 1px 虚线 + 居中 14px 文案；文件项列表带状态（成功 `success` 文字 / 失败 `danger` 文字 + 原因 + 下划线「重试」）；单文件失败不影响其他 |
| Badge / Spinner / Kbd | 圆点 8px 表「有新内容」，需 `aria-label`；加载为 1px 线框方环，透明度脉冲 1.1s（不旋转）；键帽 1px 边 0 圆角等宽 12px |
| Badge 计数 | 16px 高黑底白字徽标，偏移 8 不遮宿主；0 隐藏、1–99 直显、99+ 截断 |
| Form | 单列优先，字段间距 20、分组 32；必填标签前置 `danger` 星号「＊」并配图例；失焦校验格式、提交校验全部，滚动到首个错误 |
| Menu | 导航菜单 220 宽、项高 40、每项 16px 线描图标、12px 大写分组标题，子级行尾右箭头；选中 = 左侧 2px 黑线 + `surface-muted` + 500 字重；层级 ≤ 3；与 Dropdown 区分：Menu 常驻，Dropdown 弹出 |
| Popover | 触发器 + 1px 边面板，0 圆角无投影；点击外部 / Esc 关闭；复杂表单改 Modal |
| Popconfirm | 标题 + 说明 + 两按钮，默认焦点在取消；不可逆操作改 Modal |
| DatePicker | 手输 + 自绘面板；今天描边、选中黑底；方向键 / Enter / Esc；禁用日可读 |
| InputNumber | 输入 + 减/加按钮（32px，边界禁用）；步长、精度、范围可见；非法字符给提示；数字等宽 |
| Slider | 2px 轨道，16px 方形滑钮；已选段 `action`；右侧等宽当前值；有分档时显示 12px 刻度（轨道下 14px，两端对齐）；←/→、Home/End |
| Segmented | 2–5 项同宽，方角容器 1px 边；选中黑底白字 + `aria-pressed`；左右键切换；超出改 Select |
| Descriptions | 两列键值，标签 12px 大写；带边框变体 = 1px 外框 + 单元格分隔 + 键列宽 72；窄屏一列 |
| Layout / Grid / Space | 12 列栅格，窄屏堆叠 1 列；间距用 Space 不用空 div |
| Anchor | 侧边一组文字链接，1px 左边线，当前项转 `text`；层级 ≤ 2；平滑滚动尊重 `prefers-reduced-motion` |
| Timeline | 1px 竖线 + 方角节点；完成 / 当前 / 待办三态，当前项 `text`；时间戳 12px 等宽 |
| Statistic | 数值 32 等宽；趋势必须带「上升 / 下降」文字，不用红绿箭头 |
| Tree | 缩进 + 16px 展开箭头；选中 `text` + 左侧 1px 线；层级 ≤ 4；上下 / 左右 / Enter |
| Cascader / TreeSelect | 分列面板，1px 边无投影；已选路径 `text`，其余 `text-muted`；左右切列、Esc |
| AutoComplete | 输入 + 建议列表，匹配段用 500 字重（不用彩色高亮）；防抖；上下键 + Enter |
| Transfer | 双栏 + 中间移动按钮；面板 1px 边、表头 12px 大写带已选计数；窄屏改上下 |
| Rate | 5 个 16–20px 线性图形；选中为 `action` 填充色 stroke；右侧必须有文字结果（4.0 / 5）；←/→ 调整 |
| Carousel | 固定比例容器；指示点 4px，当前项 `action`；间隔 ≥ 5s，提供暂停；reduced-motion 关闭自动播放 |
| Image | 固定比例容器防抖动；失败为同比例 1px 虚线框 + 「加载失败 · 点击重试」；提供 alt |
| Calendar | 月视图 7 列；今天描边、选中黑底填充、事件点 4px；键盘可切换日期 |
| Typography | 六档字号；标题 500–600、正文 400；行宽 45–75 字符；行内 `code` = 等宽 12px + 1px 边 + `surface-muted` 底；标记文字用 1px 底线；复制按钮 12px 悬停转 `text` |
| BackTop | 40px 方框按钮 + 上箭头，滚动 > 400px 出现；固定右下 24；透明度进出；`aria-label="回到顶部"`；reduced-motion 直接跳顶 |
| FloatButton / FAB | 48px 黑底白图标方按钮，固定右下（BackTop 上方 56）；同屏一组一个主操作；五态同 Button；移动端避让手势条 |
| Banner | 页面顶部全宽：16px 状态图标 + 文案 + 操作，内边距 12×20，1px 下边线；四类状态色图标；可关闭（偏好持久化）；`role=status`；多条合并为一条 |
## 验收

- [ ] 无阴影、无渐变、无非零圆角（头像 / 圆点 / 单选除外）
- [ ] 只有黑白灰 + danger；同屏色 ≤ 3
- [ ] 字号只取 6 档、间距只取 7 档、控件只用 32/40/48
- [ ] 描边除焦点环、Alert 线、Menu 选中线外均为 1px
- [ ] 标签 / 导航 / 按钮 12px 大写 0.08em
- [ ] 所有可交互元素五态齐全、点击区 ≥ 44、焦点环可见

## 预览

`preview/index.html`（规范首页）· `components.html`（58 组件 + 侧栏）· `templates.html`（页面模板）· `showcase.html`（作品）· `list.html` · `form.html` · `article.html`。深浅由页面右上按钮切换，选择存 `localStorage`；`theme.css` + `theme.js`。
