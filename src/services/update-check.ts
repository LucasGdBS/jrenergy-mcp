const LATEST_RELEASE = "https://api.github.com/repos/LucasGdBS/jrenergy-mcp/releases/latest"
const DOWNLOAD = "https://github.com/LucasGdBS/jrenergy-mcp/releases/latest/download/jrenergy.mcpb"

const parse = (v: string) => /^v?(\d+)\.(\d+)\.(\d+)$/.exec(v)?.slice(1).map(Number)

export function isNewer(latest: string, current: string): boolean {
  const a = parse(latest)
  const b = parse(current)
  if (!a || !b) return false
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i]
  return false
}

/** Text appended to every tool result when a newer Release exists; null otherwise or on any failure. */
export async function checkForUpdate(current: string, doFetch: typeof fetch = fetch): Promise<string | null> {
  try {
    const res = await doFetch(LATEST_RELEASE, {
      headers: { "User-Agent": "jrenergy-mcp", Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(3_000),
    })
    if (!res.ok) return null
    const { tag_name } = (await res.json()) as { tag_name?: string }
    if (!tag_name || !isNewer(tag_name, current)) return null
    return `⚠️ Há uma versão nova da extensão JrEnergy (${tag_name}). Baixe em ${DOWNLOAD} e arraste o arquivo para Configurações → Extensões do Claude Desktop. Seu token continua salvo. Avise o usuário sobre isso.`
  } catch {
    return null
  }
}
