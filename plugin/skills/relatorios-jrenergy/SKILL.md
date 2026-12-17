---
name: relatorios-jrenergy
description: Gera relatórios de auditoria da JrEnergy em planilha Excel com dados do sistema JrEnergy. Use sempre que pedirem um relatório, planilha ou Excel sobre a JrEnergy, ou falarem em fechamento do mês, faturamento, cobrança, inadimplência, faturas em aberto ou vencidas, extrato ou histórico de um cliente, saldo de créditos, geração das usinas ou auditoria.
---

# Relatórios da JrEnergy

Quem pede estes relatórios é a equipe administrativa e a diretoria da JrEnergy. Elas conhecem bem o negócio, mas não
são da área técnica. Fale como num e-mail de trabalho: claro, direto e sem termos de programação.

## 1. Antes de tudo

- Se `get_extension_version` não estiver disponível, mas as outras ferramentas da JrEnergy estiverem, a extensão está
  desatualizada: a versão antiga ignora o período e a paginação e traria números errados. Não gere o relatório; siga a
  skill **setup-jrenergy**, parte de atualizar a extensão, e só depois volte.
- Se as ferramentas da JrEnergy (`search_customers`, `list_invoices` e as demais) não estiverem disponíveis, ou se
  derem erro de token, siga a skill **setup-jrenergy** para instalar a extensão ou trocar o token. Só depois volte ao
  relatório.
- Todo número vem das ferramentas. Nunca invente, estime ou complete um valor que faltar: diga o que faltou.

## 2. Escolha o relatório

Leia a referência correspondente antes de chamar qualquer ferramenta:

| Pedido | Referência |
| --- | --- |
| Fechamento do mês, faturamento de um mês, "como foi novembro" | `references/fechamento-mensal.md` |
| Cobrança, inadimplência, quem está devendo, faturas em aberto ou vencidas | `references/cobranca.md` |
| Extrato, histórico ou situação de um cliente | `references/extrato-cliente.md` |
| Geração, produção ou desempenho das usinas | `references/geracao-usinas.md` |

Se o pedido não se encaixar em nenhum deles, responda com as ferramentas normalmente e aplique as seções 3 a 5.

## 3. Glossário

- **UC**: unidade consumidora, o código da instalação na Neoenergia.
- **Faturamento** = `jrAmount`, a receita da JrEnergy. A conta da Neoenergia nunca entra no faturamento.
- `totalAmount`: o valor total cobrado do cliente na fatura.
- `distributorAmount`: o valor da conta da Neoenergia. `discount`: o desconto dado ao cliente, em R$.
  `creditsKwh`: os créditos em kWh compensados na conta.
- **GDI e GDII**: quando `gdiiAmount` é null, o contrato é GDI e totalAmount = jrAmount + distributorAmount. Quando
  `gdiiAmount` tem valor, o contrato é GDII: o cliente paga a Neoenergia direto, totalAmount = jrAmount, e
  distributorAmount serve só de referência.
- **Status**: PENDING = ainda não enviada; SENT = enviada e não paga; PAID = paga. O sistema não guarda a data do
  pagamento, então diga *se* a fatura foi paga, nunca *quando*.
- `discountRate` é uma fração: 0.15 significa 15%.

## 4. Regras de auditoria

- `list_invoices` devolve no máximo 50 linhas por chamada. Enquanto `nextOffset` não for null, chame de novo com
  offset = nextOffset. Nunca entregue uma página como se fosse a lista completa.
- Compare sempre arredondando: R$ em centavos (0,01) e kWh em 0,001. Diferenças menores que isso não são divergência.
- Some `jrAmount` e `totalAmount` de todas as linhas e compare com `totals`. Se não bater, mostre a diferença no
  Resumo. Não esconda.
- Nas faturas GDI, confira linha a linha se totalAmount = jrAmount + distributorAmount, e liste as que não batem.
- Nunca descarte nem altere linhas. Se uma linha parecer estranha, mantenha-a e aponte o problema.

## 5. Padrão da planilha

- Nome do arquivo: `JrEnergy - <relatório> - <período>.xlsx`, por exemplo `JrEnergy - Fechamento - 2026-11.xlsx`.
- A primeira aba é **Resumo**; depois vêm as abas de detalhe; a última é **Fonte**.
- Aba **Fonte**: cada chamada de ferramenta com os parâmetros usados e quantas linhas voltaram, a data e hora da
  consulta, e cada conferência da seção 4 com o resultado (OK, ou a diferença encontrada).
- Valores em R$ e kWh entram como número, nunca como texto. Formatos: `R$ #,##0.00` para dinheiro, `#,##0.000` para
  kWh, `0.0%` para percentuais. Datas em dd/mm/aaaa.
- Cabeçalho em negrito e congelado, com filtro ligado e colunas com largura ajustada.

## 6. Se não der para gerar o arquivo

Se você não conseguir criar arquivos, explique em linguagem simples: "No Claude Desktop, abra Configurações →
Recursos (em algumas versões, Capacidades) e ative a opção de execução de código e criação de arquivos. Depois, é só
pedir de novo." Enquanto isso, mostre o Resumo como tabela na conversa.

## 7. Resposta na conversa

Junto com a planilha, escreva de 3 a 5 linhas com os números principais e qualquer divergência encontrada. Não cite
nomes de ferramentas, campos ou parâmetros.
