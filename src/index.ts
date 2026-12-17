import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { createApi } from "./api.js"
import { registerTools } from "./tools.js"
import { checkForUpdate } from "./update-check.js"

declare const __VERSION__: string
declare const __API_URL__: string

const API_URL = process.env.JRENERGY_API_URL || __API_URL__

const server = new McpServer({ name: "jrenergy", version: __VERSION__ })
const api = createApi({ baseUrl: API_URL, token: process.env.JRENERGY_TOKEN?.trim() ?? "" })
let notice: string | null = null
// Fire-and-forget: tools answer right away; the notice shows up once GitHub replies. Local builds (0.0.0) skip it.
if (__VERSION__ !== "0.0.0") void checkForUpdate(__VERSION__).then((n) => (notice = n))
registerTools(server, api, () => notice)

await server.connect(new StdioServerTransport())
