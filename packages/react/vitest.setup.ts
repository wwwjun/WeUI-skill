import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

// 每个用例后清空 DOM，避免下一个用例匹配到上一个用例的节点
afterEach(() => cleanup());
