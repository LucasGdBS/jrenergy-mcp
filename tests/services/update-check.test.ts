import { describe, expect, it, vi } from "vitest"
import { checkForUpdate, isNewer } from "../../src/services/update-check.js"

const res = (status: number, body: unknown) => new Response(JSON.stringify(body), { status })

describe("isNewer", () => {
  it("compares MAJOR.MINOR.PATCH numerically, ignoring a leading v", () => {
    expect(isNewer("v1.2.0", "1.1.9")).toBe(true)
    expect(isNewer("1.10.0", "1.9.0")).toBe(true)
    expect(isNewer("1.0.0", "1.0.0")).toBe(false)
    expect(isNewer("0.9.0", "1.0.0")).toBe(false)
    expect(isNewer("abc", "1.0.0")).toBe(false)
  })
})

describe("checkForUpdate", () => {
  it("returns the notice with the new version", async () => {
    const fetch = vi.fn().mockResolvedValue(res(200, { tag_name: "v2.0.0" }))
    const notice = await checkForUpdate("1.0.0", fetch)
    expect(notice).toContain("v2.0.0")
    expect(notice).toContain("releases/latest/download/jrenergy.mcpb")
    expect(fetch.mock.calls[0][0]).toBe("https://api.github.com/repos/LucasGdBS/jrenergy-mcp/releases/latest")
  })

  it("null when up to date or on any failure", async () => {
    expect(await checkForUpdate("2.0.0", vi.fn().mockResolvedValue(res(200, { tag_name: "v2.0.0" })))).toBeNull()
    expect(await checkForUpdate("1.0.0", vi.fn().mockRejectedValue(new Error("offline")))).toBeNull()
    expect(await checkForUpdate("1.0.0", vi.fn().mockResolvedValue(res(403, { message: "rate limit" })))).toBeNull()
    expect(await checkForUpdate("1.0.0", vi.fn().mockResolvedValue(res(200, {})))).toBeNull()
  })
})
