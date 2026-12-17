import { describe, expect, it, vi } from "vitest"
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js"
import { registerTools } from "../../src/tools/index.js"
import type { Api } from "../../src/services/jrenergy-api.js"

const NAMES = [
  "search_customers",
  "get_customer",
  "list_invoices",
  "get_plant_generation",
  "get_period_summary",
  "get_customer_credit_balance",
  "get_extension_version",
]

async function connect(notice: string | null = null, version = "1.2.3") {
  const api: Api = { get: vi.fn().mockResolvedValue({ content: [{ type: "text", text: "{}" }] }) }
  const server = new McpServer({ name: "t", version: "0" })
  registerTools(server, api, () => notice, version)
  const [a, b] = InMemoryTransport.createLinkedPair()
  const client = new Client({ name: "c", version: "0" })
  await Promise.all([server.connect(a), client.connect(b)])
  return { api, client }
}

describe("tools", () => {
  it("lists the 7 read-only tools", async () => {
    const { client } = await connect()
    const { tools } = await client.listTools()
    expect(tools.map((t) => t.name).sort()).toEqual([...NAMES].sort())
    for (const t of tools) expect(t.annotations?.readOnlyHint).toBe(true)
  })

  it("rejects invalid input without calling the API", async () => {
    const { api, client } = await connect()
    const res = await client.callTool({ name: "get_customer", arguments: { customerId: "x" } })
    expect(res.isError).toBe(true)
    expect(api.get).not.toHaveBeenCalled()
  })

  it("maps each tool to its endpoint", async () => {
    const { api, client } = await connect()
    const id = "0d9069e0-3d0e-47e6-a583-3448e4e0ff1d"
    await client.callTool({ name: "search_customers", arguments: { query: "joão" } })
    await client.callTool({ name: "get_customer", arguments: { customerId: id } })
    await client.callTool({ name: "list_invoices", arguments: { month: 3, year: 2026 } })
    await client.callTool({ name: "get_plant_generation", arguments: { from: "2026-01" } })
    await client.callTool({ name: "get_period_summary", arguments: {} })
    await client.callTool({ name: "get_customer_credit_balance", arguments: { customerId: id, to: "2026-06" } })
    const page = { from: "2025-12", to: "2026-11", offset: 50, customerId: id, status: "ALL" }
    await client.callTool({ name: "list_invoices", arguments: page })
    const calls = vi.mocked(api.get).mock.calls
    expect(calls[0]).toEqual(["/api/mcp/customers", { q: "joão" }])
    expect(calls[1]).toEqual([`/api/mcp/customers/${id}`])
    expect(calls[2][0]).toBe("/api/mcp/invoices")
    expect(calls[2][1]).toMatchObject({ month: 3, year: 2026 })
    expect(calls[3]).toEqual(["/api/mcp/generation", { from: "2026-01", to: undefined, plantId: undefined }])
    expect(calls[4]).toEqual(["/api/mcp/summary", { from: undefined, to: undefined }])
    expect(calls[5]).toEqual([`/api/mcp/customers/${id}/credit-balance`, { from: undefined, to: "2026-06" }])
    expect(calls[6]).toEqual(["/api/mcp/invoices", page])
  })

  it("list_invoices rejects a bad offset or period without calling the API", async () => {
    const { api, client } = await connect()
    for (const args of [{ offset: -1 }, { offset: 1.5 }, { from: "2026-13" }])
      expect((await client.callTool({ name: "list_invoices", arguments: args })).isError).toBe(true)
    expect(api.get).not.toHaveBeenCalled()
  })

  it("get_extension_version answers without the API", async () => {
    const { api, client } = await connect("⚠️ nova")
    const res = await client.callTool({ name: "get_extension_version", arguments: {} })
    expect(JSON.parse((res.content as { text: string }[])[0].text)).toEqual({ version: "1.2.3", updateNotice: "⚠️ nova" })
    expect(api.get).not.toHaveBeenCalled()
  })

  it("get_extension_version flags a local build", async () => {
    const { client } = await connect(null, "0.0.0")
    const res = await client.callTool({ name: "get_extension_version", arguments: {} })
    expect(JSON.parse((res.content as { text: string }[])[0].text)).toEqual({
      version: "0.0.0",
      updateNotice: null,
      note: "versão de desenvolvimento",
    })
  })

  it("appends the update notice to every result", async () => {
    const { client } = await connect("⚠️ nova")
    const res = await client.callTool({ name: "get_period_summary", arguments: {} })
    expect(res.content).toEqual([
      { type: "text", text: "{}" },
      { type: "text", text: "⚠️ nova" },
    ])
  })
})
