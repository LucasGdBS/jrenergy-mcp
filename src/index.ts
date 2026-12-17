import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { createApi } from "./api.js"
import { registerTools } from "./tools.js"

declare const __VERSION__: string

const API_URL = process.env.JRENERGY_API_URL || "https://jrenergy-prod.vercel.app"

const server = new McpServer({ name: "jrenergy", version: __VERSION__ })
const api = createApi({ baseUrl: API_URL, token: process.env.JRENERGY_TOKEN?.trim() ?? "" })
registerTools(server, api, () => null)

await server.connect(new StdioServerTransport())
