# JrEnergy — extensão do Claude Desktop

Consulte o sistema da JrEnergy conversando com o Claude: faturas em aberto, faturamento do período,
geração das usinas, dados e saldo de créditos dos clientes. **Somente leitura**: a extensão não altera nada.

## Instalar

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
npm run build
# com a app JrEnergy rodando em localhost:3000 e um token gerado na aba MCP:
JRENERGY_API_URL=http://localhost:3000 JRENERGY_TOKEN=jre_... npx @modelcontextprotocol/inspector node server/index.js
```

- `npm test` — testes (Vitest)
- `npm run pack` — gera `jrenergy.mcpb`
- Release: crie a tag `vX.Y.Z`; o GitHub Actions publica o `.mcpb` na Release.

Nunca use `console.log` no servidor: o stdout é o canal do protocolo MCP. Use `console.error`.
