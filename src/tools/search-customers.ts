import { z } from "zod"
import { readOnly, type ToolContext } from "./shared.js"

export function registerSearchCustomers({ server, api, withNotice }: ToolContext): void {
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
}
