# Fechamento do mês

Mostra o resultado de um mês: faturamento, quanto já entrou, geração e as faturas do mês, todas conferidas.

## Entrada

- Mês e ano. Se não disserem o mês, use o mês anterior ao atual e avise na resposta.
- Para um período de vários meses (um trimestre, por exemplo), use os mesmos passos com from/to cobrindo o período, e
  na aba Faturas inclua o mês de referência de cada linha.

## Chamadas, nesta ordem

1. `get_period_summary` com from = to = o mês (AAAA-MM).
2. `list_invoices` com status ALL e from = to = o mês, paginando até nextOffset vir null.
3. `get_plant_generation` com from = to = o mês.

## Abas

- **Resumo**: faturamento emitido (revenue.issued), recebido (revenue.received), a receber (emitido − recebido),
  kWh gerados, kWh consumidos pelos clientes, quantidade de faturas por status (PENDING, SENT, PAID) e o resultado
  das conferências.
- **Faturas**: uma linha por fatura com cliente, UC, usina, mês de referência, vencimento, status, enviada em (sentAt,
  vazio se nunca enviada), valor total, JrEnergy, Neoenergia, desconto, kWh compensados e tipo (GDI ou GDII).
- **Geração**: uma linha por usina com os kWh do mês.
- **Fonte**: conforme o padrão.

## Conferências

- A soma de jrAmount das faturas é igual a revenue.issued do resumo.
- A contagem de faturas por status nas linhas é igual à do resumo (invoices).
- O kWh gerado do resumo soma todas as usinas, mas a aba Geração mostra só as ativas. Se a soma da aba for menor,
  explique no Resumo que a diferença vem de usinas desativadas que geraram no mês.
- As conferências gerais da seção 4 do SKILL.md.
