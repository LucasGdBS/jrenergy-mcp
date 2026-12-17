import { z } from "zod"
import { IDS, readOnly, type ToolContext } from "./shared.js"

export function registerGetCustomer({ server, api, withNotice }: ToolContext): void {
  server.registerTool(
    "get_customer",
    {
      title: "Dados do cliente",
      description: `Dados cadastrais de um cliente (documento, e-mail, telefone) e seus contratos: UC, usina, endereço, desconto (discountRate, fração: 0.15 = 15%) e % de crédito vigente da usina. ${IDS}`,
      inputSchema: { customerId: z.uuid() },
      annotations: readOnly,
    },
    ({ customerId }) => withNotice(api.get(`/api/mcp/customers/${customerId}`)),
  )
}
