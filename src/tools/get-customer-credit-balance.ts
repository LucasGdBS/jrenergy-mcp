import { z } from "zod"
import { IDS, PERIOD, readOnly, yearMonth, type ToolContext } from "./shared.js"

export function registerGetCustomerCreditBalance({ server, api, withNotice }: ToolContext): void {
  server.registerTool(
    "get_customer_credit_balance",
    {
      title: "Saldo de créditos do cliente",
      description: `Saldo de créditos de energia (kWh) de um cliente, por contrato, mês a mês: saldo inicial, kWh recebidos da usina (injectedKwh), kWh usados (usedKwh) e saldo final. currentBalanceKwh é o saldo no fim do período (o padrão termina no mês atual). Contratos ainda sem conta de energia importada não aparecem. ${IDS} ${PERIOD}`,
      inputSchema: { customerId: z.uuid(), from: yearMonth.optional(), to: yearMonth.optional() },
      annotations: readOnly,
    },
    ({ customerId, from, to }) =>
      withNotice(api.get(`/api/mcp/customers/${customerId}/credit-balance`, { from, to })),
  )
}
