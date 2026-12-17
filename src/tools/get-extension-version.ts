import { readOnly, type ToolContext } from "./shared.js"

export function registerGetExtensionVersion({ server, version, getNotice }: ToolContext): void {
  server.registerTool(
    "get_extension_version",
    {
      title: "Versão da extensão",
      description:
        "Versão instalada da extensão JrEnergy e, se houver, o aviso de versão nova (updateNotice). Não precisa do sistema JrEnergy nem do token: use para conferir se a extensão está instalada e atualizada.",
      inputSchema: {},
      annotations: readOnly,
    },
    // No withNotice: the notice already goes in updateNotice.
    async () => {
      const info = {
        version,
        updateNotice: getNotice(),
        ...(version === "0.0.0" && { note: "versão de desenvolvimento" }),
      }
      return { content: [{ type: "text" as const, text: JSON.stringify(info) }] }
    },
  )
}
