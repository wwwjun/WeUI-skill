/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";

const root = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  // 开发时打开 dev/index.html（playground）；库构建入口由 build.rollupOptions 指定
  root: join(root, "dev"),
  publicDir: false,

  plugins: [react()],

  build: {
    // 类型声明由 tsc -p tsconfig.build.json 另行生成，不依赖插件
    outDir: join(root, "dist"),
    emptyOutDir: true,
    sourcemap: true,
    // 按入口拆分 CSS：style.css（组件样式）与 themes/*.css（主题）各自成文件
    cssCodeSplit: true,
    // 不指定 fileName 时会取包名（react.js），与 exports 映射里的 dist/index.js 对不上
    lib: { entry: join(root, "src/index.ts"), formats: ["es"], fileName: "index" },
    rollupOptions: {
      // 组件自身不 import 样式：使用方引入 style.css + 任一主题文件
      external: ["react", "react/jsx-runtime", "react-dom"],
      input: {
        index: join(root, "src/index.ts"),
        style: join(root, "src/styles/style.css"),
        "themes/song-aesthetic": join(root, "src/styles/themes/song-aesthetic.css"),
      },
      output: {
        assetFileNames: "[name][extname]",
      },
    },
  },

  test: {
    // vite root 是 dev/（playground），测试以包目录为根
    root,
    environment: "jsdom",
    setupFiles: [join(root, "vitest.setup.ts")],
    css: false,
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
