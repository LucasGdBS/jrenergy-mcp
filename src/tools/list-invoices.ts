import { z } from "zod"
import { readOnly, yearMonth, type ToolContext } from "./shared.js"

export function registerListInvoices({ server, api, withNotice }: ToolContext): void {
  server.registerTool(
    "list_invoices",
    {
      title: "Listar faturas",
      description: `Faturas da JrEnergy enviadas aos clientes. Sem status, traz só as em aberto (PENDING = ainda não enviada, SENT = enviada e não paga, PAID = paga; não existe data de pagamento). Período pelo mês de referência da conta: \`from\`/\`to\` (AAAA-MM, os dois juntos, inclusive) ou \`month\`/\`year\` (não misture); sem período, não filtra por data. Cada linha traz cliente, UC, endereço, usina, vencimento (dueDate), valor total cobrado (totalAmount, R$), receita da JrEnergy (jrAmount, R$), conta da Neoenergia (distributorAmount, R$), desconto dado ao cliente (discount, R$), créditos compensados (creditsKwh, kWh), gdiiAmount (R$, null em GDI), status e sentAt: a data em que o e-mail foi enviado (null = nunca enviado). Em GDI, totalAmount = jrAmount + distributorAmount; em GDII o cliente paga a Neoenergia direto, totalAmount = jrAmount e distributorAmount é só referência. Use para "faturas em aberto", "quanto o cliente deve" e "o e-mail já foi enviado?". Até 50 linhas por chamada; \`total\` é o total real. Se \`nextOffset\` não for null há mais linhas: chame de novo com offset = nextOffset até vir null. Nunca trate uma página como a lista completa. \`totals\` soma todas as faturas do filtro.`,
      inputSchema: {
        from: yearMonth.optional().describe("Primeiro mês de referência, AAAA-MM (exige to)"),
        to: yearMonth.optional().describe("Último mês de referência, AAAA-MM (exige from)"),
        month: z.number().int().min(1).max(12).optional().describe("Mês de referência (exige year)"),
        year: z.number().int().optional(),
        status: z.enum(["OPEN", "PENDING", "SENT", "PAID", "ALL"]).optional().describe("Padrão: OPEN (PENDING + SENT)"),
        customerId: z.uuid().optional(),
        plantId: z.uuid().optional(),
        offset: z.number().int().min(0).optional().describe("Para a próxima página: use o nextOffset da resposta"),
      },
      annotations: readOnly,
    },
    (args) => withNotice(api.get("/api/mcp/invoices", args)),
  )
}
