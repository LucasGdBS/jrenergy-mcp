import { z } from "zod"
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import type { Api, ToolResult } from "../services/jrenergy-api.js"

/** What every tool's register function receives. */
export type ToolContext = {
  server: McpServer
  api: Api
  /** Wraps an API call so the update notice (if any) is appended to the result. */
  withNotice: (p: Promise<ToolResult>) => Promise<ToolResult>
}

export const yearMonth = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
  .describe("Mês no formato AAAA-MM, ex.: 2026-03")
export const PERIOD =
  "Período: `from`/`to` em AAAA-MM, ambos opcionais; o padrão são os últimos 12 meses até o mês atual."
export const LISTS = "Listas trazem no máximo 50 linhas; `total` é o total real e `omitted` quantas ficaram de fora."
export const IDS = "O customerId vem de search_customers."
export const readOnly = { readOnlyHint: true, openWorldHint: false }
