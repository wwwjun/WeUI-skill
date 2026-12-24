import type { ReactNode } from "react";
import { cx } from "../../utils";

export type EmptyScene = "no-data" | "no-results" | "no-permission";

const DEFAULT_COPY: Record<EmptyScene, { title: string; description: string }> = {
  "no-data": { title: "暂无数据", description: "这里还没有任何内容" },
  "no-results": { title: "没有找到结果", description: "换个关键词试试，或调整筛选条件" },
  "no-permission": { title: "无访问权限", description: "你没有查看此内容的权限，可向管理员申请" },
};

export interface EmptyProps {
  /** 三类场景决定默认文案与图形：无数据（文档框）/ 无结果（放大镜）/ 无权限（挂锁） */
  scene?: EmptyScene;
  /** 标题：宋体 18；缺省用场景默认文案 */
  title?: ReactNode;
  /** 说明：14 text-muted；缺省用场景默认文案 */
  description?: ReactNode;
  /** 一个主操作（如 Button） */
  action?: ReactNode;
  className?: string;
}

/** 48px 1px 线描通用图形 */
function SceneFigure({ scene }: { scene: EmptyScene }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={1}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="ax-empty__figure"
      aria-hidden="true"
      focusable="false"
    >
      {scene === "no-data" ? (
        <>
          <path d="M12 6h17l7 7v29H12z" vectorEffect="non-scaling-stroke" />
          <path d="M29 6v7h7" vectorEffect="non-scaling-stroke" />
          <path d="M17 20h14M17 26h14M17 32h9" vectorEffect="non-scaling-stroke" />
        </>
      ) : null}
      {scene === "no-results" ? (
        <>
          <circle cx="21" cy="21" r="12" vectorEffect="non-scaling-stroke" />
          <path d="M30 30l12 12" vectorEffect="non-scaling-stroke" />
          <path d="M16 21h10M21 16v10" vectorEffect="non-scaling-stroke" />
        </>
      ) : null}
      {scene === "no-permission" ? (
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

/** Empty · 居中最大宽 320；图形 + 标题 + 说明 + 一个主操作；三类场景均给出口 */
export function Empty({ scene = "no-data", title, description, action, className }: EmptyProps) {
  const fallback = DEFAULT_COPY[scene];
  return (
    <div className={cx("ax-empty", className)}>
      <SceneFigure scene={scene} />
      <div className="ax-empty__title" role="heading" aria-level={2}>
        {title ?? fallback.title}
      </div>
      <p className="ax-empty__desc">{description ?? fallback.description}</p>
      {action ? <div className="ax-empty__action">{action}</div> : null}
    </div>
  );
}
