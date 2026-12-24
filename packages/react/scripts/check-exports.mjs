#!/usr/bin/env node
/**
 * 构建后自检：package.json 的入口字段（main / module / types）与 exports 映射
 * 必须都能在 dist/ 里找到实际文件。
 *
 * 测试、类型检查与规范校验都不会加载构建产物，入口指向不存在的文件只有使用方
 * 真正 import 时才会暴露，所以在构建的最后一步补上这道检查。
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const pkgDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(pkgDir, "package.json"), "utf8"));

/** 把 exports 的值展开成目标路径列表（条件对象可能嵌套，逐层展开） */
function targetsOf(value) {
  if (typeof value === "string") return [value];
  if (value && typeof value === "object") return Object.values(value).flatMap(targetsOf);
  return [];
}

/** 目标路径是否可用：普通目标要求文件存在；带 * 的目标要求其所在目录存在且非空 */
function resolves(target) {
  const star = target.indexOf("*");
  if (star === -1) return existsSync(join(pkgDir, target));
  const dir = join(pkgDir, target.slice(0, star));
  return existsSync(dir) && readdirSync(dir).length > 0;
}

const missing = [];

for (const field of ["main", "module", "types"]) {
  const target = pkg[field];
  if (typeof target === "string" && !resolves(target)) missing.push(`${field} → ${target}`);
}

for (const [key, value] of Object.entries(pkg.exports ?? {})) {
  for (const target of targetsOf(value)) {
    // 以 ./ 开头的才是包内路径；指向其他包的再导出不在此检查
    if (!target.startsWith("./")) continue;
    if (!resolves(target)) missing.push(`exports["${key}"] → ${target}`);
  }
}

if (missing.length) {
  console.error(`入口指向了不存在的文件（共 ${missing.length} 处）：`);
  for (const item of missing) console.error(`  - ${item}`);
  process.exit(1);
}

console.log("入口自检通过：main / module / types 与 exports 映射均指向 dist/ 内的实际文件");
