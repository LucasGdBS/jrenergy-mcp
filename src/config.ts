declare const __VERSION__: string
declare const __API_URL__: string

/** Everything injected at build time (scripts/build.mjs) or read from the environment. */
export const config = {
  version: __VERSION__,
  apiUrl: __API_URL__,
  token: process.env.JRENERGY_TOKEN?.trim() ?? "",
}
