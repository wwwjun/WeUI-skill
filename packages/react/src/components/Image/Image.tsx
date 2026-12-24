import { useState, type CSSProperties } from "react";
import { cx } from "../../utils";
import { Modal } from "../Modal/Modal";

export interface ImageProps {
  src: string;
  /** 必填替代文本 */
  alt: string;
  /** 固定比例（CSS aspect-ratio 值），缺省 16 / 9；固定比例容器防抖动 */
  ratio?: string;
  /** 点击原图弹出预览，默认 true */
  preview?: boolean;
  className?: string;
}

type Status = "loading" | "loaded" | "failed";

/**
 * Image：固定比例容器防抖动；加载中占位、失败 = 同比例 1px 虚线框 +
 * 「加载失败 · 点击重试」；必须 alt；点击原图弹出预览（Modal）。
 */
export function Image(props: ImageProps) {
  const { src, alt, ratio, preview = true, className } = props;
  const [status, setStatus] = useState<Status>("loading");
  const [attempt, setAttempt] = useState(0);
  const [previewing, setPreviewing] = useState(false);

  const retry = () => {
    setStatus("loading");
    setAttempt((n) => n + 1);
  };

  const containerStyle: CSSProperties | undefined = ratio ? { aspectRatio: ratio } : undefined;

  return (
    <span className={cx("ax-image", className)} style={containerStyle}>
      {status === "failed" ? (
        <button
          type="button"
          className="ax-image__retry"
          onClick={retry}
          aria-label={`加载失败，点击重试：${alt}`}
        >
          <span aria-hidden="true" className="ax-image__retry-mark">
            ↺
          </span>
          <span className="ax-image__retry-text">加载失败 · 点击重试</span>
        </button>
      ) : (
        <>
          {/* 加载中占位：固定比例内 surface-muted 垫底，防抖动 */}
          {status === "loading" ? <span aria-hidden="true" className="ax-image__placeholder" /> : null}
          <img
            key={attempt}
            src={src}
            alt={alt}
            className={cx("ax-image__img", { "ax-image__img--loaded": status === "loaded" })}
            onLoad={() => setStatus("loaded")}
            onError={() => setStatus("failed")}
          />
          {preview && status === "loaded" ? (
            <button
              type="button"
              className="ax-image__open ax-hit-area"
              aria-haspopup="dialog"
              aria-expanded={previewing}
              aria-label={`查看大图：${alt}`}
              onClick={() => setPreviewing(true)}
            >
              <span aria-hidden="true" className="ax-image__open-mark">
                ⤢
              </span>
            </button>
          ) : null}
        </>
      )}
      <Modal
        open={previewing}
        title="预览"
        onCancel={() => setPreviewing(false)}
        className="ax-image__modal"
      >
        <img src={src} alt={alt} className="ax-image__preview-img" />
      </Modal>
    </span>
  );
}
