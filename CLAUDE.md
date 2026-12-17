# jrenergy-mcp

Extensão do Claude Desktop (`.mcpb`) com um servidor MCP stdio, **somente leitura**, que consulta os endpoints
`/api/mcp/*` da app JrEnergy, e um plugin (`plugin/`) com skills que usam essas tools para relatórios e setup. Uso, instalação e fluxo de release: ver `README.md`.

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
| `.claude-plugin/marketplace.json` | Faz do repo um marketplace; aponta para `plugin/`. |
| `plugin/` | Plugin `jrenergy-relatorios`: só skills em Markdown (`relatorios-jrenergy`, `setup-jrenergy`), sem servidor. |
| `tests/plugin/` | Confere que toda tool citada nas skills existe, que o marketplace aponta para o plugin e que ele tem versão. |

## Adicionar ou mudar uma tool

1. Criar `src/tools/<nome>.ts` exportando `register<Nome>(ctx: ToolContext)`, seguindo as existentes
   (`annotations: readOnly`, resposta via `withNotice(api.get(...))`).
2. Adicionar em `TOOLS` (`src/tools/index.ts`).
3. Atualizar junto: `NAMES` e o teste de endpoint em `tests/tools/index.test.ts`, `EXPECTED_TOOLS` em
   `scripts/smoke.mjs`, a lista `tools` do `manifest.json`, a tabela de ferramentas do `README.md` e as skills em
   `plugin/skills/` que citam a tool (se mexer nelas, suba a versão do plugin; ver Regras).

Descrições das tools são o que o Claude lê para escolher a tool: escreva em pt-BR, diga unidades (R$, kWh,
fração) e de onde vêm os ids.

## Regras

- Nunca escrever no stdout (`console.log`): é o canal do protocolo MCP. Use `console.error`. O eslint bloqueia.
- Somente leitura: nenhuma tool altera dados na app.
- Tools não fazem `fetch` direto; tudo passa por `services/jrenergy-api.ts`.
- Mexeu em qualquer arquivo de `plugin/`? Suba o `version` em `plugin/.claude-plugin/plugin.json` no mesmo PR
  (patch para texto/ajuste, minor para skill ou relatório novo). Sem isso a equipe não recebe a atualização.

## Plugin de relatórios

- Público: equipe administrativa e CEO da JrEnergy, no Claude Desktop, sem conhecimento técnico. As skills falam pt-BR
  simples; nada de "MCP", "offset" ou nomes de campos nas mensagens ao usuário.
- O servidor fica só no `.mcpb` (o token mora lá). O plugin não declara servidor MCP.
- Todo nome no formato `get_*`, `list_*` ou `search_*` nas skills tem de ser uma tool que existe: o teste em
  `tests/plugin/` confere.
- Mudou instalação, token ou atualização no `README.md`? Mude junto `plugin/skills/setup-jrenergy/SKILL.md`.
- Mudou algo em `plugin/`? Suba o `version` de `plugin/.claude-plugin/plugin.json` (semver): é por ele que o Claude
  sabe que há atualização. O CI (`plugin-version`) falha se esquecer. É a única versão mantida à mão no repo; o
  marketplace lê a `main`, então a atualização chega à equipe no merge da release.

## Gitflow

- `main` e `develop` são protegidas: sem push direto e sem force push. Tudo entra por PR.
- Trabalho novo: branch a partir da `develop` → PR para `develop`. Nunca abrir PR de feature direto para a `main`.
- Todo PR roda o CI (lint, typecheck, testes, build, smoke, `mcpb validate`) e gera um `.mcpb` apontando pro
  ambiente de dev (artifact `jrenergy-dev-mcpb` no run do Actions) para testar no Claude Desktop.
- Release: PR `develop → main` (o `pr-rules.yml` só aceita a `develop` como origem). O título tem que começar
  com `[Patch]`, `[Minor]` ou `[Major]`, ex.: `[Minor] release: invoice tools`.
- O merge na `main` dispara o `release.yml`: calcula a próxima tag `vX.Y.Z` pelo prefixo do título, builda
  contra a API de produção e publica o `jrenergy.mcpb` na GitHub Release.
- A versão da extensão só existe na tag/build: `package.json` e `manifest.json` ficam em `0.0.0` no repo (o plugin é a
  exceção, ver acima). Não altere a
  versão à mão. Builds `0.0.0` não checam atualização.
- URL da API vem da variável `API_URL` dos GitHub Environments: `production` (Release) e `development` (PRs).

## Comandos

```bash
npm run lint && npm run typecheck && npm test
API_URL=http://localhost:3000 npm run build && node scripts/smoke.mjs   # build exige API_URL
npx mcpb validate manifest.json
```
