import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { cx } from "../../utils";
import { Icon } from "../Icon/Icon";

export interface CarouselProps {
  /** 幻灯片内容数组，与视觉顺序一致 */
  slides: ReactNode[];
  /** 自动播放间隔（ms）；规范底线 5s，传入更小值会被抬到 5000 */
  interval?: number;
  /** 是否自动播放；reduced-motion 环境下强制关闭 */
  autoplay?: boolean;
  /** 是否显示左右箭头 */
  showArrows?: boolean;
  /** 无障碍名称 */
  ariaLabel: string;
  onChange?: (index: number) => void;
  className?: string;
}

/**
 * Carousel：固定比例容器 + 指示点（4px，当前 action）+ 箭头；
 * 间隔 ≥ 5s 且提供暂停按钮；reduced-motion 关闭自动播放与位移过渡。
 */
export function Carousel(props: CarouselProps) {
  const { slides, interval = 5000, autoplay = true, showArrows = true, ariaLabel, onChange, className } = props;
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );
  const indexRef = useRef(index);
  indexRef.current = index;

  const go = (next: number) => {
    if (count < 2) return;
    const wrapped = ((next % count) + count) % count;
    if (wrapped === indexRef.current) return;
    setIndex(wrapped);
    onChange?.(wrapped);
  };

  const spinning = autoplay && !paused && !reduced && count > 1;

  useEffect(() => {
    if (!spinning) return;
    const timer = window.setInterval(() => go(indexRef.current + 1), Math.max(5000, interval));
    return () => window.clearInterval(timer);
    // index 不进依赖：轮转时定时器不必重置
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinning, interval, count]);

  const onKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(indexRef.current - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      go(indexRef.current + 1);
    }
  };

  return (
    <section
      role="region"
      aria-roledescription="轮播"
      aria-label={ariaLabel}
      className={cx("ax-carousel", className)}
      onKeyDown={onKeyDown}
    >
      <div className="ax-carousel__viewport">
        <div
          className="ax-carousel__track"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((slide, i) => (
            <div
              key={i}
              role="group"
              aria-roledescription="幻灯片"
              aria-label={`${i + 1} / ${count}`}
              aria-hidden={i !== index || undefined}
              className="ax-carousel__slide"
            >
              {slide}
            </div>
          ))}
        </div>
        {showArrows && count > 1 ? (
          <>
            <button
              type="button"
              className="ax-carousel__arrow ax-carousel__arrow--prev ax-hit-area"
              aria-label="上一张"
              onClick={() => go(indexRef.current - 1)}
            >
              <Icon name="left" />
            </button>
            <button
              type="button"
              className="ax-carousel__arrow ax-carousel__arrow--next ax-hit-area"
              aria-label="下一张"
              onClick={() => go(indexRef.current + 1)}
            >
              <Icon name="right" />
            </button>
          </>
        ) : null}
      </div>
      {count > 1 ? (
        <div className="ax-carousel__meta">
          <div className="ax-carousel__dots" role="tablist" aria-label="选择幻灯片">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`第 ${i + 1} 张`}
                className={cx("ax-carousel__dot", { "ax-carousel__dot--current": i === index })}
                onClick={() => go(i)}
              >
                <span aria-hidden="true" className="ax-carousel__dot-mark" />
              </button>
            ))}
          </div>
          {autoplay && !reduced ? (
            <button
              type="button"
              className="ax-carousel__pause ax-hit-area"
              aria-pressed={paused}
              aria-label={paused ? "播放轮播" : "暂停轮播"}
              onClick={() => setPaused((p) => !p)}
            >
              <Icon name={paused ? "play" : "pause"} size="sm" />
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
