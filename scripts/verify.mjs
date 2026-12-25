#!/usr/bin/env node
/**
 * 规范包一致性校验：token 表 ↔ 预览 CSS、组件页锚点、WCAG 对比度、违禁样式、JSON 有效、引用完整；
 * 组件样式检查（第 7 项）已随组件库迁至独立仓库 WeUI-react（scripts/verify-css.mjs）；本脚本保留该检查逻辑，仅当目录存在时生效。
 * 用法：node scripts/verify.mjs [项目根目录]（缺省为仓库根）
 * 也可作为模块：import { runVerify } from "./scripts/verify.mjs"
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

export const COLOR_NAMES = ["bg", "surface", "surface-muted", "text", "text-muted", "text-inverse", "border",
  "border-strong", "action", "action-hover", "action-active", "on-action", "focus-ring",
  "danger", "danger-hover", "warning", "success", "selection", "scrim"];

export const COMPONENT_NAMES = ["Button", "Link", "Input", "Textarea", "Select", "Checkbox / Radio", "Switch",
  "Search", "Upload", "Tag", "Avatar", "Card", "Divider", "Table", "List",
  "Descriptions", "Typography", "Alert", "Toast", "Modal", "Drawer", "Tooltip", "Notification",
  "Result", "Empty", "Skeleton", "Progress", "Badge / Spinner / Kbd", "Badge 计数",
  "Tabs", "Breadcrumb", "Pagination", "Steps", "Accordion", "Menu", "Dropdown",
  "Anchor", "Segmented", "InputNumber", "Slider", "DatePicker", "Popover",
  "Popconfirm", "Cascader / TreeSelect", "AutoComplete", "Transfer", "Tree", "Rate",
  "Calendar", "Timeline", "Statistic", "Carousel", "Image", "Form",
  "Layout / Grid / Space", "BackTop", "FloatButton / FAB", "Banner"];

// 组件库已迁至独立仓库 WeUI-react；目录不存在（npm 安装的规范包即如此）时自动跳过第 7 项
const themeSource = existsSync(join(here, "..", "packages", "react", "scripts", "build-themes.mjs"))
  ? await import("../packages/react/scripts/build-themes.mjs")
  : null;

const CONTRAST_COMBOS = [
  ["text", "bg|surface", 4.5], ["text-muted", "bg|surface", 4.5],
  ["on-action", "action", 4.5], ["danger", "bg|surface", 4.5],
  ["warning", "bg|surface", 4.5], ["success", "bg|surface", 4.5],
  ["focus-ring", "bg", 3.0], ["border-strong", "bg|surface", 3.0],
];

function parseStyleColors(mdText) {
  const light = {}, dark = {};
  let seen = false;
  const nameAlt = COLOR_NAMES.join("|");
  const rowRe = new RegExp(`^\\|\\s*(${nameAlt})\\s*\\|\\s*(#\\w+)\\s*\\|\\s*(#\\w+)\\s*\\|`);
  for (const line of mdText.split("\n")) {
    if (line.startsWith("| Token |")) { seen = true; continue; }
    if (!seen) continue;
    const m = line.match(rowRe);
    if (m) { light[m[1]] = m[2]; dark[m[1]] = m[3]; }
    else if (line.startsWith("|") && !line.startsWith("|--")) break;
  }
  return [light, dark];
}

function lum(h) {
  const f = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const [r, g, b] = [1, 3, 5].map((i) => f(parseInt(h.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
  const la = lum(a), lb = lum(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** 把注释替换成等长的空白：既能忽略注释内容，又不改变行号 */
function blankCssComments(cssText) {
  return cssText.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
}

/** 取出文本中所有「--name:」形式的自定义属性名 */
function declaredCustomProps(cssText) {
  return new Set([...blankCssComments(cssText).matchAll(/(?<![\w-])(--[\w-]+)\s*:/g)].map((m) => m[1]));
}

/** 取出文本中所有 var(--name) 引用的自定义属性名 */
function usedCustomProps(cssText) {
  return new Set([...blankCssComments(cssText).matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1]));
}

/** 递归收集目录下的 .css 文件 */
function walkCss(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkCss(full));
    else if (entry.name.endsWith(".css")) out.push(full);
  }
  return out;
}

// 组件样式里「取值必须来自变量」的属性：字号 / 字重 / 行高 / 字距 / 间距 / 尺寸 / 描边 / 层级 / 动效
const DIMENSION_PROPS = new Set([
  "font-size", "font-weight", "line-height", "letter-spacing", "gap", "column-gap", "row-gap",
  "width", "height", "border-radius", "outline-offset", "z-index", "animation-duration",
  "top", "right", "bottom", "left",
]);
const isDimensionProp = (prop) =>
  DIMENSION_PROPS.has(prop) || /^(padding|margin|border|outline-width|inset|transition(-duration)?|min-|max-)[a-z-]*$/.test(prop);

/**
 * 声明值里「没走变量」的带单位字面量（0 除外）。
 * 去掉 var(...) 与函数名后再找，所以 calc(100% - 8px) 这种藏在函数里的字面量同样会被发现。
 */
function unitLiterals(value) {
  const leftovers = value
    .replace(/var\(([^()]*)\)/g, " ")
    .replace(/calc|max|min|clamp|translate[xy]?|rotate|scale/g, " ")
    .replace(/[(),]/g, " ");
  return leftovers
    .split(/\s+/)
    .filter((t) => /^-?\d*\.?\d+(px|ms|s|em|rem)$/.test(t) && parseFloat(t) !== 0);
}

/**
 * 7. packages/react 组件样式（仅当仓库内存在该包时检查）
 *  a) 不出现字面色值；b) 不出现阴影 / 滤镜；c) z-index 只用语义层级 token；
 *  d) 字号 / 间距 / 尺寸 / 描边 / 动效的取值必须来自变量；
 *  e) 组件样式引用的每个 var(--x) 都能在主题（token + 组件变量）或组件样式自身找到定义；
 *  f) style.css 引入了 components/ 下每一个 CSS 与 base.css；
 *  g) 磁盘上的主题文件与重新生成的结果一致（过期则提示重新生成）。
 */
function checkReactStyles(root, errors, warns, themeSource) {
  const pkg = join(root, "packages", "react");
  const compDir = join(pkg, "src", "components");
  const stylesDir = join(pkg, "src", "styles");
  if (!existsSync(compDir) || !existsSync(stylesDir)) return;

  const rel = (file) => file.slice(pkg.length + 1);
  const cssFiles = [...walkCss(compDir), join(stylesDir, "base.css")].filter(existsSync).sort();
  const declaredInStyles = new Set();
  const usedInStyles = new Set();

  for (const file of cssFiles) {
    const css = blankCssComments(readFileSync(file, "utf8"));
    for (const name of declaredCustomProps(css)) declaredInStyles.add(name);
    for (const name of usedCustomProps(css)) usedInStyles.add(name);

    // 用后行断言而不是捕获分隔符：捕获会把上一条声明的结尾分号吃掉，导致隔一条漏一条
    const declRe = /(?<=^|[;{}\n])\s*([a-z-]+)\s*:\s*([^;{}]+);/g;
    let m;
    while ((m = declRe.exec(css))) {
      const prop = m[1];
      const value = m[2].trim();
      const line = css.slice(0, m.index).split("\n").length;
      const at = `[react] ${rel(file)}:${line}`;
      if (/(^|[^\w-])#[0-9a-fA-F]{3,8}\b/.test(value) || /\b(rgba?|hsla?)\(/.test(value))
        errors.push(`${at} ${prop} 出现字面色值: ${value.slice(0, 40)}`);
      // 阴影只能取语义层级 token（--elevation-sm/md/lg），不得手写
      if (prop === "box-shadow" && value !== "none" && !/^var\(--elevation-[a-z]+\)$/.test(value))
        errors.push(`${at} box-shadow 未使用语义阴影 token: ${value.slice(0, 40)}`);
      if (/^(text-shadow|filter)$/.test(prop) && value !== "none")
        errors.push(`${at} ${prop} 出现阴影或滤镜: ${value.slice(0, 40)}`);
      if (prop === "z-index" && !/^var\(--z-[\w-]+\)$/.test(value))
        errors.push(`${at} z-index 未使用语义层级 token: ${value}`);
      if (prop === "outline" && /none/.test(value))
        errors.push(`${at} outline: none 会去掉焦点环`);
      // 尺寸取值检查只针对组件样式；base.css 是基础设施（焦点环常量、点击区外扩、视觉隐藏），不在此列
      if (file.startsWith(compDir) && isDimensionProp(prop)) {
        const literals = unitLiterals(value);
        if (literals.length)
          errors.push(`${at} ${prop} 使用了字面尺寸 ${literals.join(" ")}，应改为 var(--…)`);
      }
    }
  }

  // 主题：直接调用生成逻辑得到「应有的定义」，不依赖磁盘上是否已生成
  const themeNames = new Set();
  if (!themeSource) errors.push("[react] 缺 packages/react/scripts/build-themes.mjs，无法校验主题");
  else {
    for (const style of themeSource.STYLE_NAMES) {
      try {
        const css = themeSource.buildThemeCss(style, root);
        for (const name of declaredCustomProps(css)) themeNames.add(name);
        const onDisk = join(stylesDir, "themes", `${style}.css`);
        if (!existsSync(onDisk)) warns.push(`[react] 主题文件未生成（npm run themes）：${rel(onDisk)}`);
        else if (readFileSync(onDisk, "utf8") !== css)
          warns.push(`[react] 主题文件已过期，请重新生成：${rel(onDisk)}`);
      } catch (e) {
        errors.push(`[react] 主题生成失败（${style}）: ${e.message}`);
      }
    }
  }
  for (const name of usedInStyles) {
    if (!themeNames.has(name) && !declaredInStyles.has(name))
      errors.push(`[react] 组件样式引用了未定义的变量 var(${name})`);
  }

  // style.css 必须引入 base.css 与每一个组件 CSS
  const entryPath = join(stylesDir, "style.css");
  if (!existsSync(entryPath)) errors.push("[react] 缺 src/styles/style.css");
  else {
    const entry = blankCssComments(readFileSync(entryPath, "utf8"));
    const imported = new Set(
      [...entry.matchAll(/@import\s+["']([^"']+)["']/g)].map((m) => join(dirname(entryPath), m[1])),
    );
    for (const file of cssFiles) {
      if (!imported.has(file)) errors.push(`[react] style.css 未引入 ${rel(file)}`);
    }
  }

  const unused = [...declaredInStyles].filter((n) => !usedInStyles.has(n) && !themeNames.has(n));
  if (unused.length) warns.push(`[react] 组件样式声明了但未被引用的变量: ${unused.join(", ")}`);
}

function parseCssVars(cssText, block) {
  const esc = block.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const m = cssText.match(new RegExp(esc + "\\s*\\{([\\s\\S]*?)\\}"));
  if (!m) return {};
  return Object.fromEntries([...m[1].matchAll(/(--color-[\w-]+):\s*(#[0-9A-Fa-f]+)/g)]
    .map((x) => [x[1], x[2]]));
}

export function runVerify(root = join(here, "..")) {
  const errors = [], warns = [];
  const stylesDir = join(root, "styles");

  // 1. JSON 有效
  for (const jf of ["tokens/design-tokens.json", "references/a11y-checklist.json"]) {
    try { JSON.parse(readFileSync(join(root, jf), "utf8")); }
    catch (e) { errors.push(`${jf}: JSON 无效 ${e.message}`); }
  }

  // 2. design-tokens 键集合
  let dt = null;
  try {
    dt = JSON.parse(readFileSync(join(root, "tokens/design-tokens.json"), "utf8"));
    const keys = (mode) => new Set(Object.entries(dt[mode]).flatMap(([g, grp]) => Object.keys(grp).map((k) => `${g}.${k}`)));
    const lightKeys = keys("light"), darkKeys = keys("dark");
    const extra = [...darkKeys].filter((k) => !lightKeys.has(k));
    if (extra.length) errors.push(`dark 键集合超出 light：${extra.join(", ")}`);
  } catch { /* 已在步骤 1 报错 */ }

  const styles = existsSync(stylesDir)
    ? readdirSync(stylesDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()
    : [];
  if (!styles.length) errors.push("未找到 styles/ 下的任何风格包目录");

  for (const name of styles) {
    const dir = join(stylesDir, name);
    const mdPath = join(dir, "style.md");
    const cssPath = join(dir, "preview/theme.css");
    const md = existsSync(mdPath) ? readFileSync(mdPath, "utf8") : "";
    const css = existsSync(cssPath) ? readFileSync(cssPath, "utf8") : "";
    if (!md) errors.push(`[${name}] 缺 style.md`);
    if (!css) errors.push(`[${name}] 缺 preview/theme.css`);

    // 3. style.md 颜色表 ↔ theme.css 变量
    const [light, dark] = parseStyleColors(md);
    const rootVars = parseCssVars(css, ":root");
    const darkVars = parseCssVars(css, '[data-theme="dark"]');
    for (const nm of COLOR_NAMES) {
      const key = `--color-${nm}`;
      if (!(nm in light)) errors.push(`[${name}] style.md 缺 token ${nm}`);
      if (!(key in rootVars)) errors.push(`[${name}] theme.css :root 缺 ${key}`);
      else if (nm in light && rootVars[key].toUpperCase() !== light[nm].toUpperCase())
        errors.push(`[${name}] ${key} 浅色不一致: md=${light[nm]} css=${rootVars[key]}`);
      if (!(key in darkVars)) errors.push(`[${name}] theme.css dark 缺 ${key}`);
      else if (nm in dark && darkVars[key].toUpperCase() !== dark[nm].toUpperCase())
        errors.push(`[${name}] ${key} 深色不一致: md=${dark[nm]} css=${darkVars[key]}`);
    }

    // 3b. WCAG 对比度：正文 4.5:1，图形/焦点 3:1
    for (const [mode, pal] of [["浅", light], ["深", dark]]) {
      for (const [tok, bgs, need] of CONTRAST_COMBOS) {
        for (const bg of bgs.split("|")) {
          const fg = pal[tok];
          if (fg && pal[bg] && /^#[0-9a-fA-F]{6}$/.test(fg)) {
            const r = ratio(fg, pal[bg]);
            if (r < need) errors.push(`[${name}] ${mode} ${tok} on ${bg} = ${r.toFixed(2)}:1 < ${need}`);
          }
        }
      }
    }

    // 3c. style.md 组件行齐全
    const missing = COMPONENT_NAMES.filter((n) => !md.includes(`\n| ${n} |`));
    if (missing.length) errors.push(`[${name}] style.md 缺组件行: ${missing.join(", ")}`);

    // 4. 组件页：侧栏链接 ↔ 锚点小节
    const compPath = join(dir, "preview/components.html");
    if (existsSync(compPath)) {
      const html = readFileSync(compPath, "utf8");
      const links = new Set([...html.matchAll(/class="side-link"[^>]*href="#([\w-]+)"/g)].map((m) => m[1]));
      const ids = new Set([...html.matchAll(/<section class="(?:comp|spec)" id="([\w-]+)"/g)].map((m) => m[1]));
      const N = COMPONENT_NAMES.length;
      if (links.size !== N) errors.push(`[${name}] 侧栏链接 ${links.size} != ${N}`);
      if (ids.size !== N) errors.push(`[${name}] 组件小节 ${ids.size} != ${N}`);
      if (links.size === ids.size) {
        const missLink = [...ids].filter((x) => !links.has(x));
        const missId = [...links].filter((x) => !ids.has(x));
        if (missLink.length || missId.length)
          errors.push(`[${name}] 锚点不匹配: 缺链接 ${missLink.join(", ")}, 缺小节 ${missId.join(", ")}`);
      }
    }

    // 5. 违禁样式：elevation 无效的包禁一切阴影；有 elevation 的包只允许 var(--elevation-*) 形式
    const elev = css.match(/--elevation-lg:\s*([^;]+);/);
    const elevActive = !!elev && !elev[1].includes("transparent") && !elev[1].includes("none");
    const cssLines = css.split("\n");
    for (let i = 0; i < cssLines.length; i++) {
      const line = cssLines[i];
      const m = line.match(/box-shadow:\s*([^;]+);/);
      if (m) {
        const val = m[1].trim();
        const ok = val === "none" || (elevActive && /^var\(--elevation-(sm|md|lg)\)$/.test(val));
        if (!ok) errors.push(`[${name}] theme.css:${i + 1} 阴影不合规: ${val.slice(0, 40)}`);
      }
      if (line.includes("linear-gradient(") && !line.includes("repeating"))
        warns.push(`[${name}] theme.css:${i + 1} 出现渐变`);
    }

    // 6. 页面引用与遗留文件
    const preview = join(dir, "preview");
    if (existsSync(preview)) {
      for (const f of readdirSync(preview).filter((f) => f.endsWith(".html"))) {
        const t = readFileSync(join(preview, f), "utf8");
        if (!t.includes("theme.css?v=")) warns.push(`[${name}] ${f} 未带 theme.css 版本参数`);
        if (t.includes("dark.html") || t.includes("theme.dark.css"))
          errors.push(`[${name}] ${f} 引用已删除的深色文件`);
      }
    }
  }

  checkReactStyles(root, errors, warns, themeSource);

  return { errors, warns, styles };
}

export function report(root) {
  const { errors, warns, styles } = runVerify(root);
  console.log(`检查 styles/${styles.join(",") || "*"} 完成`);
  for (const w of warns) console.log("WARN:", w);
  for (const e of errors) console.log("FAIL:", e);
  console.log(`\n${errors.length} errors, ${warns.length} warnings`);
  return errors.length;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) process.exit(report(process.argv[2] ? resolve(process.argv[2]) : undefined) ? 1 : 0);
