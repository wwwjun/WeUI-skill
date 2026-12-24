import type { ReactNode } from "react";
import { cx } from "../../utils";

export type ResultStatus = "success" | "error" | "404" | "no-permission";

const DEFAULT_TITLE: Record<ResultStatus, string> = {
  success: "操作成功",
  error: "操作失败",
  "404": "页面不存在",
  "no-permission": "无访问权限",
};

export interface ResultProps {
  status: ResultStatus;
  title?: ReactNode;
  description?: ReactNode;
  /** 主操作 */
  primaryAction?: ReactNode;
  /** 次操作；纵向排列时与主操作之间以 1px 线分隔 */
  secondaryAction?: ReactNode;
  /** 操作纵向堆叠（默认横向） */
  stacked?: boolean;
  className?: string;
}

function Figure({ status }: { status: ResultStatus }) {
  if (status === "404") {
    return <span className="ax-result__code">404</span>;
  }
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={1}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="ax-result__figure"
      aria-hidden="true"
      focusable="false"
    >
      {status === "success" ? (
        <>
          <circle cx="24" cy="24" r="17" vectorEffect="non-scaling-stroke" />
          <path d="M16 24.5l6 6 10-11" vectorEffect="non-scaling-stroke" />
        </>
      ) : null}
      {status === "error" ? (
        <>
          <circle cx="24" cy="24" r="17" vectorEffect="non-scaling-stroke" />
          <path d="M17 17l14 14M31 17L17 31" vectorEffect="non-scaling-stroke" />
        </>
      ) : null}
      {status === "no-permission" ? (
        <>
          <rect x="12" y="22" width="24" height="19" vectorEffect="non-scaling-stroke" />
          <path d="M17 22v-6a7 7 0 0 1 14 0v6" vectorEffect="non-scaling-stroke" />
          <circle cx="24" cy="30" r="2.5" fill="currentColor" stroke="none" />
          <path d="M24 32.5V36" vectorEffect="non-scaling-stroke" />
        </>
      ) : null}
    </svg>
  );
}

/**
 * Result · 居中最大宽 480；48px 1px 线描状态图形 + 标题 22 + 说明 14；
 * 成功（✓ action 圆环）/ 失败（✕ danger）/ 404（等宽大字）/ 无权限（挂锁）；
 * 每类给主 + 次两个操作，纵向排列时 1px 线分隔。
 */
export function Result({
  status,
  title,
  description,
  primaryAction,
  secondaryAction,
  stacked = false,
  className,
}: ResultProps) {
  const hasActions = primaryAction !== undefined || secondaryAction !== undefined;
  return (
    <div className={cx("ax-result", `ax-result--${status}`, className)}>
      <Figure status={status} />
      <div className="ax-result__title" role="heading" aria-level={1}>
        {title ?? DEFAULT_TITLE[status]}
      </div>
      {description !== undefined ? <p className="ax-result__desc">{description}</p> : null}
      {hasActions ? (
        <div className={cx("ax-result__actions", stacked && "ax-result__actions--stacked")}>
          {primaryAction !== undefined ? <div className="ax-result__action">{primaryAction}</div> : null}
          {secondaryAction !== undefined ? <div className="ax-result__action">{secondaryAction}</div> : null}
        </div>
      ) : null}
    </div>
  );
}
