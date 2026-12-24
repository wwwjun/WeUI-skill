import type { ReactNode } from "react";
import { cx } from "../../utils";

export interface KbdProps {
  className?: string;
  children: ReactNode;
}

/** Kbd · 键帽：1px 边、0 圆角、等宽 12px */
export function Kbd({ className, children }: KbdProps) {
  return <kbd className={cx("ax-kbd", className)}>{children}</kbd>;
}
