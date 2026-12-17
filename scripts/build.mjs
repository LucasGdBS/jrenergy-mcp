// Usage: node scripts/build.mjs [apiUrl] — bakes the API URL into server/index.js (default: prod).
import { build } from "esbuild"
import { readFileSync } from "node:fs"

const apiUrl = process.argv[2] ?? "https://jrenergy-prod.vercel.app"
const { version } = JSON.parse(readFileSync("package.json", "utf8"))

await build({
  entryPoints: ["src/index.ts"],
  bundle: true,
  platform: "node",
  target: "node24",
  format: "esm",
  outfile: "server/index.js",
  define: { __VERSION__: JSON.stringify(version), __API_URL__: JSON.stringify(apiUrl) },
})
console.error(`build v${version} → ${apiUrl}`)
