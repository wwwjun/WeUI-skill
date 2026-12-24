import { Children, cloneElement, isValidElement, useState, type ReactElement, type ReactNode } from "react";
import { cx } from "../../utils";

export type AvatarSize = "sm" | "md" | "lg";
/** 状态圆点：success / warning / danger；不承载唯一信息 */
export type AvatarStatus = "success" | "warning" | "danger";

export interface AvatarProps {
  /** sm 24 / md 32 / lg 40，默认 md */
  size?: AvatarSize;
  /** 头像图 URL；加载失败回退到首字 */
  src?: string;
  /** 图片替代文本；无 src 时可读出文字 */
  alt?: string;
  /** 右上角状态圆点（8px + 2px surface 外圈） */
  status?: AvatarStatus;
  className?: string;
  children?: ReactNode;
}

function firstChar(children: ReactNode): ReactNode {
  if (typeof children === "string" && children.length > 0) return children.charAt(0);
  if (typeof children === "number") return String(children).charAt(0);
  return children;
}

/** Avatar · 24 / 32 / 40 圆形；无图用姓氏单字（surface-muted 底）；图片加载失败回退首字 */
export function Avatar({ size = "md", src, alt, status, className, children }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const showImg = Boolean(src) && !failed;
  return (
    <span className={cx("ax-avatar", `ax-avatar--${size}`, className)}>
      {showImg ? (
        <img
          className="ax-avatar__img"
          src={src}
          alt={alt ?? ""}
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="ax-avatar__initial">{firstChar(children)}</span>
      )}
      {status ? (
        <span className={cx("ax-avatar__dot", `ax-avatar__dot--${status}`)} aria-hidden="true" />
      ) : null}
    </span>
  );
}

export interface AvatarGroupProps {
  /** 最多展示的头像数，默认 4；超出折叠为 +N 计数 */
  max?: number;
  /** 统一注入未指定 size 的子头像 */
  size?: AvatarSize;
  className?: string;
  children?: ReactNode;
}

/** AvatarGroup · 组内重叠 8px，最多 4 个 + 计数 */
export function AvatarGroup({ max = 4, size, className, children }: AvatarGroupProps) {
  const avatars = Children.toArray(children).filter(isValidElement) as ReactElement<{ size?: AvatarSize }>[];
  const shown = avatars.slice(0, max);
  const rest = avatars.length - shown.length;
  return (
    <div className={cx("ax-avatar-group", className)}>
      {shown.map((child, index) =>
        size && child.props.size === undefined ? cloneElement(child, { key: index, size }) : cloneElement(child, { key: index }),
      )}
      {rest > 0 ? (
        <span className={cx("ax-avatar", "ax-avatar--more", size && `ax-avatar--${size}`)}>
          +{rest}
        </span>
      ) : null}
    </div>
  );
}
