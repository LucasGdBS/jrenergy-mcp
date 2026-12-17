import { PERIOD, readOnly, yearMonth, type ToolContext } from "./shared.js"

export function registerGetPeriodSummary({ server, api, withNotice }: ToolContext): void {
  server.registerTool(
    "get_period_summary",
    {
      title: "Resumo do período",
      description: `Números gerais da JrEnergy num período. revenue.issued = faturamento (receita da JrEnergy, jrAmount, R$) das faturas emitidas; revenue.received = parte já paga. kwh.generated = kWh gerados por todas as usinas; kwh.consumed = créditos em kWh usados pelos clientes. invoices = quantidade de faturas por status. Faturamento nunca inclui a conta da Neoenergia. ${PERIOD}`,
      inputSchema: { from: yearMonth.optional(), to: yearMonth.optional() },
      annotations: readOnly,
    },
    ({ from, to }) => withNotice(api.get("/api/mcp/summary", { from, to })),
  )
}
