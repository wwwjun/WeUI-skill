# 工作进度交接文档

> **迁出说明（2026-12-25）**：React 组件库已迁至独立仓库 `WeUI-react`（`~/learning/dev/skill/WeUI-react`，GitHub: wwwjun/WeUI-react）。
> 以下为迁出前在本仓库（monorepo，`packages/react` 视角）开发的历史记录；新仓库结构与差异见其自身 PROGRESS.md。


> 更新时间：2026-12-24（第三批） · 适用对象：切换账号后继续本仓库开发的 Agent / 维护者
> 当前状态：**交接基线全绿**（校验 0 errors / 0 warnings、类型检查通过、331 个测试通过、构建与入口自检通过）。所有改动**尚未提交 git**。

## 1. 用户在本次开发中的明确决策

1. 组件库与规范**同仓**（monorepo，`packages/react`），不另起仓库。（2026-12-25 变更：迁至独立仓库 WeUI-react）
2. **只实现宋代美学（`song-aesthetic`）**，极简风格（`minimal`）暂不实现。
3. 按 **Ant Design 的组件清单逐个自动实现**，不再逐个确认；取值以本仓库规范为准，规范里没有登记的组件不凭空发明。

## 2. 已完成的阶段

### 阶段 A：规范层（原有基线）
- 规范包 `weui-skill` 1.0.0：两套风格包（`minimal` / `song-aesthetic`）、58 类组件契约（`references/components.md`）、实现指南、a11y 验收清单、`scripts/verify.mjs`、GitHub Pages 预览站。
- 已安装的规范包（不含 `packages/`）运行校验仍为 0 errors / 0 warnings，第 7 项组件样式检查自动跳过。

### 阶段 B：组件库骨架 + 首批 10 个组件（任务 #1–#5，已完成）
- 根 `package.json` 使用 npm workspaces；包 `@weui-skill/react` 0.1.0，尚未发布到 npm。
- 构建：Vite 库模式 + `tsc -p tsconfig.build.json` 生成 `.d.ts` + `scripts/check-exports.mjs` 自检入口映射。
- 主题：`scripts/build-themes.mjs` 从 `styles/song-aesthetic/preview/theme.css` + `src/styles/recipes/song-aesthetic.css`（组件变量）合成 `src/styles/themes/song-aesthetic.css`；生成物已 gitignore，规范变了重新生成即可，组件样式不动。
- 首批 10 个组件（各含实现 + 样式 + 测试）：`Button`、`Link`、`Spinner`、`Input`、`Textarea`、`Checkbox`、`Radio`、`Switch`、`Tag`、`Divider`。
- 共享基础设施 `_overlay.ts`（`computeOverlayPosition` / `focusableIn` / `trapFocus` / `lockScroll`）及测试。
- `scripts/verify.mjs` 第 7 项：组件样式不得出现字面色值、手写阴影、未走变量的字面尺寸、未定义变量；`style.css` 必须引入全部组件 CSS；主题文件过期会告警。阴影只允许 `box-shadow: var(--elevation-sm|md|lg)`。
- 文档与 CI：README / SKILL.md / AGENTS.md 已同步；`.github/workflows/ci.yml` 已新增（尚未在 GitHub 上实跑）。

### 阶段 C：按 antd 清单批量扩展（任务 #6 已完成，#7 进行中）
**共享基础设施（全部完成，23 个用例通过）**：
- `src/components/_hooks.ts`：`useControllableState`、`useRovingFocus`（含方向键循环、Home/End、800ms 连续输入 typeahead）+ `_hooks.test.tsx`。
- `src/components/_floating.tsx` + `_floating.css`：`Portal`、`Floating`（定位/翻转/贴边收齐、Esc 与点击外部关闭、嵌套同根识别、焦点回归）、`useModalLayer`（滚动锁、焦点锁、Esc）+ `_floating.test.tsx`。
- `src/components/Icon/Icon.tsx` + `icon.css`：42 个 24 网格、1px 线描图标，`size` sm 16 / md 20 / lg 24，默认 `aria-hidden`，带 `aria-label` 时成为 `role="img"`。
- `src/index.ts` 已导出 `Icon` / `IconProps` / `IconName`。
- 本轮修掉的真实缺陷：**`useModalLayer` 的副作用在 `Portal` 面板挂载前就执行**，导致 `panelRef.current` 为 null、滚动锁与焦点锁被静默跳过。已改为由钩子返回回调引用 `panelRef` 挂到面板上，在节点真正挂载后再启动锁。

**第一批展示组件（任务 #7，已完成）**：
- `Typography`（Title / Text / Paragraph / Code / Mark / CopyButton）：六档字号、语义色、strong/underline/delete/mark、行内 code、复制按钮（写剪贴板 + 文字反馈 + `copyable={{ text }}` 指定复制内容）。
- `Space`（gap 阶梯 2xs–xl、direction、wrap、split 分隔内容；包装层 `display: contents` 参与父 flex gap）、`Row` / `Col`（12 列 + gutter 阶梯 xs–xl）、`Layout`（Header / Sider / Content / Footer，子级含 Sider 时自动 `--has-sider`，可显式覆盖）。
- `Avatar`（sm/md/lg、无图首字、图片 onError 回退、状态圆点 aria-hidden）+ `AvatarGroup`（默认 max 4、超出折叠 `+N` 等宽计数、size 注入未指定 size 的子头像）。
- `Badge`（圆点 `role="img"` + `dotLabel`；计数 0 隐藏 / 1–99 直显 / 99+ 截断 / `showZero` / `overflow` 可调；带宿主时偏移 8 叠右上角，无宿主独立渲染）。
- `Card`（title / cover 16:9 / pad 三档 / actions 最多 3 个；`onClick` 时整卡 `role="button"` + tabindex + Enter/Space 触发 + hover 描边加深）。
- `Alert`（info/success/warning/danger，左 2px 状态竖线 + 20px 状态图标；`urgent` 用 `role="alert"` 否则 `role="status"`；closable 点击整条消失并回调）。
- `Empty`（no-data / no-results / no-permission 三场景默认文案 + 48px 1px 线描图形：文档框 / 放大镜 / 挂锁；标题带 heading 语义；action 插槽）。
- `Kbd`（1px 边、0 圆角、等宽 12px 键帽）。
- grid.css 补充了 Space gap 阶梯 / Row gutter 阶梯 / `.ax-space__item { display: contents }` 修饰类；新增 avatar / badge / card / alert / empty / kbd 六个 CSS，均已登记 `src/styles/style.css`，组件已在 `src/index.ts` 导出。

### 阶段 D：数据展示与导航类（任务 #8，已完成）

- **导航**：`Tabs`（roving tabindex 左右键漫游跳过禁用项、底线 scaleX 220ms、tabpanel 以 id 关联 + hidden 切换）、`Breadcrumb`（>4 级折叠为「…」展开按钮、当前页 `aria-current="page"` 不可点）、`Pagination`（总数/页码/每页条数/跳转四段式 + 16px 竖线分隔、>7 页折叠为 首末 + 当前 ±1、跳转输入 48px 等宽回车跳页、每页条数变化回第 1 页）。
- **数据展示**：`List`（items API，行内操作 ≤2 截断、danger 操作、href 链接）、`Accordion`（单开语义、`aria-expanded`/`aria-controls`/`region` 关联、disabled 项、受控传 null 编程收起）、`Steps`（current 推导状态、显式 status 覆盖、error 空心 danger、>4 步自动转纵向、`aria-current="step"`）、`Progress`（线形 2px 方角 / 环形 64px pathLength=100 实现 12 点起顺时针 / 不确定 1px 线段平移，stage 优先于百分比，reduced-motion 停动画）、`Skeleton`（lines / avatar 组合骨架、呼吸 1.2s、reduced-motion 静止）、`Statistic`（28px 等宽数值、precision、趋势强制带「上升 / 下降」文字）、`Timeline`（三态以实心/空心中点/空节点区分不只靠颜色、时间戳等宽）、`Descriptions`（dl/dt/dd、bordered 变体键列 72 + 单元格 8×20、窄屏一列）、`Result`（success/error/404/no-permission 四态图形、主次操作、stacked 纵向 1px 线分隔）。
- recipes/song-aesthetic.css 追加了上述组件的字面取值变量（竖线 16 / 跳转 48 / 节点 20 / 轨道 2 / 环 64 / 骨架 12·16·1.2s / Result 480·48 / Descriptions 72·8·20 / Timeline 8）；主题已重新生成。
- 12 个新 CSS（tabs / breadcrumb / pagination / list / accordion / steps / progress / skeleton / statistic / timeline / descriptions / result）均已登记 `style.css`，组件全部在 `index.ts` 导出。
- **测试基建发现**：当前 @testing-library/dom 版本对 `hidden` 属性元素的 role 查询一律排除（`hidden: true` 也不生效）——Tabs / Accordion 的收起面板断言改用 DOM 序号查询（`querySelectorAll("[role='tabpanel'/'region']")`），后续写同类组件时注意。
- **Table 本批未做**：规范要求虚拟滚动、固定列渐隐遮罩、树数据、列设置持久化等，复杂度高，留待单独批次。

### 阶段 E：浮层类（任务 #9，已完成）

- **锚点浮层（Floating 复用）**：`Dropdown`（role=menu + 上下键漫游、危险项 1px 线隔离、elevation-lg）、`Tooltip`（墨色底 + 底部 4px 箭头、悬停/聚焦显示、`returnFocus=false`）、`Popover`（title 可选、aria-labelledby/label 双模）、`Popconfirm`（默认焦点在取消、danger 确认形态）。
- **下拉与导航**：`Select`（下划线触发器 + 箭头 180°、单/多选、多选弱化标签可移除 +「+ 添加」+ >3 折叠 +N、matchWidth、roving）、`Menu`（220 宽、分组标题、选中三层信号 = 2px action 线 + surface-muted 底 + 图标文字转 action、子级面板嵌套（≤2 层），第三级行内展开、compact 项高 32）。
- **模态层（useModalLayer 复用）**：`Modal`（480 宽、32 内边距、遮罩 scrim、确认形态 24px 圆形「？」徽章 + danger 变体、footer 插槽）、`Drawer`（400 宽、left/right 双向、非贴边侧 2px 圆角、关闭按钮/Esc/遮罩三路径）。
- **轻反馈（Portal 直渲染）**：`Toast`（底部居中、4s 自动消失、只做透明度、role=status）、`Notification`（共享右上堆叠容器 `#ax-notification-stack`、360 宽、状态圆点并入标题行、8s 或手动关闭）。
- recipes/song-aesthetic.css 追加浮层字面取值变量（dropdown-min 120 / tooltip 240·4 / popconfirm-max 280 / select-min 160·tag 24·line 1 / menu 220·line 2 / modal 480·badge 24 / drawer 400 / notification 360·dot 8）；主题已重新生成。
- **基础设施扩展**：`Floating` 新增 `returnFocus` 开关（悬停型浮层关闭时不抢焦点——修复 Tooltip 关闭后 focus 事件重新触发显示的 bug）。
- 10 个新 CSS（dropdown / tooltip / popover / popconfirm / select / menu / modal / drawer / toast / notification）均已登记 `style.css`，组件全部在 `index.ts` 导出。
- **测试注意**：React 合成 `onMouseLeave` 由原生 `mouseout` 派生（`fireEvent.mouseLeave` 无效）；`useControllableState` 的 onChange 是 `(next, prev)` 双参数（断言需带第二参）；userEvent 的 fake-timers 场景会挂起，定时器用例拆开写。
- **Table / DatePicker / Cascader / TreeSelect 未做**，留待表单批或单独批次。

## 3. 当前任务断点（精确）

**任务 #8「数据展示与导航类」已完成**（12 个组件落地，见阶段 D；Table 除外，理由见上）。

**任务 #9「浮层类」已完成**（10 个组件落地，见阶段 E）。

**任务 #10「表单与选择类」已完成**（9 个组件：Segmented、Rate、Slider、InputNumber、Search、AutoComplete、Upload、Form、FormGroup；见阶段 F）。

**任务 #11「联调与文档同步」已完成**（playground 全量联调 + README/PROGRESS 同步，见阶段 G）。

**复杂控件批次（无编号，已完成，见阶段 H）**：Calendar / DatePicker、Tree / TreeSelect、Cascader、Transfer、Table。

**其余已登记组件批次（无编号，已完成，见阶段 I）**：Anchor、Carousel、Image、TimePicker。

**规范 58 类契约已全部实现**（BackTop / FloatButton / Banner 见阶段 J）。

**剩余待办（无任务编号，按需开工）**：已全部随组件库迁至独立仓库 WeUI-react，在本仓库侧无待办。

**规范未登记、本轮不做的 antd 组件**：ColorPicker、Mentions、QRCode、Splitter、Watermark、Tour、Masonry、Listy 等——按项目「组件增废流程」不能凭空发明取值，如要新增须先在 `references/components.md` 与 `styles/song-aesthetic/style.md` 登记。

## 4. 继续开发时必须遵守的约定

1. **取值唯一来源**是 `styles/song-aesthetic/style.md` 的组件表（尺寸阶梯与状态表在前）；结构与无障碍看 `references/components.md`。不写字面取值。
2. **组件样式只引用语义 token**（`--color-*`、`--space-*`、`--text-*`、`--size-*`、`--z-*`、`--motion-*` 等）或 `recipes/song-aesthetic.css` 里的组件变量；组件表里无法用 token 表达的取值（如 8px 状态圆点、16px 徽标高）加到 recipes 文件，再 `npm run react:themes` 重新生成。
3. **组件目录三件套**：`src/components/<Name>/` 下放实现 + 样式 + 测试；每写一个 CSS 必须在 `src/styles/style.css` 加一行 `@import`，每导出一个组件在 `src/index.ts` 登记，否则 `verify` 会报错。
4. **命名**：`ax-` BEM 前缀、`is-*` 状态类、`size` / `variant` 属性、`onXxx` 回调；颜色语义不单独拆 `tone`，直接用规范变体名（如 Button 的 `primary | secondary | ghost | danger`）。
5. **浮层统一复用 `_floating.tsx` / `useModalLayer` / `_overlay.ts`**，不要各自实现定位、Esc 或焦点锁。层级只用 `var(--z-*)`；阴影只用 `var(--elevation-*)`。
6. **每完成一个小批次的固定检查顺序**（全部须 0 退出）：
   ```bash
   npm run react:themes        # 改过 recipes 时
   node scripts/verify.mjs     # 0 errors, 0 warnings
   npm run react:typecheck
   npm run react:test
   npm run react:build         # 含入口自检
   ```

## 5. 环境备忘与已知问题

- **Node 版本**：规范校验只需 Node ≥ 18、零依赖；开发组件库需 `^22.22.2 || ^24.15.0 || >=26`（jsdom 的要求）。当前机器 Node 22.23.4。
- **视觉抽测方法**：用构建产物服务端渲染成静态页（深浅各一份），以无头 Chrome 截图；当前环境需 `--no-sandbox`，否则退出码 133。半选复选框在静态快照里显示为空框属正常（原生 DOM 属性无法序列化，已有单测覆盖）。
- **规范源的小缺口（未擅自修改）**：`styles/song-aesthetic/preview/theme.css` 只在深色块声明了 `color-scheme: dark`，浅色 `:root` 缺 `color-scheme: light`。系统深色外观而页面切到浅色主题时，原生控件仍按深色绘制，预览站也受影响。是否补上待用户决定。
- **未提交**：所有改动都在工作区；下一账号如需保留，先 `git status` 核对再提交。
- **CI 未实跑**：`.github/workflows/ci.yml` 只在本地按相同顺序验证过，尚未推送到 GitHub 验证。

## 6. 交接前最后核对结果

| 检查 | 结果 |
|---|---|
| `npm run react:themes` | 已重新生成（recipes 追加了任务 #10 表单组件变量） |
| `node scripts/verify.mjs` | 0 errors, 0 warnings |
| `npm run react:typecheck` | 通过 |
| `npm run react:test` | 51 个文件 / 331 个用例全部通过 |
| `npm run react:build` | 通过，入口自检通过 |

### 阶段 F：表单与选择类（任务 #10，已完成）

- `Segmented`（2–5 项同宽、1px 边容器、选中 action 填充 + on-action、roving 键漫游）、`Rate`（5 线描图形 + 文字结果、←/→ 调整）、`Slider`（44 命中区、2px 轨道、16px 滑钮、48 等宽当前值、分档刻度、Home/End）、`InputNumber`（步进边界禁用、精度/步长）。
- `Search`（下划线/方框 + 放大镜 + 清除、300ms 防抖、空结果 role=status）、`AutoComplete`（匹配段 500 字重、上下键 + Enter 回填、禁用跳过）。
- `Upload`（拖拽区 1px 虚线 + 2px 圆角、成功/失败状态 + 重试）、`Form`（单列优先、≥768 两列、字段 20 分组 32、提交校验 + 滚动聚焦首个错误）、`FormGroup`。
- 修复 `Input` 真 a11y 缺陷：suffix 包装层不再 `aria-hidden`（可能含交互控件）；Rate/Segmented 的 onChange 统一 (next, prev) 双参数。
- recipes 追加表单字面取值变量（rate 24 / slider hit 44·track 2·knob 16·value 48·min 200 / input-number 96 / autocomplete 200）；主题已重新生成。

### 阶段 G：联调与文档同步（任务 #11，已完成）

- `dev/main.tsx` playground 全量重写：渲染全部 53 个导出组件的变体与状态（含 OverlaySection / FeedbackSection 的交互态），`react:typecheck` 0 错误；联调中发现并补上 `InputNumber / Segmented / Rate / Slider` 漏登记 `index.ts` 的缺口。
- README 同步：「已实现」改为 53 个导出分组清单、「尚未实现」更新为剩余复杂控件、Roadmap 勾选浮层与表单两批、目录注释更新。
- 视觉抽测尝试：无头 Chrome 在本机沙箱网络服务崩溃，深浅截图未做成；以 typecheck + 331 用例 + build 入口自检替代，待有浏览器环境时用 `npm run react:dev` 补人工抽测。

### 阶段 H：复杂控件批次（无编号，已完成）

- `Calendar`（月视图 7 列、今天描边、选中 action 填充、事件点 4px、←→↑↓/Home/End/PageUp·Down 键盘、disabledDate 可读不可选；`_date.ts` 最小日期工具）+ `DatePicker`（手输 + Floating 月历面板、Enter/Esc、aria-expanded/haspopup）。
- `Tree`（扁平渲染 + aria-level、缩进 24/层、展开箭头为可访问按钮、checkable 父子联动 + 半选 mixed、上下/左右/Enter 键盘）；`TreeSelect`（树面板复用 Tree、触发器回显祖先路径弱化）；`Cascader`（分列面板、activeKey 驱动列展开、已选路径可视化、左右切列）。
- `Transfer`（双栏 listbox、勾选 → 移动按钮边界禁用、表头 12px 计数 aria-live、禁用项不可移、窄屏上下布局）。
- `Table`（表头 12px 大写 sticky、行高 64/48、数字右对齐等宽、排序 aria-sort 三态、行选择全选半选、空态保留表头、树数据缩进 24/层 + aria-expanded、>100 行虚拟滚动 + 恒定行高占位、列设置显示隐藏持久化 localStorage + onSettingsChange 提示、固定列 sticky 双层 z：表头 overlay / 单元格 sticky）。
- recipes 追加复杂控件字面取值（calendar 44·dot 4 / datepicker 176 / tree-select·cascader 320·160 / transfer 200·280 / table 64·48·480·64）；主题已重新生成。
- playground 补 ComplexSection 全量渲染七个新组件。

### 阶段 I：其余已登记组件（无编号，已完成）

- `Anchor`（侧边目录两级、滚动联动高亮取偏移线以上最后区块、当前项 action 文字 + 1px 左边线恒占位防位移、点击平滑滚动尊重 reduced-motion、`aria-current`；条目点击区经 `ax-hit-area` 外扩 44）。
- `Carousel`（固定比例容器 16:9、translateX 轨道、指示点 4px 当前 action、左右箭头 + 键盘 ←→、`interval` 底线 5000ms 且提供暂停按钮、reduced-motion 强制关自动播放并去位移过渡、单张不渲染控件、幻灯片 `aria-roledescription` + `aria-hidden` 双信号）。
- `Image`（固定比例容器防抖动、加载占位、失败 = 同比例 1px 虚线框 + 「加载失败 · 点击重试」整块可点、`alt` 必填、点击原图弹 Modal 预览、`preview` 可关）。
- `TimePicker`（手输 + Floating 时/分双列面板、列宽 64 / 高 320、选中 action 文字 + 左 1px 竖线、列内 ↑↓/Home/End 漫游、Enter 规范化提交手输、Esc 关闭、`minuteStep` 间隔、onChange (next, prev) 双参数）。
- recipes 追加：carousel dot 4 / ratio 16:9、image ratio 16:9、timepicker 176·64·320；主题已重新生成。
- playground 新增 MediaSection 渲染四组件（Anchor 挂三个真实锚点块、成功图与必然失败图并排）。
- 测试教训复用：jsdom 无 `scrollIntoView`（beforeEach 手动挂桩、afterEach 删除）；`getByText` 命中最内层内容元素，容器断言用 `closest("[role='group']")`；时/分双列同名 option 须用 `within(listbox)` 限定作用域。
- 基线：verify 0 errors、typecheck 0 错误、**62 文件 / 384 用例全过**、build + 入口自检通过。改动仍未提交 git。

### 阶段 J：规范收官三组件（无编号，已完成）

- `BackTop`（40px 方框按钮 + 上箭头、滚动 > 400px 出现且 `visibilityHeight` 可调、固定右下 24、出现/消失只做透明度 + aria-hidden/tabindex 同步、点击平滑回顶尊重 reduced-motion）。
- `FloatButton`（48px action 底反色图标方按钮、五态同 Button、可选 8px danger 圆点徽标、固定右下 BackTop 上方 56）+ `FloatButtonGroup`（纵向堆叠固定角落，组内按钮转 static，同屏 ≤ 1 组）。
- `Banner`（页面顶部全宽、16px 四态状态图标 + 文案 + 操作插槽、内边距 12×20、1px 下边线、closable 关闭 + `storageKey` 偏好 localStorage 持久化、`urgent` 转 role="alert" 否则 status）。
- recipes 追加 backtop-inset 24 / floatbutton-gap 56；主题已重新生成。
- playground 新增 AffixSection（三条 Banner 变体 + BackTop + FloatButtonGroup 悬浮演示）。
- 测试教训复现：aria-hidden 元素 role 查询一律排除，BackTop 隐藏态断言用 DOM 查询。
- 基线：verify 0 errors、typecheck 0 错误、**65 文件 / 396 用例全过**、build + 入口自检通过。**规范 58 类组件契约至此全部覆盖**（68 个导出）。改动仍未提交 git。
