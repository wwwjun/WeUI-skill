/**
 * 内置线描图标集：24 网格、1px 描边、跟随文字颜色（currentColor）。
 * 用 vector-effect 让描边在任何显示尺寸下都保持 1px，符合「一律 1px」的规范。
 * 默认 aria-hidden（装饰性）；传入 aria-label 时成为带名称的图像。
 */
import type { SVGProps } from "react";
import { cx } from "../../utils";
import type { ControlSize } from "../../types";

export type IconName =
  | "down"
  | "up"
  | "left"
  | "right"
  | "close"
  | "check"
  | "search"
  | "info"
  | "warning"
  | "error"
  | "success"
  | "question"
  | "plus"
  | "minus"
  | "arrow-up"
  | "arrow-left"
  | "arrow-right"
  | "swap"
  | "more"
  | "calendar"
  | "clock"
  | "upload"
  | "copy"
  | "edit"
  | "eye"
  | "eye-closed"
  | "refresh"
  | "menu"
  | "sort"
  | "caret-up"
  | "caret-down"
  | "file"
  | "image"
  | "trash"
  | "filter"
  | "play"
  | "pause"
  | "expand"
  | "collapse"
  | "vertical-align-top"
  | "setting";

/** 每个图标的绘制指令；`F` 前缀表示实心圆点（填充而非描边） */
const PATHS: Record<IconName, string[]> = {
  down: ["M6 9l6 6 6-6"],
  up: ["M6 15l6-6 6 6"],
  left: ["M15 6l-6 6 6 6"],
  right: ["M9 6l6 6-6 6"],
  close: ["M6 6l12 12", "M18 6L6 18"],
  check: ["M5 12.5l4.5 4.5L19 7"],
  search: ["M11 17a6 6 0 1 0 0-12 6 6 0 0 0 0 12z", "M15.5 15.5L21 21"],
  info: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M12 11v6", "M12 7.5v0.5"],
  warning: ["M12 3.5L2.5 20h19L12 3.5z", "M12 9.5v4.5", "M12 16.5v0.5"],
  error: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M9 9l6 6", "M15 9l-6 6"],
  success: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M8 12.5l2.5 2.5L16 9.5"],
  question: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-0.7 0.4-1 0.9-1 1.7", "M12 16.5v0.5"],
  plus: ["M12 5v14", "M5 12h14"],
  minus: ["M5 12h14"],
  "arrow-up": ["M12 19V5", "M6 11l6-6 6 6"],
  "arrow-left": ["M19 12H5", "M11 6l-6 6 6 6"],
  "arrow-right": ["M5 12h14", "M13 6l6 6-6 6"],
  swap: ["M4 8h14", "M14 4l4 4-4 4", "M20 16H6", "M10 12l-4 4 4 4"],
  more: ["F5 12", "F12 12", "F19 12"],
  calendar: ["M4 5h16v16H4z", "M4 10h16", "M8 3v4", "M16 3v4"],
  clock: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M12 7v5l3.5 2"],
  upload: ["M12 16V4", "M7 9l5-5 5 5", "M4 15v5h16v-5"],
  copy: ["M9 9h11v11H9z", "M5 15V4h11"],
  edit: ["M4 20l4.5-1L20 7.5 16.5 4 5 15.5 4 20z"],
  eye: ["M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z", "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"],
  "eye-closed": ["M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z", "M4 4l16 16"],
  refresh: ["M20 12a8 8 0 1 1-2.3-5.7", "M20 4v5h-5"],
  menu: ["M4 7h16", "M4 12h16", "M4 17h16"],
  sort: ["M8 5v14", "M5 16l3 3 3-3", "M16 19V5", "M13 8l3-3 3 3"],
  "caret-up": ["M7 15l5-5 5 5"],
  "caret-down": ["M7 9l5 5 5-5"],
  file: ["M6 3h8l5 5v13H6z", "M14 3v5h5"],
  image: ["M4 5h16v14H4z", "M4 16l5-5 4 4 3-3 4 4", "F8.5 9"],
  trash: ["M5 7h14", "M9 7V4h6v3", "M7 7l1 13h8l1-13"],
  filter: ["M4 5h16l-6 7v6l-4 2v-8z"],
  play: ["M8 5l11 7-11 7z"],
  pause: ["M9 5v14", "M15 5v14"],
  expand: ["M4 9V4h5", "M20 9V4h-5", "M4 15v5h5", "M20 15v5h-5"],
  collapse: ["M9 4v5H4", "M15 4v5h5", "M9 20v-5H4", "M15 20v-5h5"],
  "vertical-align-top": ["M5 4h14", "M12 20V8", "M7 13l5-5 5 5"],
  setting: ["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M4 12h2", "M18 12h2", "M12 4v2", "M12 18v2"],
};

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
  name: IconName;
  /** 显示尺寸：sm 16 / md 20 / lg 24，默认 md */
  size?: ControlSize;
}

export function Icon({ name, size = "md", className, children, ...rest }: IconProps) {
  const labelled = Boolean(rest["aria-label"] || rest["aria-labelledby"]);
  return (
    <svg
      {...rest}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={labelled ? "img" : undefined}
      aria-hidden={labelled ? undefined : true}
      focusable="false"
      className={cx("ax-icon", `ax-icon--${size}`, className)}
    >
      {PATHS[name].map((d) =>
        d.startsWith("F") ? (
          <circle key={d} cx={d.slice(1).split(" ")[0]} cy={d.slice(1).split(" ")[1]} r={1.5} fill="currentColor" stroke="none" />
        ) : (
          <path key={d} d={d} vectorEffect="non-scaling-stroke" />
        ),
      )}
      {children}
    </svg>
  );
}
