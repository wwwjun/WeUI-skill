import { useEffect, type ReactNode } from "react";
import { Portal } from "../_floating";
import { useControllableState } from "../_hooks";
import { cx } from "../../utils";

export interface ToastProps {
  content: ReactNode;
  /** 受控显示 */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 自动消失毫秒数，默认 4000 */
  duration?: number;
  className?: string;
}

/**
 * Toast：单条轻反馈、4s 消失；surface + 1px 边、无投影；进入只做透明度；role="status"。
 */
export function Toast(props: ToastProps) {
  const { content, open: openProp, defaultOpen, onOpenChange, duration = 4000, className } = props;
  const [open, setOpen] = useControllableState<boolean>(openProp, defaultOpen ?? false, onOpenChange);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => setOpen(false), duration);
    return () => window.clearTimeout(timer);
  }, [open, duration, setOpen]);

  if (!open) return null;

  return (
    <Portal>
      <div role="status" className={cx("ax-toast", className)}>
        <span className="ax-toast__content">{content}</span>
      </div>
    </Portal>
  );
}
