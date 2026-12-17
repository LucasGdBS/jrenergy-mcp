# jrenergy-mcp

Extensão do Claude Desktop (`.mcpb`) com um servidor MCP stdio, **somente leitura**, que consulta os endpoints
`/api/mcp/*` da app JrEnergy. Uso, instalação e fluxo de release: ver `README.md`.

## Onde fica cada coisa

| Arquivo | Responsabilidade |
| --- | --- |
| `src/index.ts` | Entrypoint: junta config, API, aviso de versão nova e server; conecta no stdio. Só wiring. |
| `src/config.ts` | Única leitura de env/constantes de build (`__VERSION__`, `__API_URL__`, `JRENERGY_TOKEN`). |
| `src/server.ts` | Cria o `McpServer` e registra as tools. |
| `src/tools/index.ts` | Lista `TOOLS` e o `withNotice` (anexa o aviso de versão nova a toda resposta). |
| `src/tools/shared.ts` | `ToolContext`, schema `yearMonth`, textos de descrição reutilizados, `readOnly`. |
| `src/tools/<tool>.ts` | Uma tool por arquivo, nome do arquivo = nome da tool em kebab-case. Só schema + descrição + chamada à API. |
| `src/services/jrenergy-api.ts` | Único lugar que faz HTTP para a app; converte toda falha numa mensagem pt-BR para o Claude. |
| `src/services/update-check.ts` | Consulta a última Release no GitHub. |
| `tests/` | Espelha `src/` (Vitest). |
| `scripts/build.mjs` | esbuild → `server/index.js`, injetando versão e URL da API. |
| `scripts/smoke.mjs` | Sobe o build e confere `initialize` + `tools/list` e stdout limpo. |

## Adicionar ou mudar uma tool

1. Criar `src/tools/<nome>.ts` exportando `register<Nome>(ctx: ToolContext)`, seguindo as existentes
   (`annotations: readOnly`, resposta via `withNotice(api.get(...))`).
2. Adicionar em `TOOLS` (`src/tools/index.ts`).
3. Atualizar junto: `NAMES` e o teste de endpoint em `tests/tools/index.test.ts`, `EXPECTED_TOOLS` em
   `scripts/smoke.mjs`, a lista `tools` do `manifest.json` e a tabela de ferramentas do `README.md`.

Descrições das tools são o que o Claude lê para escolher a tool: escreva em pt-BR, diga unidades (R$, kWh,
fração) e de onde vêm os ids.

## Regras

- Nunca escrever no stdout (`console.log`): é o canal do protocolo MCP. Use `console.error`. O eslint bloqueia.
- Somente leitura: nenhuma tool altera dados na app.
- Tools não fazem `fetch` direto; tudo passa por `services/jrenergy-api.ts`.
- Branches saem da `develop` e voltam por PR para `develop`.

## Comandos

```bash
npm run lint && npm run typecheck && npm test
API_URL=http://localhost:3000 npm run build && node scripts/smoke.mjs   # build exige API_URL
npx mcpb validate manifest.json
```
