// Starts the built server over stdio and checks it answers initialize + tools/list
// with 6 tools and nothing else on stdout (a stray console.log breaks the protocol).
import { spawn } from "node:child_process"

const EXPECTED_TOOLS = 7
const child = spawn(process.execPath, ["server/index.js"], {
  env: { ...process.env, JRENERGY_TOKEN: "" },
  stdio: ["pipe", "pipe", "inherit"],
})

const fail = (msg) => {
  console.error(`smoke: FAIL — ${msg}`)
  child.kill()
  process.exit(1)
}
const timer = setTimeout(() => fail("no tools/list answer in 5s"), 5000)

let buf = ""
child.stdout.on("data", (chunk) => {
  buf += chunk
  let nl
  while ((nl = buf.indexOf("\n")) >= 0) {
    const line = buf.slice(0, nl)
    buf = buf.slice(nl + 1)
    let msg
    try {
      msg = JSON.parse(line)
    } catch {
      fail(`non-JSON on stdout: ${line.slice(0, 80)}`)
    }
    if (msg.jsonrpc !== "2.0") fail(`not JSON-RPC: ${line.slice(0, 80)}`)
    if (msg.id === 2) {
      const n = msg.result?.tools?.length
      if (n !== EXPECTED_TOOLS) fail(`expected ${EXPECTED_TOOLS} tools, got ${n}`)
      clearTimeout(timer)
      console.error(`smoke: ok (${n} tools)`)
      child.kill()
      process.exit(0)
    }
  }
})

const send = (m) => child.stdin.write(JSON.stringify({ jsonrpc: "2.0", ...m }) + "\n")
send({ id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "smoke", version: "0" } } })
send({ method: "notifications/initialized" })
send({ id: 2, method: "tools/list" })
