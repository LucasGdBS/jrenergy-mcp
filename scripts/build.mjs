// Usage: API_URL=<url> node scripts/build.mjs (or pass the URL as the first argument).
// The URL is baked into server/index.js; CI takes it from the GitHub Environment variable API_URL.
import { build } from "esbuild"
import { readFileSync } from "node:fs"

const apiUrl = (process.argv[2] ?? process.env.API_URL ?? "").replace(/\/+$/, "")
if (!/^https?:\/\/\S+$/.test(apiUrl)) {
  console.error("build: informe a URL da API — API_URL=https://... npm run build (ou node scripts/build.mjs <url>)")
  process.exit(1)
}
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
