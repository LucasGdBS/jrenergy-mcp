export type ToolResult = { content: { type: "text"; text: string }[]; isError?: boolean }
export type Params = Record<string, string | number | undefined>
export type Api = { get(path: string, params?: Params): Promise<ToolResult> }

const TOKEN_ERROR =
  "Token inválido ou revogado. Gere um novo na aba MCP do sistema JrEnergy e atualize em Configurações → Extensões → JrEnergy no Claude Desktop."
const UNAVAILABLE = "Não consegui falar com o sistema da JrEnergy agora. Tente de novo em instantes."

const text = (t: string, isError = false): ToolResult => ({
  content: [{ type: "text", text: t }],
  ...(isError && { isError: true }),
})

/** The only place that talks HTTP to the app; turns every failure into a pt-BR message for Claude. */
export function createApi(opts: { baseUrl: string; token: string; fetch?: typeof fetch; timeoutMs?: number }): Api {
  const doFetch = opts.fetch ?? fetch
  return {
    async get(path, params = {}) {
      // A pasted token with smart quotes/invisible chars would make fetch throw before any request.
      if (!/^[\x21-\x7E]+$/.test(opts.token)) return text(TOKEN_ERROR, true)

      const qs = new URLSearchParams()
      for (const [k, v] of Object.entries(params)) if (v !== undefined) qs.set(k, String(v))
      const url = `${opts.baseUrl}${path}${qs.size ? `?${qs}` : ""}`

      let res: Response
      let body: unknown
      try {
        res = await doFetch(url, {
          headers: { Authorization: `Bearer ${opts.token}` },
          signal: AbortSignal.timeout(opts.timeoutMs ?? 15_000),
        })
        if (res.status === 401) return text(TOKEN_ERROR, true)
        body = await res.json()
      } catch {
        return text(UNAVAILABLE, true)
      }

      if (res.ok) return text(JSON.stringify(body))
      const error = (body as { error?: unknown })?.error
      if ((res.status === 400 || res.status === 404) && typeof error === "string") return text(error, true)
      return text(UNAVAILABLE, true)
    },
  }
}
