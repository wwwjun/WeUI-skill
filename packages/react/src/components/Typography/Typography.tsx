import { useState, type ReactNode } from "react";
import { cx } from "../../utils";

export type TitleLevel = 1 | 2 | 3 | 4;
export type TextSize = "xs" | "sm" | "md";
/** 语义色文字：与文字说明并用，不单独承载状态 */
export type TextType = "default" | "muted" | "warning" | "danger" | "success";

export interface Copyable {
  /** 被复制的内容；缺省时取文本 children */
  text?: string;
}

export interface TitleProps {
  /** 1–4 级标题，字号随级递减 */
  level?: TitleLevel;
  /** 单行截断省略号 */
  ellipsis?: boolean;
  className?: string;
  children: ReactNode;
}

/** Title · 宋体标题，仅取六档字号中的四档；一页只用一个 level 1 */
export function Title({ level = 1, ellipsis = false, className, children }: TitleProps) {
  const Tag = `h${level}` as "h1";
  return (
    <Tag className={cx("ax-title", `ax-title--${level}`, ellipsis && "ax-typography--ellipsis", className)}>
      {children}
    </Tag>
  );
}

function extractText(children: ReactNode): string {
  if (typeof children === "string") return children;
  if (typeof children === "number") return String(children);
  return "";
}

/** 复制按钮 · 12px 文字按钮，点击写剪贴板并给出文字反馈（悬停转 action） */
export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="ax-typography__copy"
      aria-label={copied ? "已复制" : "复制"}
      onClick={() => {
        if (!text) return;
        navigator.clipboard?.writeText(text).then(
          () => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          },
          () => {
            /* 剪贴板不可用时保持原状，不假装复制成功 */
          },
        );
      }}
    >
      {copied ? "已复制" : "复制"}
    </button>
  );
}

export interface TextProps {
  /** xs 12 / sm 14 / md 16（默认 md） */
  size?: TextSize;
  /** 语义色，默认正文色 */
  type?: TextType;
  strong?: boolean;
  underline?: boolean;
  delete?: boolean;
  /** action 色 + 1px 底线的标记文字 */
  mark?: boolean;
  /** 行内 code */
  code?: boolean;
  ellipsis?: boolean;
  /** 显示复制按钮；可传 { text } 指定被复制内容 */
  copyable?: boolean | Copyable;
  className?: string;
  children: ReactNode;
}

/** Text · 行内文本；语义色只作辅助说明，不单独承载状态 */
export function Text(props: TextProps) {
  const {
    size = "md",
    type = "default",
    strong = false,
    underline = false,
    delete: del = false,
    mark = false,
    code = false,
    ellipsis = false,
    copyable = false,
    className,
    children,
  } = props;

  const copyText = typeof copyable === "object" && copyable.text ? copyable.text : extractText(children);

  return (
    <span
      className={cx(
        "ax-text",
        size !== "md" && `ax-text--${size}`,
        type !== "default" && `ax-typography--${type}`,
        strong && "ax-typography--strong",
        underline && "ax-typography--underline",
        del && "ax-typography--delete",
        mark && "ax-typography--mark",
        ellipsis && "ax-typography--ellipsis",
        className,
      )}
    >
      {code ? <code className="ax-typography__code">{children}</code> : children}
      {copyable && copyText ? <CopyButton text={copyText} /> : null}
    </span>
  );
}

export interface ParagraphProps {
  /** xs 12 / sm 14 / md 16（默认 sm，即正文 14） */
  size?: TextSize;
  /** 单行截断省略号（段落默认换行不截断） */
  ellipsis?: boolean;
  copyable?: boolean | Copyable;
  className?: string;
  children: ReactNode;
}

/** Paragraph · 正文段落，行宽上限 75 字符 */
export function Paragraph(props: ParagraphProps) {
  const { size = "sm", ellipsis = false, copyable = false, className, children } = props;
  const copyText = typeof copyable === "object" && copyable.text ? copyable.text : extractText(children);
  return (
    <p
      className={cx(
        "ax-paragraph",
        size !== "sm" && `ax-paragraph--${size}`,
        ellipsis && "ax-typography--ellipsis",
        className,
      )}
    >
      {children}
      {copyable && copyText ? <CopyButton text={copyText} /> : null}
    </p>
  );
}

export interface CodeProps {
  className?: string;
  children: ReactNode;
}

/** Code · 行内代码：等宽 12px + 1px 边 + surface-muted 底 */
export function Code({ className, children }: CodeProps) {
  return <code className={cx("ax-typography__code", className)}>{children}</code>;
}

export interface MarkProps {
  className?: string;
  children: ReactNode;
}

/** Mark · 标记文字：action 色 + 1px 底线 */
export function Mark({ className, children }: MarkProps) {
  return <mark className={cx("ax-typography--mark", className)}>{children}</mark>;
}
