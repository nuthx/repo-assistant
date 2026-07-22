import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "wxt"

export default defineConfig({
  entrypointsDir: "src",
  modules: ["@wxt-dev/module-react"],
  vite: () => ({
    plugins: [tailwindcss()],
  }),
  webExt: {
    disabled: true,
  },
  manifest: {
    name: "GitHub Repo Assistant",
    description: "简单的 Github 仓库小助手",
    permissions: ["storage"],
  },
})
