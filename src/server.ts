import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import type { Api } from "./services/jrenergy-api.js"
import { registerTools } from "./tools/index.js"

export function createServer(version: string, api: Api, getNotice: () => string | null): McpServer {
  const server = new McpServer({ name: "jrenergy", version })
  registerTools(server, api, getNotice, version)
  return server
}
