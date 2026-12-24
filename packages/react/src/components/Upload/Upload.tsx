import { useRef, useState, type DragEvent, type ReactNode } from "react";
import { cx } from "../../utils";
import { Icon } from "../Icon/Icon";

export interface UploadFileItem {
  /** 唯一键 */
  key: string;
  name: string;
  status: "uploading" | "success" | "error";
  /** 失败原因（status=error 时展示） */
  reason?: string;
}

export interface UploadProps {
  /** 提示文案（拖拽区内） */
  hint?: ReactNode;
  /** 按钮文案，默认「选择文件」 */
  buttonText?: string;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  /** 文件清单（受控）；不传时内部维护 */
  fileList?: UploadFileItem[];
  defaultFileList?: UploadFileItem[];
  onFileListChange?: (list: UploadFileItem[]) => void;
  /** 选择或拖入文件 */
  onPick?: (files: File[]) => void;
  /** 点击某失败项的「重试」 */
  onRetry?: (item: UploadFileItem) => void;
  id?: string;
  className?: string;
}

/**
 * Upload：拖拽区 1px 虚线（唯一虚线强调例外）+ 2px 圆角；文件项 = 名称 + 状态；
 * 失败项带「重试」下划线操作；项间 1px 分隔。
 */
export function Upload(props: UploadProps) {
  const {
    hint,
    buttonText = "选择文件",
    accept,
    multiple = false,
    disabled = false,
    fileList: fileListProp,
    defaultFileList = [],
    onFileListChange,
    onPick,
    onRetry,
    id,
    className,
  } = props;
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [innerList, setInnerList] = useState<UploadFileItem[]>(defaultFileList);

  const list = fileListProp !== undefined ? fileListProp : innerList;
  const setList = (next: UploadFileItem[]) => {
    if (fileListProp === undefined) setInnerList(next);
    onFileListChange?.(next);
  };

  const pick = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const arr = Array.from(files);
    onPick?.(arr);
    const items: UploadFileItem[] = arr.map((file, index) => ({
      key: `${Date.now()}-${index}-${file.name}`,
      name: file.name,
      status: "uploading",
    }));
    setList(multiple ? [...list, ...items] : items);
    // 选择后重置，确保同一文件可再次选择
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragOver(false);
    if (!disabled) pick(event.dataTransfer.files);
  };

  const statusOf = (item: UploadFileItem) => {
    if (item.status === "success") {
      return (
        <span className="ax-upload__state ax-upload__state--success">
          <Icon name="check" size="sm" aria-hidden="true" />
          已上传
        </span>
      );
    }
    if (item.status === "error") {
      return (
        <span className="ax-upload__state ax-upload__state--error">
          <Icon name="warning" size="sm" aria-hidden="true" />
          {item.reason ?? "上传失败"}
          {onRetry ? (
            <button
              type="button"
              className="ax-upload__retry"
              onClick={() => onRetry(item)}
            >
              重试
            </button>
          ) : null}
        </span>
      );
    }
    return <span className="ax-upload__state">上传中…</span>;
  };

  return (
    <div id={id} className={cx("ax-upload", className)}>
      <div
        className={cx("ax-upload__drop", {
          "ax-upload__drop--drag": dragOver,
          "ax-upload__drop--disabled": disabled,
        })}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        data-testid="upload-drop"
      >
        <button
          type="button"
          className="ax-upload__button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          {buttonText}
        </button>
        {hint !== undefined ? <span className="ax-upload__hint">{hint}</span> : null}
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-label={typeof hint === "string" ? hint : "选择文件"}
          className="ax-upload__input ax-visually-hidden"
          onChange={(event) => pick(event.currentTarget.files)}
        />
      </div>
      {list.length > 0 ? (
        <ul className="ax-upload__list">
          {list.map((item) => (
            <li key={item.key} className="ax-upload__item">
              <Icon name="file" size="sm" aria-hidden="true" />
              <span className="ax-upload__name" title={item.name}>
                {item.name}
              </span>
              {statusOf(item)}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
