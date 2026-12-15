#!/usr/bin/env python3
"""规范包一致性校验：token 表 ↔ 预览 CSS、组件页锚点、违禁样式、JSON 有效、引用完整。"""
import json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
errors, warns = [], []

def check(cond, msg):
    (errors if not cond else []).append(msg) if not cond else None

# 1. JSON 有效
for jf in ["tokens/design-tokens.json", "references/a11y-checklist.json"]:
    try:
        json.loads((ROOT / jf).read_text())
    except Exception as e:
        errors.append(f"{jf}: JSON 无效 {e}")

# 2. design-tokens 键集合
dt = json.loads((ROOT / "tokens/design-tokens.json").read_text())
light_keys = {f"{g}.{k}" for g, grp in dt["light"].items() for k in grp}
dark_keys = {f"{g}.{k}" for g, grp in dt["dark"].items() for k in grp}
if not dark_keys <= light_keys:
    errors.append(f"dark 键集合超出 light：{dark_keys - light_keys}")

COLOR_NAMES = ["bg","surface","surface-muted","text","text-muted","text-inverse","border",
               "border-strong","action","action-hover","action-active","on-action","focus-ring",
               "danger","danger-hover","warning","success","selection","scrim"]

def parse_style_colors(md_text):
    light, dark, seen = {}, {}, False
    for line in md_text.splitlines():
        if line.startswith("| Token |"):
            seen = True; continue
        if seen:
            m = re.match(r"\|\s*(%s)\s*\|\s*(#\w+)\s*\|\s*(#\w+)\s*\|" % "|".join(COLOR_NAMES), line)
            if m:
                light[m.group(1)], dark[m.group(1)] = m.group(2), m.group(3)
            elif line.startswith("|") and not line.startswith("|--"):
                break
    return light, dark

def parse_css_vars(css_text, block):
    m = re.search(re.escape(block) + r"\s*\{(.*?)\}", css_text, re.S)
    return dict(re.findall(r"(--color-[\w-]+):\s*(#[0-9A-Fa-f]+)", m.group(1))) if m else {}

for style in sorted((ROOT / "styles").iterdir()):
    if not style.is_dir():
        continue
    md = (style / "style.md").read_text() if (style / "style.md").exists() else ""
    css = (style / "preview/theme.css").read_text() if (style / "preview/theme.css").exists() else ""
    name = style.name

    # 3. style.md 颜色表 ↔ theme.css 变量
    light, dark = parse_style_colors(md)
    root_vars = parse_css_vars(css, ":root")
    dark_vars = parse_css_vars(css, '[data-theme="dark"]')
    for nm in COLOR_NAMES:
        key = f"--color-{nm}"
        if nm not in light: errors.append(f"[{name}] style.md 缺 token {nm}")
        if key not in root_vars: errors.append(f"[{name}] theme.css :root 缺 {key}")
        elif nm in light and root_vars[key].upper() != light[nm].upper():
            errors.append(f"[{name}] {key} 浅色不一致: md={light[nm]} css={root_vars[key]}")
        if key not in dark_vars: errors.append(f"[{name}] theme.css dark 缺 {key}")
        elif nm in dark and dark_vars[key].upper() != dark[nm].upper():
            errors.append(f"[{name}] {key} 深色不一致: md={dark[nm]} css={dark_vars[key]}")

    # 4. 组件页：侧栏链接 ↔ 锚点小节
    comp = style / "preview/components.html"
    if comp.exists():
        html = comp.read_text()
        links = set(re.findall(r'class="side-link"[^>]*href="#([\w-]+)"', html))
        ids = set(re.findall(r'<section class="(?:comp|spec)" id="([\w-]+)"', html))
        if len(links) != 55: errors.append(f"[{name}] 侧栏链接 {len(links)} != 55")
        if len(ids) != 55: errors.append(f"[{name}] 组件小节 {len(ids)} != 55")
        if links != ids:
            errors.append(f"[{name}] 锚点不匹配: 缺链接 {ids-links}, 缺小节 {links-ids}")

    # 5. 违禁样式：elevation 无效的包禁一切阴影；有 elevation 的包只允许 var(--elevation-*) 形式
    elev = re.search(r"--elevation-lg:\s*([^;]+);", css)
    elev_active = bool(elev) and "transparent" not in elev.group(1) and "none" not in elev.group(1)
    for i, line in enumerate(css.splitlines(), 1):
        m = re.search(r"box-shadow:\s*([^;]+);", line)
        if m:
            val = m.group(1).strip()
            ok = val == "none" or (elev_active and re.fullmatch(r"var\(--elevation-(sm|md|lg)\)", val))
            if not ok:
                errors.append(f"[{name}] theme.css:{i} 阴影不合规: {val[:40]}")
        if "linear-gradient(" in line and "repeating" not in line:
            warns.append(f"[{name}] theme.css:{i} 出现渐变")

    # 6. 页面引用与遗留文件
    for page in (style / "preview").glob("*.html"):
        t = page.read_text()
        if "theme.css?v=" not in t: warns.append(f"[{name}] {page.name} 未带 theme.css 版本参数")
        if "dark.html" in t or "theme.dark.css" in t:
            errors.append(f"[{name}] {page.name} 引用已删除的深色文件")

print(f"检查 styles/{'*,*'} 完成")
for w in warns: print("WARN:", w)
for e in errors: print("FAIL:", e)
print(f"\n{len(errors)} errors, {len(warns)} warnings")
sys.exit(1 if errors else 0)
