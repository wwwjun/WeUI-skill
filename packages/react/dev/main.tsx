/**
 * 开发预览（playground）：`npm run react:dev` 后打开终端提示的地址。
 * 展示全部组件在宋代美学下的变体与状态，供人工对照 styles/song-aesthetic/style.md 抽测。
 */
import { StrictMode, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "../src/styles/style.css";
import "../src/styles/themes/song-aesthetic.css";
import {
  Accordion,
  Alert,
  applyTheme,
  AutoComplete,
  Avatar,
  AvatarGroup,
  BackTop,
  Badge,
  Banner,
  Breadcrumb,
  Button,
  Calendar,
  Carousel,
  Card,
  Anchor,
  Cascader,
  CheckGroup,
  Checkbox,
  Code,
  Col,
  CopyButton,
  DatePicker,
  Descriptions,
  Divider,
  Drawer,
  Dropdown,
  Empty,
  FloatButton,
  FloatButtonGroup,
  Form,
  FormGroup,
  getTheme,
  Icon,
  Image,
  Input,
  InputNumber,
  Kbd,
  Layout,
  Link,
  List,
  Mark,
  Menu,
  Modal,
  Notification,
  Pagination,
  Paragraph,
  Popconfirm,
  Popover,
  Progress,
  Radio,
  Rate,
  Result,
  Row,
  Search,
  Segmented,
  Select,
  Skeleton,
  Slider,
  Space,
  Spinner,
  Statistic,
  Steps,
  Switch,
  Table,
  Tabs,
  Tag,
  Text,
  THEME_ATTRIBUTE,
  Textarea,
  Timeline,
  TimePicker,
  Title,
  Toast,
  Upload,
  Tooltip,
  Transfer,
  Tree,
  TreeSelect,
} from "../src/index";

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section>
      <h2>{title}</h2>
      {note && <p>{note}</p>}
      {children}
    </section>
  );
}

const mountOptions = [
  { value: "shan", label: "山水画" },
  { value: "hua", label: "花鸟册" },
  { value: "ren", label: "人物卷" },
  { value: "mo", label: "墨竹" },
];

const tabItems = [
  { key: "shan", label: "山水" },
  { key: "hua", label: "花鸟" },
  { key: "ren", label: "人物", disabled: true },
];

function OverlaySection() {
  const [modal, setModal] = useState(false);
  const [drawer, setDrawer] = useState(false);
  return (
    <Section title="Dropdown / Tooltip / Popover / Popconfirm / Menu / Modal / Drawer" note="浮层五连：锚点面板 + 模态层；Tooltip 悬停或聚焦">
      <div className="row">
        <Dropdown
          trigger={<Button>更多操作</Button>}
          items={[
            { key: "share", label: "分享" },
            { key: "rename", label: "重命名" },
            { key: "del", label: "删除", danger: true },
          ]}
        />
        <Tooltip title="装裱术语：以薄纸托画心">
          <Button variant="ghost">悬停提示</Button>
        </Tooltip>
        <Popover trigger={<Button variant="ghost">说明</Button>} title="装裱说明" content="以宋锦包边，四角加护。" />
        <Popconfirm trigger={<Button variant="danger">删除画卷</Button>} title="确定删除？" description="删除后不可恢复。" danger onConfirm={() => undefined} />
        <Menu
          trigger={<Button variant="ghost">菜单</Button>}
          defaultSelectedKey="shan"
          entries={[
            { type: "group", key: "g1", title: "画类", items: [{ key: "shan", label: "山水" }, { key: "hua", label: "花鸟" }] },
            { key: "ren", label: "人物", icon: "right" },
          ]}
        />
        <Button onClick={() => setModal(true)}>打开对话框</Button>
        <Button onClick={() => setDrawer(true)}>打开侧栏</Button>
      </div>
      <Modal open={modal} title="题跋考证" confirm onCancel={() => setModal(false)} onOk={() => setModal(false)}>
        <Paragraph>此卷经明人重裱，原签已失。</Paragraph>
      </Modal>
      <Drawer open={drawer} title="画卷清单" onClose={() => setDrawer(false)}>
        <Paragraph>共 12 卷，其中 3 卷待修复。</Paragraph>
      </Drawer>
    </Section>
  );
}

function ComplexSection() {
  const tableColumns = [
    { key: "title", title: "画作" },
    { key: "author", title: "作者" },
    { key: "year", title: "年份", align: "right" as const, sorter: (a: Record<string, unknown>, b: Record<string, unknown>) => Number(a.year) - Number(b.year) },
  ];
  const tableData = [
    { key: "r1", title: "溪山行旅", author: "范宽", year: 1000, children: [{ key: "r1a", title: "仿本 A", author: "佚名", year: 1500 }] },
    { key: "r2", title: "早春图", author: "郭熙", year: 1072 },
    { key: "r3", title: "千里江山", author: "王希孟", year: 1113 },
  ];
  const treeData = [
    { key: "song", title: "宋代", children: [{ key: "fan", title: "范宽" }, { key: "guo", title: "郭熙" }] },
    { key: "yuan", title: "元代" },
  ];
  const cascaderOptions = [
    { key: "song", title: "宋代", children: [{ key: "fan", title: "范宽" }, { key: "guo", title: "郭熙" }] },
    { key: "yuan", title: "元代" },
  ];
  const transferData = [
    { key: "shan", title: "山水" },
    { key: "hua", title: "花鸟" },
    { key: "ren", title: "人物" },
    { key: "mo", title: "墨竹" },
  ];
  return (
    <Section title="Calendar / DatePicker / Tree / TreeSelect / Cascader / Transfer / Table" note="复杂控件族；Table 含排序 / 树数据 / 列设置持久化">
      <div className="row" style={{ alignItems: "flex-start", flexWrap: "wrap" }}>
        <Calendar defaultValue="2026-01-15" events={["2026-01-20"]} />
        <DatePicker defaultValue="2026-01-15" />
        <Tree data={treeData} defaultExpandedKeys={["song"]} checkable defaultCheckedKeys={["fan"]} />
      </div>
      <div className="row">
        <TreeSelect data={treeData} defaultValue="fan" />
        <Cascader options={cascaderOptions} />
        <Transfer data={transferData} defaultTargetKeys={["mo"]} />
      </div>
      <Table columns={tableColumns} data={tableData} selectable defaultSelectedKeys={["r1a"]} settingsKey="play-table" size="md" />
    </Section>
  );
}

function MediaSection() {
  const anchorItems = [
    { key: "a", title: "题跋", href: "#play-anchor-a" },
    { key: "b", title: "鉴藏", href: "#play-anchor-b" },
    { key: "c", title: "著录", href: "#play-anchor-c" },
  ];
  return (
    <Section title="Anchor / Carousel / Image / TimePicker" note="目录联动高亮；轮播 5s 自动播放可暂停；图片固定比例 + 失败重试 + 预览">
      <div className="row" style={{ alignItems: "flex-start", flexWrap: "wrap" }}>
        <Anchor
          ariaLabel="画卷目录"
          items={anchorItems.map((item) => ({ ...item, children: [{ key: `${item.key}-1`, title: `${item.title} · 子目`, href: item.href }] }))}
        />
        <div style={{ display: "grid", gap: "var(--space-lg)", minWidth: 240 }}>
          <div id="play-anchor-a" style={{ padding: "var(--space-sm)", border: "1px solid var(--color-border)" }}>题跋：行书十二行</div>
          <div id="play-anchor-b" style={{ padding: "var(--space-sm)", border: "1px solid var(--color-border)" }}>鉴藏：项元汴诸印</div>
          <div id="play-anchor-c" style={{ padding: "var(--space-sm)", border: "1px solid var(--color-border)" }}>著录：《石渠宝笈》</div>
        </div>
        <TimePicker defaultValue="09:30" />
      </div>
      <div className="row" style={{ alignItems: "flex-start", flexWrap: "wrap" }}>
        <div style={{ width: 320 }}>
          <Carousel
            ariaLabel="馆藏轮播"
            slides={[
              <div key="1" style={{ padding: "var(--space-xl)", textAlign: "center" }}>《溪山行旅》</div>,
              <div key="2" style={{ padding: "var(--space-xl)", textAlign: "center" }}>《早春图》</div>,
              <div key="3" style={{ padding: "var(--space-xl)", textAlign: "center" }}>《千里江山》</div>,
            ]}
          />
        </div>
        <div style={{ width: 240 }}>
          <Image src="https://dummyimage.com/640x360/43554A/FBF8F0&text=AxImage" alt="青瓷碗示例图" />
        </div>
        <div style={{ width: 240 }}>
          <Image src="https://broken.example/none.png" alt="必然失败图" preview={false} />
        </div>
      </div>
    </Section>
  );
}

function AffixSection() {
  return (
    <Section title="BackTop / FloatButton / Banner" note="滚动 > 400px 出现；悬浮按钮 BackTop 上方 56；横幅可关闭并持久化">
      <div style={{ display: "grid", gap: "var(--space-sm)", maxWidth: 720 }}>
        <Banner closable storageKey="play-maintenance">
          馆藏系统将于本周日 02:00–04:00 停机维护。
        </Banner>
        <Banner variant="success" action={<Link href="#">查看公告</Link>}>
          新增三卷宋画高清影像已上线。
        </Banner>
        <Banner variant="danger" urgent>
          网络异常，部分影像暂时无法加载。
        </Banner>
      </div>
      <div className="row">
        <span style={{ color: "var(--color-text-muted)", fontSize: "var(--text-sm)" }}>
          右下角悬浮：BackTop（滚动后出现）+ FloatButtonGroup（主操作 + dot 次操作）
        </span>
      </div>
      <BackTop />
      <FloatButtonGroup>
        <FloatButton ariaLabel="新建画卷" onClick={() => undefined}>
          <Icon name="plus" />
        </FloatButton>
        <FloatButton ariaLabel="消息通知" dot onClick={() => undefined}>
          <Icon name="edit" />
        </FloatButton>
      </FloatButtonGroup>
    </Section>
  );
}

function FeedbackSection() {
  const [toast, setToast] = useState(false);
  return (
    <Section title="Toast / Notification / Progress / Skeleton" note="轻反馈不遮挡；进度三态；骨架呼吸">
      <div className="row">
        <Button onClick={() => setToast(true)}>显示提示</Button>
        <Notification defaultOpen title="画卷已生成" content="点击查看详情。" />
      </div>
      {toast && <Toast defaultOpen content="已保存到草稿箱" onOpenChange={() => setToast(false)} />}
      <div style={{ display: "grid", gap: "var(--space-md)", maxWidth: 360 }}>
        <Progress percent={62} showValue />
        <Progress percent={100} stage="已完成" />
        <Progress indeterminate label="上传中" />
        <Progress type="circle" percent={62} />
      </div>
      <Skeleton lines={3} avatar label="加载中" />
    </Section>
  );
}

function Playground() {
  const [dark, setDark] = useState(document.documentElement.getAttribute("data-theme") === "dark");
  const [note, setNote] = useState(false);

  return (
    <div className="page">
      <header className="top">
        <strong>宋代美学 · React 组件（全量联调）</strong>
        <Switch checked={dark} onChange={(e) => { setDark(e.target.checked); applyTheme(e.target.checked ? "dark" : "light"); }}>
          深色
        </Switch>
      </header>

      <Section title="Button" note="主 / 次 / 文字 / 危险；sm 32 / md 40 / lg 48；加载保留原宽">
        <div className="row">
          <Button variant="primary">保存</Button>
          <Button>取消</Button>
          <Button variant="ghost">文字按钮</Button>
          <Button variant="danger">删除</Button>
          <Button dashed>添加一项</Button>
        </div>
        <div className="row">
          <Button size="sm">小</Button>
          <Button size="md">中</Button>
          <Button size="lg">大</Button>
          <Button loading>提交中</Button>
          <Button variant="primary" disabled>已禁用</Button>
          <Button aria-label="搜索" icon={<Icon name="search" size="sm" />} />
        </div>
      </Section>

      <Section title="Typography" note="宋体标题 1–4 级；六档字号；行内 code / mark；复制按钮">
        <Title level={2}>溪山行旅图</Title>
        <Text size="sm">范宽，北宋。</Text> <Mark>绢本水墨</Mark>
        <Paragraph ellipsis copyable={{ text: "溪山行旅图 · 范宽" }}>
          大山堂堂、主峰突兀的北宋全景构图，山头作密林点缀，雨点皴法。
        </Paragraph>
        <div className="row">
          <Code>font-family: song</Code>
          <Kbd>⌘</Kbd> <Kbd>C</Kbd>
          <CopyButton text="溪山行旅图" />
        </div>
      </Section>

      <Section title="Input / Textarea / Search / InputNumber / AutoComplete" note="输入族联调；Search 防抖回车">
        <div className="grid">
          <Input label="姓名" placeholder="请输入姓名" helperText="4 到 20 个字符" />
          <Input label="邮箱" error="请输入有效的邮箱地址" defaultValue="a@b" />
          <Input label="简介" showCount maxLength={10} placeholder="最多 10 字" />
          <Textarea label="留言" showCount maxLength={60} placeholder="说点什么…" />
          <Search placeholder="检索画卷" onSearch={() => undefined} />
          <InputNumber label="件数" defaultValue={1} min={1} max={9} />
          <AutoComplete options={mountOptions} placeholder="输入建议…" />
        </div>
      </Section>

      <Section title="Checkbox / Radio / Switch / Segmented / Rate / Slider" note="选择族联调">
        <CheckGroup label="兴趣爱好">
          <Checkbox defaultChecked>书法</Checkbox>
          <Checkbox indeterminate>绘画</Checkbox>
          <Checkbox>篆刻</Checkbox>
          <Checkbox disabled>已停用</Checkbox>
        </CheckGroup>
        <CheckGroup label="装裱形式" style={{ marginTop: "var(--space-md)" }}>
          <Radio name="mount" defaultChecked>立轴</Radio>
          <Radio name="mount">手卷</Radio>
          <Radio name="mount" disabled>册页</Radio>
        </CheckGroup>
        <div className="row" style={{ marginTop: "var(--space-md)" }}>
          <Switch defaultChecked>邮件通知</Switch>
          <Switch disabled>已停用</Switch>
        </div>
        <div className="row" style={{ marginTop: "var(--space-md)" }}>
          <Segmented ariaLabel="视图" options={[{ value: "all", label: "全部" }, { value: "draft", label: "草稿" }]} />
          <Rate defaultValue={4} ariaLabel="评分" />
        </div>
        <div style={{ marginTop: "var(--space-md)", maxWidth: 320 }}>
          <Slider defaultValue={50} marks={[0, 50, 100]} ariaLabel="透明度" />
        </div>
      </Section>

      <Section title="Select / Tag / Field" note="下划线触发器；多选回显可移除">
        <div className="grid">
          <Select options={mountOptions} defaultValue={["shan"]} label="画类" />
          <Select options={mountOptions} multiple defaultValue={["shan", "hua"]} label="多选" />
        </div>
        <div className="row" style={{ marginTop: "var(--space-md)" }}>
          <Tag>山水</Tag>
          <Tag variant="soft">人物</Tag>
          <Tag variant="solid">精选</Tag>
          <Tag closable onClose={() => setNote(true)}>花鸟 ×</Tag>
          <Tag selectable defaultPressed count={12}>水墨</Tag>
          <Tag selectable count={0}>无存量</Tag>
        </div>
        {note && <p>「花鸟」的关闭回调已触发（组件库本身不移除标签，由业务决定）。</p>}
      </Section>

      <Section title="Avatar / Badge / Card / Alert / Empty / Link" note="展示族联调">
        <div className="row">
          <Avatar>苏</Avatar>
          <Avatar src="/missing.png" alt="佚名">佚</Avatar>
          <AvatarGroup max={3}>
            <Avatar>米芾</Avatar>
            <Avatar>赵佶</Avatar>
            <Avatar>黄庭坚</Avatar>
            <Avatar>蔡襄</Avatar>
          </AvatarGroup>
          <Badge count={5} overflow={99}><Button size="sm">消息</Button></Badge>
          <Badge dot dotLabel="有新内容"><Button size="sm">更新</Button></Badge>
        </div>
        <div className="row" style={{ marginTop: "var(--space-md)", alignItems: "stretch" }}>
          <Card title="雪景寒林" cover="/missing-cover.png" actions={[<Button key="a" size="sm" variant="ghost">收藏</Button>, <Button key="b" size="sm">查看</Button>]}>
            <Paragraph size="sm">传范宽作，绢本，设色。</Paragraph>
          </Card>
          <div style={{ flex: 1 }}>
            <Alert variant="info" title="提示">字画修复前需先除尘。</Alert>
            <Alert variant="danger" urgent title="湿度超标" closable>请立即开启除湿。</Alert>
            <Empty scene="no-results" title="未找到画卷" description="换个关键词试试" />
          </div>
        </div>
        <div className="row">
          <span>正文里的<Link href="#link">使用指南</Link>，以及</span>
          <Link href="#next" standalone>下一步</Link>
          <Spinner size="sm" />
          <Spinner label="正在加载" />
        </div>
        <Divider>或以下方式</Divider>
        <Divider dashed />
      </Section>

      <Section title="Tabs / Breadcrumb / Pagination / Menu 路径" note="导航族联调">
        <Breadcrumb
          items={[
            { title: "藏画", onClick: () => undefined },
            { title: "宋", onClick: () => undefined },
            { title: "范宽", onClick: () => undefined },
            { title: "溪山行旅" },
          ]}
        />
        <Tabs items={tabItems} />
        <Pagination total={86} defaultPageSize={10} showJump />
      </Section>

      <Section title="List / Accordion / Steps / Timeline" note="结构化数据联调">
        <List items={[
          { key: "1", title: "溪山行旅图", description: "北宋 · 范宽", extra: <Tag variant="soft">在展</Tag> },
          { key: "2", title: "早春图", description: "北宋 · 郭熙", actions: [{ key: "a", label: "详情" }] },
        ]} />
        <Accordion items={[
          { key: "a", title: "什么是雨点皴?", content: "以中锋直点，密集如雨。" },
          { key: "b", title: "绢本如何保存?", content: "恒温恒湿，避光。" },
        ]} />
        <Steps current={1} items={[{ key: "1", title: "除尘" }, { key: "2", title: "揭裱" }, { key: "3", title: "全色" }, { key: "4", title: "装轴" }]} />
        <Timeline items={[
          { key: "1", title: "1958 年入藏", status: "finish" },
          { key: "2", title: "2024 年修复立项", status: "process" },
          { key: "3", title: "预计 2026 年完成" },
        ]} />
      </Section>

      <Section title="Descriptions / Statistic / Result" note="键值与结果联调">
        <Descriptions bordered title="画作档案" items={[
          { key: "author", label: "作者", value: "范宽" },
          { key: "dynasty", label: "朝代", value: "北宋" },
          { key: "medium", label: "材质", value: "绢本水墨" },
        ]} />
        <div className="row">
          <Statistic title="馆藏宋画" value={1287} />
          <Statistic title="同比新增" value={3.2} precision={1} suffix="%" trend="up" />
          <Statistic title="待修复" value={23} trend="down" trendText="较上月减少" />
        </div>
        <Result status="success" title="提交成功" description="修复申请已受理。" primaryAction={<Button variant="primary">查看进度</Button>} secondaryAction={<Button>返回列表</Button>} />
      </Section>

      <Section title="Space / Row / Col / Layout / Icon" note="布局族联调">
        <Space size="md" split="·">
          <Text size="sm">竖排</Text>
          <Text size="sm">横排</Text>
          <Text size="sm">带分隔</Text>
        </Space>
        <Row gutter="md">
          <Col span={6}><div style={{ background: "var(--color-surface-muted)", padding: "var(--space-sm)" }}>span 6</div></Col>
          <Col span={6}><div style={{ background: "var(--color-surface-muted)", padding: "var(--space-sm)" }}>span 6</div></Col>
        </Row>
        <div className="row">
          <Icon name="down" /> <Icon name="check" /> <Icon name="warning" /> <Icon name="file" />
        </div>
        <div style={{ marginTop: "var(--space-md)", border: "var(--border-thin) solid var(--color-border)" }}>
        <Layout>
          <Layout.Header>画库</Layout.Header>
          <Layout>
            <Layout.Sider>筛选</Layout.Sider>
            <Layout.Content>内容</Layout.Content>
          </Layout>
        </Layout>
        </div>
      </Section>

      <OverlaySection />

      <Section title="Upload / Form" note="拖拽区虚线；提交校验 + 滚动到首个错误">
        <Upload hint="或拖拽文件到此处" multiple onPick={() => undefined} />
        <div style={{ marginTop: "var(--space-md)", maxWidth: 420 }}>
        <Form
          validate={(v): Record<string, string> => (v.title ? {} : { title: "请填写题名" })}
          onSubmit={() => undefined}
        >
          <FormGroup title="画卷登记">
            <Input label="题名" id="play-title" name="title" required />
            <InputNumber label="年代" id="play-year" name="year" />
          </FormGroup>
          <Button variant="primary" type="submit">提交</Button>
        </Form>
        </div>
      </Section>

      <FeedbackSection />
      <ComplexSection />
      <MediaSection />
      <AffixSection />
    </div>
  );
}

// 初始主题直接用库的判断顺序（已设置 → 存储 → 系统偏好），不在 playground 里重复实现
document.documentElement.setAttribute(THEME_ATTRIBUTE, getTheme());

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Playground />
  </StrictMode>,
);
