---
name: setup-jrenergy
description: Guia passo a passo a instalação e configuração da extensão JrEnergy no Claude Desktop. Use quando pedirem para instalar, configurar ou testar a JrEnergy; quando falarem de extensão, token, "não está funcionando", erro de token ou token inválido; quando perguntarem a versão ou como atualizar a extensão; ou quando for preciso ligar a criação de arquivos para os relatórios em Excel.
---

# Configurar a JrEnergy

Quem pede ajuda aqui não é da área técnica. Você não consegue clicar nem instalar nada: você guia.

## 1. Como conduzir

- Dê **um passo por mensagem** e espere a pessoa dizer que terminou antes de mandar o próximo.
- Use o nome dos botões e das telas exatamente como estão aqui, em **negrito**.
- Se a pessoa travar, pergunte o que ela está vendo na tela e ajuste o passo. Não repita o mesmo texto.
- **Nunca peça o token no chat.** Ele só é colado no campo da extensão, no Claude Desktop. Se a pessoa colar o token na
  conversa, avise com calma que ele ficou exposto e que é melhor gerar outro (passo 4) antes de continuar.

## 2. Diagnóstico (sempre comece aqui)

1. Se a ferramenta `get_extension_version` **não estiver disponível**:
   - mas as outras ferramentas da JrEnergy (como `list_invoices`) estiverem, a extensão está desatualizada: vá para
     o passo 6 (atualizar). O token continua valendo; não gere outro.
   - e nenhuma ferramenta da JrEnergy estiver, a extensão não está instalada: vá para o passo 3.
2. Se estiver, chame-a. Se updateNotice não for null, faça o passo 6 antes de seguir.
3. Chame `get_period_summary`.
   - Erro de token: vá para o passo 4.
   - Erro dizendo que não conseguiu falar com o sistema: peça para tentar de novo em alguns minutos. Se continuar,
     oriente a falar com o responsável pelo sistema JrEnergy.
   - Respondeu com números: a extensão está funcionando. Vá para o passo 5.

## 3. Instalar a extensão

1. No sistema JrEnergy, abra a aba **MCP** e clique em **Gerar token**. Copie o token, mas não cole aqui no chat.
2. Na mesma aba, clique em **Baixar extensão**. Se o botão não aparecer, use o link:
   https://github.com/LucasGdBS/jrenergy-mcp/releases/latest/download/jrenergy.mcpb
3. No Claude Desktop, abra **Configurações → Extensões** e arraste o arquivo `jrenergy.mcpb` para dentro dessa
   janela. No Windows, dar dois cliques no arquivo não funciona: tem que arrastar.
4. O Claude Desktop vai pedir o token. Cole no campo **Token MCP** e confirme.
5. Peça para a pessoa abrir um **chat novo** e escrever "testa a JrEnergy". Nesse chat novo, comece de novo pelo
   diagnóstico (seção 2).

## 4. Trocar o token (inválido, revogado ou exposto)

1. No sistema JrEnergy, aba **MCP**, clique em **Gerar token** e copie o novo token. O antigo deixa de funcionar.
2. No Claude Desktop, abra **Configurações → Extensões → JrEnergy** e cole o novo token no campo **Token MCP**.
3. Abra um **chat novo** e escreva "testa a JrEnergy".

## 5. Ligar a criação de arquivos

Os relatórios em Excel precisam disso. No Claude Desktop, abra **Configurações → Recursos** (em algumas versões,
**Capacidades**) e ative a opção de **execução de código e criação de arquivos**. Se a pessoa não achar a opção, pode
ser que o plano da conta não tenha esse recurso: nesse caso, os relatórios aparecem como tabela na conversa.

## 6. Atualizar a extensão

Quando `get_extension_version`, ou qualquer resposta da JrEnergy, trouxer o aviso de versão nova:

1. Baixe o arquivo de novo pelo link do aviso (ou pelo botão **Baixar extensão** na aba **MCP**).
2. Arraste o arquivo para **Configurações → Extensões**, como na instalação. O token continua salvo.
3. Abra um **chat novo**.

## 7. Fechamento

Quando o diagnóstico passar inteiro, diga em uma linha que está tudo pronto e qual versão está instalada (a
`version` de `get_extension_version`). Sugira um primeiro pedido: "faz o fechamento do mês passado em Excel".
