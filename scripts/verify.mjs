#!/usr/bin/env node
/**
 * 规范包一致性校验：token 表 ↔ 预览 CSS、组件页锚点、WCAG 对比度、违禁样式、JSON 有效、引用完整。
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
