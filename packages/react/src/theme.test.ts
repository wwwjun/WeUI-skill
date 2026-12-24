import { afterEach, describe, expect, it, vi } from "vitest";
import { applyTheme, getTheme, THEME_ATTRIBUTE, THEME_STORAGE_KEY, themeInitScript } from "./theme";

const matchMedia = vi.fn();
Object.defineProperty(window, "matchMedia", { writable: true, value: matchMedia });

afterEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute(THEME_ATTRIBUTE);
  matchMedia.mockReset();
});

describe("applyTheme / getTheme", () => {
  it("applyTheme 只换 data-theme 并持久化，不改其它属性", () => {
    applyTheme("dark");
    expect(document.documentElement).toHaveAttribute(THEME_ATTRIBUTE, "dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });

  it("getTheme：已设置的属性优先于存储", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    applyTheme("light", { persist: false });
    expect(getTheme()).toBe("light");
  });

  it("getTheme：没有属性时读存储，存储也没有时读系统偏好", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    expect(getTheme()).toBe("dark");

    localStorage.clear();
    matchMedia.mockReturnValue({ matches: true });
    expect(getTheme()).toBe("dark");

    matchMedia.mockReturnValue({ matches: false });
    expect(getTheme()).toBe("light");
  });
});

describe("themeInitScript", () => {
  it("在首帧渲染前按「存储 → 系统偏好」设置 data-theme", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
    new Function(themeInitScript())();
    expect(document.documentElement).toHaveAttribute(THEME_ATTRIBUTE, "dark");

    localStorage.clear();
    matchMedia.mockReturnValue({ matches: true });
    new Function(themeInitScript())();
    expect(document.documentElement).toHaveAttribute(THEME_ATTRIBUTE, "dark");
  });

  it("可指定存储键", () => {
    localStorage.setItem("app-theme", "dark");
    new Function(themeInitScript("app-theme"))();
    expect(document.documentElement).toHaveAttribute(THEME_ATTRIBUTE, "dark");
  });

  it("存储不可用（隐私模式 / 被禁用）时仍尊重系统偏好，不抛错", () => {
    const getItem = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });

    document.documentElement.removeAttribute(THEME_ATTRIBUTE);
    matchMedia.mockReturnValue({ matches: true });
    expect(() => new Function(themeInitScript())()).not.toThrow();
    expect(document.documentElement).toHaveAttribute(THEME_ATTRIBUTE, "dark");

    document.documentElement.removeAttribute(THEME_ATTRIBUTE);
    matchMedia.mockReturnValue({ matches: false });
    new Function(themeInitScript())();
    expect(document.documentElement).toHaveAttribute(THEME_ATTRIBUTE, "light");

    getItem.mockRestore();
  });
});
