import { fileURLToPath } from "node:url"
import tailwind from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { ssrFixtures } from "./ssr-plugin.ts"

const repository = fileURLToPath(new URL("../../../", import.meta.url))
const fromSource = process.env.CONFORMANCE_SOURCE === "src"

export default defineConfig({
  plugins: [react(), tailwind(), ssrFixtures()],
  resolve: {
    alias: [
      {
        find: /^tests\//,
        replacement: fileURLToPath(new URL("../../tests/", import.meta.url))
      },
      {
        find: /^@danielterwiel\/effect-ui-sdk\/(.*)$/,
        replacement: fromSource ? `${repository}src/$1.ts` : `${repository}dist/$1.js`
      },
      {
        find: /^@danielterwiel\/effect-ui-sdk$/,
        replacement: fromSource ? `${repository}src/index.ts` : `${repository}dist/index.js`
      }
    ]
  },
  optimizeDeps: { exclude: ["@ui-sdk/core"] }
})
