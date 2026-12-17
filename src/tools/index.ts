import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import type { Api, ToolResult } from "../services/jrenergy-api.js"
import type { ToolContext } from "./shared.js"
import { registerSearchCustomers } from "./search-customers.js"
import { registerGetCustomer } from "./get-customer.js"
import { registerListInvoices } from "./list-invoices.js"
import { registerGetPlantGeneration } from "./get-plant-generation.js"
import { registerGetPeriodSummary } from "./get-period-summary.js"
import { registerGetCustomerCreditBalance } from "./get-customer-credit-balance.js"
import { registerGetExtensionVersion } from "./get-extension-version.js"

const TOOLS = [
  registerSearchCustomers,
  registerGetCustomer,
  registerListInvoices,
  registerGetPlantGeneration,
  registerGetPeriodSummary,
  registerGetCustomerCreditBalance,
  registerGetExtensionVersion,
]

export function registerTools(server: McpServer, api: Api, getNotice: () => string | null, version: string): void {
  const withNotice = async (p: Promise<ToolResult>): Promise<ToolResult> => {
    const res = await p
    const notice = getNotice()
    return notice ? { ...res, content: [...res.content, { type: "text", text: notice }] } : res
  }
  const ctx: ToolContext = { server, api, withNotice, getNotice, version }
  for (const register of TOOLS) register(ctx)
}
