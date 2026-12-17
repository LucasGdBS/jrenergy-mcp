import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { registerTools } from "../../src/tools/index.js"
import type { Api } from "../../src/services/jrenergy-api.js"

const SKILLS = "plugin/skills"
const readJson = (path: string) => JSON.parse(readFileSync(path, "utf8"))

function toolNames(): string[] {
  const names: string[] = []
  const server = { registerTool: (name: string) => names.push(name) } as unknown as McpServer
  registerTools(server, {} as Api, () => null, "0.0.0")
  return names
}

describe("plugin", () => {
  it("every tool named in the skills exists", () => {
    const tools = toolNames()
    const files = readdirSync(SKILLS, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".md"))
    const cited = files.flatMap((f) =>
      [...readFileSync(join(SKILLS, f), "utf8").matchAll(/\b((?:get|list|search)_[a-z_]+)\b/g)].map((m) => `${f}: ${m[1]}`),
    )
    expect(cited.length).toBeGreaterThan(0)
    expect(cited.filter((c) => !tools.includes(c.split(": ")[1]))).toEqual([])
  })

  // An older extension lacks get_extension_version and silently drops from/to/offset: both skills must catch it.
  it("both skills detect an outdated extension before using it", () => {
    for (const skill of ["relatorios-jrenergy", "setup-jrenergy"]) {
      const text = readFileSync(join(SKILLS, skill, "SKILL.md"), "utf8")
      expect(text, skill).toMatch(/`get_extension_version`[^\n]*(?:\n[^\n#]+)*desatualizada/)
    }
  })

  it("marketplace points at the plugin", () => {
    const market = readJson(".claude-plugin/marketplace.json")
    const plugin = readJson("plugin/.claude-plugin/plugin.json")
    expect(market.plugins[0].source).toBe("./plugin")
    expect(market.plugins[0].name).toBe(plugin.name)
    // Claude only offers an update when this version changes (CI checks the bump).
    expect(plugin.version).toMatch(/^\d+\.\d+\.\d+$/)
  })
})
