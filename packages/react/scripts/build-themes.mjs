#!/usr/bin/env node
/**
 * 主题文件生成（当前只有 song-aesthetic）：styles/<风格>/preview/theme.css 的 :root 与 [data-theme="dark"] 两个 token 块
 *          + packages/react/src/styles/recipes/<风格>.css 的组件变量（组件表里无法用 token 表达的取值）
 *          → packages/react/src/styles/themes/<风格>.css（生成物，不手改，已 gitignore）
 *
 * 颜色 token 的唯一来源是 style.md 的 Token 表；preview/theme.css 与它的一致性由 scripts/verify.mjs 保证，
 * 所以这里只做「抽取 + 拼接」，不复制任何数值，避免规范与实现之间出现第二份手抄。
 *
 * 用法：node scripts/build-themes.mjs
 * 也可作为模块：import { buildThemeCss, STYLE_NAMES } from "./scripts/build-themes.mjs"
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
export const PKG_ROOT = join(here, "..");
export const REPO_ROOT = join(PKG_ROOT, "..", "..");
export const STYLE_NAMES = ["song-aesthetic"];

/** 取出选择器所在整行开头、与之完全对应的顶层块（含花括号） */
function extractBlock(css, selector) {
  const lines = css.split("\n");
  const start = lines.findIndex((l) => l.trim() === `${selector} {`);
  if (start === -1) throw new Error(`未找到顶层块：${selector}`);
  let depth = 0;
  const out = [];
  for (let i = start; i < lines.length; i++) {
    const line = lines[i];
    out.push(line);
    for (const ch of line) {
      if (ch === "{") depth++;
      else if (ch === "}") depth--;
    }
    if (depth === 0 && out.length) return out.join("\n");
  }
  throw new Error(`块 "${selector}" 未闭合`);
}

/** 生成某一风格的完整主题 CSS 文本 */
export function buildThemeCss(name, repoRoot = REPO_ROOT) {
  const previewCss = join(repoRoot, "styles", name, "preview", "theme.css");
  const recipeCss = join(PKG_ROOT, "src", "styles", "recipes", `${name}.css`);
  if (!existsSync(previewCss)) throw new Error(`缺 ${previewCss}`);
  if (!existsSync(recipeCss)) throw new Error(`缺 ${recipeCss}`);

  const css = readFileSync(previewCss, "utf8");
  const tokens = [extractBlock(css, ":root"), extractBlock(css, '[data-theme="dark"]')];
  const recipe = readFileSync(recipeCss, "utf8");
  return [
    `/* 由 packages/react/scripts/build-themes.mjs 生成，请勿手改。来源：styles/${name}/style.md（经 preview/theme.css）+ recipes/${name}.css */`,
    ...tokens,
    "",
    "/* 组件变量：取值来自该风格 style.md 的组件表 */",
    recipe.trim(),
    "",
  ].join("\n");
}

function main() {
  const outDir = join(PKG_ROOT, "src", "styles", "themes");
  mkdirSync(outDir, { recursive: true });
  for (const name of STYLE_NAMES) {
    writeFileSync(join(outDir, `${name}.css`), buildThemeCss(name));
  }
  console.log(`已生成主题：${STYLE_NAMES.join(", ")} → src/styles/themes/`);
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isMain) {
  main();
}
