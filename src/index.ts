import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js"
import { config } from "./config.js"
import { createServer } from "./server.js"
import { createApi } from "./services/jrenergy-api.js"
import { checkForUpdate } from "./services/update-check.js"

const api = createApi({ baseUrl: config.apiUrl, token: config.token })
let notice: string | null = null
// Fire-and-forget: tools answer right away; the notice shows up once GitHub replies. Local builds (0.0.0) skip it.
if (config.version !== "0.0.0") void checkForUpdate(config.version).then((n) => (notice = n))

await createServer(config.version, api, () => notice).connect(new StdioServerTransport())
