export type ThemeMode = "light" | "dark";

/** 主题写在 <html> 的这个属性上，与预览站 theme.js 一致 */
export const THEME_ATTRIBUTE = "data-theme";

/** 默认存储键；刻意不与规范预览站使用的键相同，避免使用方页面与预览站互相覆盖（可用 storageKey 指定） */
export const THEME_STORAGE_KEY = "weui-theme";

function prefersDark(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-color-scheme: dark)").matches
    : false;
}

function readStored(storageKey: string): ThemeMode | null {
  try {
    const saved = typeof localStorage !== "undefined" ? localStorage.getItem(storageKey) : null;
    return saved === "dark" || saved === "light" ? saved : null;
  } catch {
    return null;
  }
}

/** 切换深浅：只换 token 值（data-theme），不改布局、间距、字号 */
export function applyTheme(mode: ThemeMode, options: { storageKey?: string; persist?: boolean } = {}) {
  const root = document.documentElement;
  root.setAttribute(THEME_ATTRIBUTE, mode);
  if (options.persist !== false) {
    try {
      localStorage.setItem(options.storageKey ?? THEME_STORAGE_KEY, mode);
    } catch {
      /* 隐私模式下存储不可用，忽略 */
    }
  }
}

/** 当前生效的模式：先读已设置的属性，再读存储，最后读系统偏好 */
export function getTheme(options: { storageKey?: string } = {}): ThemeMode {
  const current = document.documentElement.getAttribute(THEME_ATTRIBUTE);
  if (current === "dark" || current === "light") return current;
  return readStored(options.storageKey ?? THEME_STORAGE_KEY) ?? (prefersDark() ? "dark" : "light");
}

// 初始化脚本里读取系统偏好的表达式（脚本以字符串形式内联到页面，无法复用上面的函数）
const PREFERS_DARK = `!!(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches)`;

/**
 * 返回一段应内联在 <head> 里的初始化脚本：先读存储、再读系统偏好，在首帧渲染前设置好 data-theme，
 * 避免「初始化先读存储再读 prefers-color-scheme，无闪烁」。React 挂载后再执行会晚一帧，所以不能放进组件里。
 * 存储读不到（隐私模式、被禁用）时同样回退到系统偏好，与 getTheme 的判断顺序保持一致。
 */
export function themeInitScript(storageKey: string = THEME_STORAGE_KEY): string {
  return `(function(){var d=false;try{var s=localStorage.getItem(${JSON.stringify(
    storageKey,
  )});d=s==="dark"||(s!=="light"&&${PREFERS_DARK})}catch(e){try{d=${PREFERS_DARK}}catch(e){}}document.documentElement.setAttribute(${JSON.stringify(
    THEME_ATTRIBUTE,
  )},d?"dark":"light")})();`;
}
