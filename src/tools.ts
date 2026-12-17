import { z } from "zod"
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import type { Api, ToolResult } from "./api.js"

const yearMonth = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
  .describe("Mês no formato AAAA-MM, ex.: 2026-03")
const PERIOD =
  "Período: `from`/`to` em AAAA-MM, ambos opcionais; o padrão são os últimos 12 meses até o mês atual."
const LISTS = "Listas trazem no máximo 50 linhas; `total` é o total real e `omitted` quantas ficaram de fora."
const IDS = "O customerId vem de search_customers."
const readOnly = { readOnlyHint: true, openWorldHint: false }

export function registerTools(server: McpServer, api: Api, getNotice: () => string | null): void {
  const withNotice = async (p: Promise<ToolResult>): Promise<ToolResult> => {
    const res = await p
    const notice = getNotice()
    return notice ? { ...res, content: [...res.content, { type: "text", text: notice }] } : res
  }

  server.registerTool(
    "search_customers",
    {
      title: "Buscar clientes",
      description: `Busca clientes da JrEnergy por nome, CPF/CNPJ ou código da unidade consumidora (UC). Use primeiro sempre que a pergunta citar um cliente pelo nome: devolve o id do cliente e de cada contrato, usado nas outras ferramentas. Até 10 resultados.`,
      inputSchema: { query: z.string().min(2).describe("Nome, parte do nome, CPF/CNPJ ou UC") },
      annotations: readOnly,
    },
    ({ query }) => withNotice(api.get("/api/mcp/customers", { q: query })),
  )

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

  server.registerTool(
    "get_plant_generation",
    {
      title: "Geração das usinas",
      description: `kWh injetados na rede por usina, mês a mês, e o total do período. Sem plantId, traz todas as usinas ativas (use isso também para descobrir as usinas e seus ids). ${PERIOD}`,
      inputSchema: { from: yearMonth.optional(), to: yearMonth.optional(), plantId: z.uuid().optional() },
      annotations: readOnly,
    },
    ({ from, to, plantId }) => withNotice(api.get("/api/mcp/generation", { from, to, plantId })),
  )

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
