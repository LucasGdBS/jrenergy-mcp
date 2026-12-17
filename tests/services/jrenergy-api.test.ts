import { describe, expect, it, vi } from "vitest"
import { createApi } from "../../src/services/jrenergy-api.js"

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } })

describe("createApi", () => {
  it("builds the URL without undefined params and sends the Bearer token", async () => {
    const fetch = vi.fn().mockResolvedValue(json(200, { a: 1 }))
    const api = createApi({ baseUrl: "https://x", token: "jre_t", fetch })
    const res = await api.get("/api/mcp/invoices", { month: 3, year: 2026, status: undefined })
    expect(fetch.mock.calls[0][0]).toBe("https://x/api/mcp/invoices?month=3&year=2026")
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe("Bearer jre_t")
    expect(res).toEqual({ content: [{ type: "text", text: '{"a":1}' }] })
  })

  it("401 and empty token → token message; empty token never calls the API", async () => {
    const fetch = vi.fn().mockResolvedValue(json(401, { error: "x" }))
    const r401 = await createApi({ baseUrl: "https://x", token: "jre_t", fetch }).get("/a")
    expect(r401.isError).toBe(true)
    expect(r401.content[0].text).toContain("Token inválido")

    const fetch2 = vi.fn()
    const empty = await createApi({ baseUrl: "https://x", token: "", fetch: fetch2 }).get("/a")
    expect(empty.content[0].text).toContain("Token inválido")
    expect(fetch2).not.toHaveBeenCalled()
  })

  it("token with characters a header can't carry → token message, no request", async () => {
    for (const token of ["jre_aç", "jre_a\u2028b", "“jre_a”", "jre_a b"]) {
      const fetch = vi.fn()
      const res = await createApi({ baseUrl: "https://x", token, fetch }).get("/a")
      expect(res.content[0].text, token).toContain("Token inválido")
      expect(fetch).not.toHaveBeenCalled()
    }
  })

  it("400/404 → the server's pt-BR error", async () => {
    const fetch = vi.fn().mockResolvedValue(json(400, { error: "Período inválido: início depois do fim" }))
    const res = await createApi({ baseUrl: "https://x", token: "t", fetch }).get("/a")
    expect(res).toEqual({ isError: true, content: [{ type: "text", text: "Período inválido: início depois do fim" }] })
  })

  it("network failure, 5xx or non-JSON → generic unavailable message", async () => {
    for (const fetch of [
      vi.fn().mockRejectedValue(new TypeError("fetch failed")),
      vi.fn().mockResolvedValue(new Response("<html>Bad gateway</html>", { status: 502 })),
      vi.fn().mockResolvedValue(new Response("<html>oops</html>", { status: 200 })),
    ]) {
      const res = await createApi({ baseUrl: "https://x", token: "t", fetch }).get("/a")
      expect(res.isError).toBe(true)
      expect(res.content[0].text).toContain("Não consegui falar")
    }
  })
})
