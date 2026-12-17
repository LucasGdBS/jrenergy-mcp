import { z } from "zod"
import { PERIOD, readOnly, yearMonth, type ToolContext } from "./shared.js"

export function registerGetPlantGeneration({ server, api, withNotice }: ToolContext): void {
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
}
