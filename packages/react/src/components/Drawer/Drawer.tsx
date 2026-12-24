import { useId, useRef, type ReactNode } from "react";
import { Portal, useModalLayer } from "../_floating";
import { Icon } from "../Icon/Icon";
import { cx } from "../../utils";

export interface DrawerProps {
  open: boolean;
  title?: ReactNode;
  children?: ReactNode;
  onClose: () => void;
  footer?: ReactNode;
  /** 侧滑方向，默认 right */
  placement?: "left" | "right";
  /** 点击遮罩关闭，默认 true */
  closeOnScrim?: boolean;
  className?: string;
}

/**
 * Drawer：侧滑 400 宽，2px 圆角侧（非贴边侧）、1px 边；
 * 关闭按钮、Esc、遮罩点击三条路径齐全；焦点锁定、焦点回原位。
 */
export function Drawer(props: DrawerProps) {
  const { open, title, children, onClose, footer, placement = "right", closeOnScrim = true, className } = props;
  const titleId = useId();
  const panelRef = useRef<HTMLElement | null>(null);
  const drawer = useModalLayer(open, { panelRef, onClose });

  if (!open) return null;

  return (
    <Portal>
      <div
        className="ax-drawer__scrim"
        onClick={closeOnScrim ? onClose : undefined}
        aria-hidden="true"
      />
      <div
        ref={(node) => {
          panelRef.current = node;
          drawer.panelRef(node);
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title !== undefined ? titleId : undefined}
        onKeyDown={drawer.onKeyDown}
        data-placement={placement}
        className={cx("ax-drawer", className)}
      >
        <div className="ax-drawer__head">
          {title !== undefined ? (
            <div id={titleId} className="ax-drawer__title">
              {title}
            </div>
          ) : null}
          <button type="button" className="ax-drawer__close" aria-label="关闭" onClick={onClose}>
            <Icon name="close" size="sm" />
          </button>
        </div>
        <div className="ax-drawer__body">{children}</div>
        {footer !== undefined ? <div className="ax-drawer__footer">{footer}</div> : null}
      </div>
    </Portal>
  );
}
