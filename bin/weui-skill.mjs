#!/usr/bin/env node
/**
 * weui-skill CLI
 *   weui-skill init --tool <claude|trae|codex|cursor|workbuddy|generic> [--global]
 *   weui-skill verify [dir]
 *   weui-skill list [dir]
 * 零依赖，Node >= 18。
 */
import { cpSync, mkdirSync, existsSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";
import { report } from "../scripts/verify.mjs";

const pkgRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const SKILL = "weui-skill";
const BUNDLE = ["SKILL.md", "styles", "references", "tokens", "scripts"];
const MARK = "weui-skill（UI 设计规范）";

const HELP = `weui-skill v${JSON.parse(readFileSync(join(pkgRoot, "package.json"), "utf8")).version}

用法：
  weui-skill init --tool <claude|trae|codex|cursor|workbuddy|generic> [--global]
      把本技能安装到对应 AI 工具的技能目录（默认当前项目，--global 装到用户全局）。
      claude   → .claude/skills/${SKILL}/（原生 SKILL.md）
      trae     → .trae/skills/${SKILL}/（原生 SKILL.md）
      codex    → .agents/skills/${SKILL}/ 并在项目根 AGENTS.md 注入指引
      cursor   → .cursor/skills/${SKILL}/ 并生成 .cursor/rules/weui-skill.mdc
      workbuddy → --global 装到 ~/.workbuddy/skills/（原生 SKILL.md）；否则 .agents/skills/ + AGENTS.md 注入
  weui-skill verify [dir]
      校验目标目录（或已安装位置）下 styles/* 的规范一致性，0 errors 才算通过。
  weui-skill list [dir]
      列出可用风格包及其版本。

示例：
  npx weui-skill init --tool claude
  npx weui-skill init --tool codex --global=false
  npx weui-skill verify
`;

function parseArgs(argv) {
  const args = { tool: "generic", global: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--tool") args.tool = argv[++i];
    else if (a === "--global") args.global = true;
    else if (a.startsWith("--global=")) args.global = !/^(false|0|no)$/i.test(a.split("=")[1]);
    else if (a === "--help" || a === "-h") args.help = true;
    else if (!a.startsWith("-") && args.dir === undefined) args.dir = a;
  }
  return args;
}

function agentNote(skillDisplay) {
  return `## ${MARK}

<!-- weui-skill 自动注入 -->
生成页面 / 组件 / UI 前，先读 \`${skillDisplay}/SKILL.md\`，并按其中「任务 → 必读路由」按需取用文件；风格唯一入口为 \`${skillDisplay}/styles/<风格>/style.md\`。产出完成后运行 \`npx weui-skill verify\`（或 \`node ${skillDisplay}/scripts/verify.mjs\`），必须 0 errors。
`;
}

function upsertAgents(projectRoot, skillDisplay) {
  const p = join(projectRoot, "AGENTS.md");
  let text = existsSync(p) ? readFileSync(p, "utf8") : "# AGENTS.md\n";
  if (text.includes(MARK)) return false;
  text = text.trimEnd() + "\n\n" + agentNote(skillDisplay) + "\n";
  writeFileSync(p, text);
  return true;
}

function writeCursorRule(projectRoot, skillDisplay) {
  const dir = join(projectRoot, ".cursor", "rules");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "weui-skill.mdc"), `---
description: UI 设计规范（weui-skill）：生成页面 / 组件前必读
globs:
alwaysApply: true
---

生成 UI 前，读 \`${skillDisplay}/SKILL.md\`，按「任务 → 必读路由」取用文件；风格唯一入口为 \`${skillDisplay}/styles/<风格>/style.md\`。
`);
}

function install(args) {
  const projectRoot = resolve(args.dir || ".");
  const t = args.tool.toLowerCase();
  let base, agents = false, cursorRule = false;
  switch (t) {
    case "claude": base = args.global ? join(homedir(), ".claude", "skills") : join(projectRoot, ".claude", "skills"); break;
    case "trae": base = args.global ? join(homedir(), ".trae", "skills") : join(projectRoot, ".trae", "skills"); break;
    case "codex": base = join(projectRoot, ".agents", "skills"); agents = true; break;
    case "cursor": base = join(projectRoot, ".cursor", "skills"); cursorRule = true; break;
    case "workbuddy":
      base = args.global ? join(homedir(), ".workbuddy", "skills") : join(projectRoot, ".agents", "skills");
      agents = !args.global;
      break;
    case "generic": base = join(projectRoot, ".agents", "skills"); agents = true; break;
    default:
      console.error(`未知工具 "${t}"。支持：claude | trae | codex | cursor | workbuddy | generic`);
      process.exit(1);
  }

  const bundleDir = join(base, SKILL);
  mkdirSync(bundleDir, { recursive: true });
  for (const item of BUNDLE) {
    const src = join(pkgRoot, item);
    if (!existsSync(src)) continue;
    cpSync(src, join(bundleDir, item), { recursive: true });
  }

  const skillDisplay = agents || cursorRule
    ? (relative(projectRoot, bundleDir) || SKILL)
    : bundleDir;

  let notes = [];
  if (agents && !args.global && upsertAgents(projectRoot, skillDisplay)) notes.push("已在 AGENTS.md 注入使用指引");
  if (cursorRule) { writeCursorRule(projectRoot, skillDisplay); notes.push("已生成 .cursor/rules/weui-skill.mdc"); }

  console.log(`已安装 ${SKILL} → ${bundleDir}`);
  for (const n of notes) console.log(n);
  console.log(`\n验证安装：npx weui-skill verify ${agents ? join(relative(projectRoot, bundleDir) || ".") : bundleDir}`);
}

function findStylesRoot(dir) {
  if (existsSync(join(dir, "styles"))) return dir;
  for (const p of [".claude/skills", ".trae/skills", ".agents/skills", ".cursor/skills"]) {
    const cand = join(dir, p, SKILL);
    if (existsSync(join(cand, "styles"))) return cand;
  }
  return null;
}

function verify(args) {
  const dir = resolve(args.dir || ".");
  const found = findStylesRoot(dir);
  if (!found && !existsSync(join(pkgRoot, "styles"))) {
    console.error(`FAIL: ${dir} 下未找到 styles/（也不在 .claude/.trae/.agents/.cursor 的已安装技能目录中）。`);
    process.exit(1);
  }
  const root = found || pkgRoot;
  if (!found) console.log("提示：当前目录未找到 styles/，已回退校验 weui-skill 内置风格包。\n");
  const bad = report(root);
  process.exit(bad ? 1 : 0);
}

function list(args) {
  const dir = resolve(args.dir || ".");
  const root = findStylesRoot(dir) || pkgRoot;
  const stylesDir = join(root, "styles");
  for (const name of readdirSorted(stylesDir)) {
    const md = readFileSync(join(stylesDir, name, "style.md"), "utf8");
    const title = (md.match(/^#\s+(.+)$/m) || [])[1] || name;
    const ver = (md.match(/^>\s*版本\s*(\S+)/m) || [])[1] || "?";
    console.log(`${name.padEnd(16)} v${ver.padEnd(6)} ${title}`);
  }
}

function readdirSorted(d) {
  return readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort();
}

const [cmd, ...rest] = process.argv.slice(2);
const args = parseArgs(rest);
if (!cmd || cmd === "--help" || cmd === "help" || args.help) {
  console.log(HELP);
} else if (cmd === "init") {
  install(args);
} else if (cmd === "verify") {
  verify(args);
} else if (cmd === "list") {
  list(args);
} else {
  console.error(`未知命令 "${cmd}"\n`);
  console.log(HELP);
  process.exit(1);
}
