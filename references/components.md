# 组件契约 · 共享

本文件与风格无关：定义每个组件的结构、状态、交互与无障碍底线。视觉值（圆角、描边、字体、动效）由各风格包 `style.md` 的组件表指定，且只能使用已登记的 token。两处冲突时，无障碍与状态完整性优先。

## 通用底线

| 项 | 规定 |
|---|---|
| 尺寸 | 控件三档 sm 32 / md 40 / lg 48，按钮、输入、下拉共用，不得各自定义 |
| 状态 | default / hover / active / focus-visible / disabled 五态齐全；可选中 + selected，可输入 + error / loading，可展开 + expanded |
| 点击区 | 视觉高度可小于 44，但实际点击区 ≥ `size.touch-min`，用外扩热区实现 |
| 焦点 | 2px 焦点环 + 2px 偏移；不得 `outline: none` 后无替代 |
| 键盘 | 所有浮层可 Esc 关闭，Tab 顺序与视觉顺序一致，Enter / Space 触发 |
| 语义 | 自绘控件必须补 role / aria-*；不得依赖系统原生弹层（select、date） |
| 文案 | 状态不得只靠颜色，至少叠加文字、图形或位置中的一种 |

## 浮层通用规则

适用于 Dropdown / Select / Popover / Popconfirm / DatePicker / Cascader / AutoComplete / Tooltip / Modal / Drawer：

| 项 | 规定 |
|---|---|
| 定位 | 首选锚点相邻位；端部空间不足翻转对侧；翻转后仍不足贴边收齐（视口内边距 ≥ 8px）；先隐藏渲染量尺寸再显示，禁止闪烁 |
| 关闭 | Esc、点击外部（含触发器）、显式关闭按钮三条路径，具备者必须全部接通 |
| 焦点 | 打开同步 `aria-expanded`；关闭后焦点回触发器；Modal/Drawer 焦点锁定 |
| 滚动 | 打开时页面滚动锁定仅 Modal/Drawer 需要；其余浮层允许页面继续滚动但浮层跟随锚点或自动关闭 |
| 层级 | 只用语义 z-token（dropdown/sticky/overlay/modal/toast/tooltip），组件间不得跨越 |
| 嵌套 | 浮层内再开浮层 ≤ 2 层；超出的改用页面级布局（如级联改多列面板） |
| 动效 | 只做透明度与位移 ≤ 4px；reduced-motion 下去掉位移动画 |

## 文本溢出

| 场景 | 规则 |
|---|---|
| 标题/按钮/Tab | 单行截断省略号；不许换行撑高 |
| 正文段落 | 换行不截断；行宽 45–75 字符 |
| 表格单元格 | 单行截断 + Tooltip 看全文；数字列右对齐不截断 |
| 文件名/路径 | 保留扩展名与末段，中段省略（`…/report-final.pdf`） |
| 数字/金额 | 等宽字体，不截断；超长用缩写（12.4k）并悬浮全文 |
| 多语言 | 截断必须 `aria-label` 或 Tooltip 提供全文；不得只靠视觉截断传达关键信息 |

## 输入设备

| 设备 | 规则 |
|---|---|
| 鼠标 | hover 用于预览性反馈，不承载关键信息 |
| 触屏 | 无 hover：替代路径必须存在——Tooltip→长按或改 Popconfirm；行操作→常显或滑动；下拉→原生手势不替代按钮 |
| 键盘 | 全组件可达；方向键漫游的组件（Menu/Tabs/Tree/Rate/Slider/Calendar）遵循 roving tabindex；Home/End 首尾 |
| 触控笔/键盘混合 | 点击区规则不变；焦点环在键盘操作时必须可见，鼠标点击时可不显 |
| 屏幕阅读器 | 自绘控件的 aria 值以本契约为准；动画区域加 `aria-hidden`，状态变化用 `role=status`/`alert` 播报 |

## 组件清单

| # | 组件 | 结构要点 | 状态 | 交互与无障碍 |
|---|---|---|---|---|
| 1 | Button | 主 / 次 / 文字 / 危险四变体；一屏一个主操作 | 五态 + loading | 保留原宽度显示加载；禁用用 `disabled` 而非仅置灰 |
| 2 | Link | 正文内下划线；独立链接带箭头 | 四态 + visited（可选） | 不得整段染色；目标 `rel` / `target` 明确 |
| 3 | Input | 标签在上、占位符只作示例 | 五态 + error + readonly | `label for` 关联；错误用 `aria-describedby` + 文案 |
| 4 | Textarea | 最小 3 行，仅纵向拉伸 | 同上 + 计数 | 计数超限转 error 并给文案 |
| 5 | Select | 触发器 + 自绘 listbox | 五态 + expanded | `aria-haspopup="listbox"`、`aria-expanded`、`role="option"`、上下键 / Enter / Esc |
| 6 | Checkbox / Radio | 16px 控件 + 8px 间距 + 可点整行 | 五态 + checked + indeterminate | 原生 input 优先；整行点击区 ≥ 44 |
| 7 | Switch | 轨道 + 滑钮，必须有可见标签 | 五态 + checked | 位置作为第二信号，不只靠颜色；`role="switch"` |
| 8 | Tag | 描边 / 弱化 / 实心三变体，同屏最多两种 | 默认 + 可关闭 | 关闭按钮需 `aria-label`；不承担主操作 |
| 9 | Avatar | 24 / 32 / 40 三档；无图用首字 | 默认 + 加载失败回退 | 组内重叠 -8，最多 4 个 + 计数；图片 `alt` |
| 10 | Card | 标题 + 正文 + 操作区 | 默认 + hover（仅可点时） | 整卡可点须提供焦点样式与 `role` |
| 11 | Divider | 1px 线；可带 12px 文字 | 静态 | 装饰性用 `role="separator"` 或 aria-hidden |
| 12 | Alert | 图标 / 状态线 + 标题 + 正文 + 可选关闭 | 四类状态 | `role="alert"` 仅用于紧急；可关闭需文案说明 |
| 13 | Toast | 单条轻反馈，自动消失 | 进入 / 停留 / 退出 | 4s；`role="status"`；需确认的内容不得用 Toast |
| 14 | Modal | 遮罩 + 面板 + 标题 + 操作区 | 打开 / 关闭 | 焦点锁定、Esc 关闭、关闭后焦点回触发元素；`aria-modal` |
| 15 | Drawer | 侧滑面板，保留上下文 | 同上 | 必须有关闭按钮、Esc、遮罩点击三条关闭路径 |
| 16 | Dropdown | 触发器 + 菜单项 | 五态 + expanded | 上下键、Enter、Esc、首字母跳转；危险项隔离 |
| 17 | Tooltip | 依附元素，只承载补充说明 | 显示 / 隐藏 | 延迟出现；触屏不得作为唯一路径；`role="tooltip"` |
| 18 | Tabs | 页签条 + 指示线 + 面板 | 选中 / 未选 | `role="tablist"` / `tab` / `tabpanel`；左右键切换 |
| 19 | Breadcrumb | 层级链接 + 当前页 | 默认 | 当前页 `aria-current="page"` 且不可点；超 4 级省略中间 |
| 20 | Pagination | 页码 + 上下页 + 每页条数 | 当前 / 禁用 | 当前页 `aria-current="page"`；页码超 7 折叠 |
| 21 | Table | 表头 + 行 + 空 / 加载态；高级能力按需组合 | 默认 + 悬停 + 排序 + 选中 + 编辑 | `th scope`；排序给 `aria-sort`；数字右对齐。高级：固定列用 sticky 且首尾列可遮内容需渐隐；树数据展开行 `aria-expanded`、缩进 24/层 ≤ 3；可编辑单元格见模式 5；行数 > 100 用虚拟滚动并保持行高恒定；列设置（显示/顺序）持久化，受影响列变更须提示 |
| 22 | List | 行 + 主次信息 + 行内操作 | 默认 + 悬停（可点时） | 行内操作 ≤ 2，超出收进更多菜单 |
| 23 | Accordion | 标题行 + 面板 | 展开 / 收起 | 用 `details/summary` 或 `aria-expanded` + `aria-controls` |
| 24 | Steps | 序号节点 + 连接线 | 已完成 / 当前 / 待办 | 当前步 `aria-current="step"`；横向超 4 步转纵向 |
| 25 | Progress | 轨道 + 填充 | 确定 / 不确定 | `role="progressbar"` + `aria-valuenow`；必须给百分比或阶段 |
| 26 | Empty | 图形 + 标题 + 说明 + 一个操作 | 无数据 / 无结果 / 无权限 | 三类场景文案与操作不同，均给出口 |
| 27 | Skeleton | 结构块 + 呼吸动画 | 加载 | 仅 > 1s 出现；`aria-busy` 与真实结构一致 |
| 28 | Search | 输入 + 图标 + 清除 | 五态 + loading | 输入防抖；空结果显示行内提示，不弹 Toast |
| 29 | Upload | 拖拽区 + 文件项 + 进度 | 五态 + 上传 / 失败 / 成功 | 单文件失败不影响其他；失败给原因与重试 |
| 30 | Badge / Spinner / Kbd | 圆点 / 线框环 / 键帽 | 静态 + 加载 | 圆点表示「有新内容」需 `role="img"` + 标签 |
| 31 | Form | 标签 + 字段 + 帮助 / 错误 | 校验中 / 提交中 | 失焦校验格式、提交校验全部；滚动到首个错误 |
| 32 | Menu | 分组 + 项 + 子级 | 五态 + selected + expanded | 上下键、Esc；层级 ≤ 3；折叠项配 Tooltip |
| 33 | Popover | 触发器 + 面板 | 打开 / 关闭 | 点击外部 / Esc 关闭；复杂表单改用 Modal |
| 34 | Popconfirm | 标题 + 说明 + 两按钮 | 打开 / 关闭 | 默认焦点在取消；不可逆操作改用 Modal |
| 35 | DatePicker / TimePicker | 输入 + 图标 + 面板 | 五态 + expanded | 支持手输与面板；方向键 / Enter / Esc；禁用日可读 |
| 36 | InputNumber | 输入 + 步进按钮 | 五态 + 边界禁用 | 步长 / 精度 / 范围可见；非法字符给出提示 |
| 37 | Slider | 轨道 + 滑钮 + 当前值 | 五态 + 拖动 | `role="slider"` + aria-valuenow；← → / Home / End |
| 38 | Segmented | 一组同宽选项 | 选中 / 未选 | 2–5 项；左右键切换；超出改用 Select |
| 39 | Descriptions | 键值对网格 | 静态 | 窄屏一列；长文本换行不截断 |
| 40 | Result | 状态图形 + 标题 + 说明 + 操作 | 成功 / 失败 / 无权限 / 404 | 每类给主 + 次两个操作 |
| 41 | Notification | 堆叠卡片，可稍后处理 | 显示 / 关闭 | 8s 或手动关闭；与 Toast 职责不混 |
| 42 | Badge 计数 | 数字徽标 | 0 / 1–99 / 99+ | 偏移 8 不遮挡宿主；无数字时用圆点 |
| 43 | Layout / Grid / Space | 骨架 / 12 列 / 间距 | 静态 | 窄屏堆叠为 1 列；间距用 Space 不用空 div |
| 44 | Anchor | 侧边目录 + 联动高亮 | 当前 / 默认 | 层级 ≤ 2；平滑滚动尊重 reduced-motion |
| 45 | Timeline | 竖线 + 节点 + 内容 | 完成 / 进行中 / 待办 | 状态不只靠颜色；时间戳 12px |
| 46 | Statistic | 标签 + 数值 + 单位 + 趋势 | 默认 | 等宽数字；趋势需文字「上升 / 下降」 |
| 47 | Tree | 缩进节点 + 展开箭头 | 选中 / 半选 / 展开 | 上下 / 左右 / Enter；层级建议 ≤ 4 |
| 48 | Cascader / TreeSelect | 分列或树形面板 | 五态 + expanded | 已选路径可视化；左右切列、Esc 关闭 |
| 49 | AutoComplete | 输入 + 建议列表 | 五态 + loading | 防抖；匹配高亮不用彩色；上下键 + Enter |
| 50 | Transfer | 双栏 + 移动按钮 | 选中 / 禁用 | 显示已选计数；窄屏改上下布局 |
| 51 | Rate | 5 个图形 + 文字结果 | 选中 / 半选 | 键盘左右调整；必须有文字评分 |
| 52 | Carousel | 幻灯片 + 指示点 + 箭头 | 播放 / 暂停 | 间隔 ≥ 5s；提供暂停；reduced-motion 关闭自动播放 |
| 53 | Image | 固定比例容器 + 预览 | 加载 / 失败 | 防抖动；提供替代文本与失败占位 |
| 54 | Calendar | 月 / 周视图 + 事件 | 今天 / 选中 / 禁用 | 今天用描边、选中用填充；键盘可切换日期 |
| 55 | Typography | 标题 / 正文 / 辅助 / 数字 | 静态 | 字号只取 6 档；行宽 45–75 字符 |
| 56 | BackTop | 圆形按钮 + 上箭头，滚动 > 400px 出现 | 隐藏 / 显示 | 固定右下；出现/消失只用透明度；点击平滑回顶（尊重 reduced-motion）；`aria-label="回到顶部"` |
| 57 | FloatButton / FAB | 圆形或方形悬浮按钮 + 图标，可带徽标 | 五态 | 固定角落不遮内容；同屏 ≤ 1 组；主操作一个；移动端避让手势条 |
| 58 | Banner | 页面顶部横幅：状态图标 + 文案 + 操作，全宽 | 四类状态 + 可关闭 | 常驻或可关闭（`role=status`，紧急用 `alert`）；关闭偏好持久化；不叠加多条，多条合并为一条 |

## 平台差异备忘

Web 是基准形态。以下组件在移动 / 桌面端的形态差异，实现对应平台时替换交互形态，状态与尺寸契约不变：

| 组件 | 移动端形态 | 桌面端形态 |
|---|---|---|
| DatePicker | 底部弹层月历或系统滚轮 | 锚点浮层面板 |
| Drawer | 全屏或底部上滑，支持手势关闭 | 侧滑面板 |
| Select / Cascader | 底部动作面板 | 锚点 listbox / 多列面板 |
| Dropdown / Menu | 动作面板（ActionSheet） | 锚点菜单 |
| Tooltip | 不适用，改 Popconfirm 或长按 | 锚点气泡 |
| Modal | 居中卡片或全屏 | 居中卡片 + 遮罩 |
| Table | 卡片列表化，隐藏次要列 | 表格 |
| Transfer / Tree | 双栏改上下布局 | 双栏 / 缩进树 |
| Carousel | 手势滑动为主，指示点 | 箭头 + 手势 |
| Hover 态 | 全部退化，交互态用按压 | hover 有效 |
| 安全区 | 浮层与底栏避让刘海/手势条 | 不适用 |
| 右键菜单 | 不适用 | Dropdown 可挂 contextmenu |

未列出的组件默认两端同形态。新增平台差异时先在此表登记，再实现。

## 验收清单

- [ ] 58 类组件均实现五态与键盘路径
- [ ] 自绘浮层均含 `aria-haspopup` / `aria-expanded` / `role` 与 Esc 关闭
- [ ] 所有点击区 ≥ `size.touch-min`
- [ ] 状态均有颜色以外的第二信号
- [ ] 视觉值全部来自风格包 token，无新增色值
