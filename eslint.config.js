import tseslint from "typescript-eslint"

export default tseslint.config(
  { ignores: ["server/", "node_modules/", "coverage/"] },
  ...tseslint.configs.recommended,
  // stdout is the MCP protocol channel: a stray console.log corrupts it.
  { rules: { "no-console": ["error", { allow: ["error"] }] } },
)
