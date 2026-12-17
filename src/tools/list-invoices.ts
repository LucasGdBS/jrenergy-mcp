import { z } from "zod"
import { LISTS, readOnly, type ToolContext } from "./shared.js"

export function registerListInvoices({ server, api, withNotice }: ToolContext): void {
  server.registerTool(
    "list_invoices",
    {
      title: "Listar faturas",
      description: `Faturas da JrEnergy enviadas aos clientes. Sem status, traz só as em aberto (PENDING = ainda não enviada, SENT = enviada e não paga). month/year filtram pelo mês de referência da conta. Cada linha traz cliente, UC, endereço, usina, vencimento (dueDate), valor total cobrado (totalAmount, R$), receita da JrEnergy (jrAmount, R$), status e sentAt: a data em que o e-mail foi enviado (null = nunca enviado). Use para "faturas em aberto", "quanto o cliente deve" e "o e-mail já foi enviado?". ${LISTS} \`totals\` soma todas as faturas do filtro.`,
      inputSchema: {
        month: z.number().int().min(1).max(12).optional().describe("Mês de referência (exige year)"),
        year: z.number().int().optional(),
        status: z.enum(["OPEN", "PENDING", "SENT", "PAID", "ALL"]).optional().describe("Padrão: OPEN (PENDING + SENT)"),
        customerId: z.uuid().optional(),
        plantId: z.uuid().optional(),
      },
      annotations: readOnly,
    },
    (args) => withNotice(api.get("/api/mcp/invoices", args)),
  )
}
