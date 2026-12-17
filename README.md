# JrEnergy — extensão do Claude Desktop

Consulte o sistema da JrEnergy conversando com o Claude: faturas em aberto, faturamento do período,
geração das usinas, dados e saldo de créditos dos clientes. **Somente leitura**: a extensão não altera nada.

## Ferramentas

Todas são somente leitura e, exceto `get_extension_version`, chamam os endpoints `/api/mcp/*` da app com o token do admin.

| Tool | Para quê | Parâmetros | Endpoint |
| --- | --- | --- | --- |
| `search_customers` | Achar um cliente pelo nome, CPF/CNPJ ou UC; devolve os ids usados pelas outras tools (até 10) | `query` | `GET /api/mcp/customers?q=` |
| `get_customer` | Dados cadastrais e contratos: UC, usina, endereço, desconto, % de crédito vigente | `customerId` | `GET /api/mcp/customers/{id}` |
| `list_invoices` | Faturas por período/status/cliente/usina, com vencimento, valores (JrEnergy, Neoenergia, desconto, kWh compensados) e data de envio do e-mail (`sentAt`). Padrão: em aberto. Paginada por `nextOffset` | `from`, `to` (AAAA-MM) ou `month`, `year`; `status` (`OPEN`·`PENDING`·`SENT`·`PAID`·`ALL`), `customerId`, `plantId`, `offset` | `GET /api/mcp/invoices` |
| `get_plant_generation` | kWh injetados por usina, mês a mês, e o total | `from`, `to` (AAAA-MM), `plantId` | `GET /api/mcp/generation` |
| `get_period_summary` | Faturamento emitido e recebido (receita da JrEnergy), kWh gerados e consumidos, faturas por status | `from`, `to` | `GET /api/mcp/summary` |
| `get_customer_credit_balance` | Saldo de créditos (kWh) por contrato, mês a mês | `customerId`, `from`, `to` | `GET /api/mcp/customers/{id}/credit-balance` |
| `get_extension_version` | Versão instalada e aviso de versão nova; funciona sem token (diagnóstico) | — | nenhum |

Período padrão: últimos 12 meses até o mês atual (exceto `list_invoices`, que sem período não filtra por data).
Listas têm no máximo 50 linhas (`total` e `omitted` dizem quantas existem e quantas ficaram de fora); em `list_invoices`,
`nextOffset` dá a próxima página.

## Instalar o plugin de relatórios (recomendado)

O plugin ensina o Claude a montar relatórios de auditoria em Excel (fechamento do mês, cobrança, extrato do cliente,
geração das usinas) e a instalar a extensão com você, passo a passo.

1. No Claude Desktop, abra a tela de plugins, escolha **adicionar marketplace** e cole
   `https://github.com/LucasGdBS/jrenergy-mcp`.
2. Instale o plugin **jrenergy-relatorios**.
3. Num chat novo, diga **"me ajuda a configurar a JrEnergy"**. O Claude guia a instalação da extensão, o token e a
   criação de arquivos.
4. Pronto. Peça, por exemplo: "faz o fechamento de novembro em Excel".

## Instalar só a extensão

1. No sistema JrEnergy, abra a aba **MCP** e clique em **Gerar token**. Copie o token.
2. Clique em **Baixar extensão** (ou baixe [jrenergy.mcpb](https://github.com/LucasGdBS/jrenergy-mcp/releases/latest/download/jrenergy.mcpb)).
3. No Claude Desktop, abra **Configurações → Extensões** e arraste o arquivo `jrenergy.mcpb` para dentro da janela.
   (Dar dois cliques no arquivo não funciona no Windows.)
4. Cole o token quando o Claude pedir.
5. Num chat novo, pergunte algo como "quais faturas estão em aberto este mês?".

**Atualizar:** quando houver versão nova, o próprio Claude avisa na conversa. Baixe o arquivo de novo e arraste
para a mesma tela; o token continua salvo.

**Token revogado ou trocado:** gere um novo na aba MCP e atualize em Configurações → Extensões → JrEnergy.

## Desenvolver

```bash
npm i
API_URL=http://localhost:3000 npm run build
# com a app JrEnergy rodando em localhost:3000 e um token gerado na aba MCP:
JRENERGY_TOKEN=jre_... npx @modelcontextprotocol/inspector node server/index.js
```

- `npm test` — testes (Vitest)
- `API_URL=<url> npm run pack` — gera `jrenergy.mcpb` apontando pra essa URL (ex.: `http://localhost:3000`).
  Sem `API_URL` o build falha. No GitHub a URL vem da variável `API_URL` dos Environments: `production`
  (`https://www.jrenergy.app`, usada pela Release) e `development` (`https://jrenergy-dev.vercel.app`).
- Pra testar sem release: todo PR gera um `.mcpb` apontando pro dev (aba Actions → run → Artifacts
  `jrenergy-dev-mcpb`). Ele tem o mesmo nome da extensão de produção e a substitui ao instalar.
- Fluxo: branches de feature saem da `develop` e voltam por PR. Só a `develop` entra na `main`, e o título do PR
  `develop → main` precisa começar com `[Patch]`, `[Minor]` ou `[Major]`.
- Release: o merge na `main` cria a tag `vX.Y.Z` (bump pelo prefixo do título do PR) e publica o `jrenergy.mcpb`
  na Release. `main` e `develop` são protegidas: sem push direto e sem force push.

Nunca use `console.log` no servidor: o stdout é o canal do protocolo MCP. Use `console.error`.
