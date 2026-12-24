/** 拼接 class 名：忽略假值，支持对象形式（键为类名，值为是否生效） */
export function cx(
  ...parts: Array<string | false | null | undefined | Record<string, boolean | null | undefined>>
): string {
  const out: string[] = [];
  for (const part of parts) {
    if (!part) continue;
    if (typeof part === "string") {
      out.push(part);
    } else {
      for (const [name, on] of Object.entries(part)) {
        if (on) out.push(name);
      }
    }
  }
  return out.join(" ");
}
