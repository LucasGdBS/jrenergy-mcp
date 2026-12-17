# Extrato do cliente

Mostra o histórico do último ano de um cliente: dados, contratos, todas as faturas e o saldo de créditos mês a mês.

## Entrada

Nome, CPF/CNPJ ou UC do cliente. Período: os últimos 12 meses, contando o mês atual (por exemplo, em dezembro de 2026
vai de 2026-01 a 2026-12). Se pedirem outro período, use o que pediram.

## Encontrar o cliente

Chame `search_customers` com o que a pessoa informou.

- **1 resultado**: siga.
- **Mais de 1 resultado, ou omitted maior que 0**: não escolha sozinho. Liste nome, CPF/CNPJ e UCs de cada um e
  pergunte qual é. Se omitted for maior que 0, peça também um termo mais específico (nome completo, documento ou UC).
- **Nenhum resultado**: avise e peça outro termo.

## Chamadas, nesta ordem

1. `get_customer` com o customerId.
2. `list_invoices` com customerId, status ALL e from/to do período, paginando até nextOffset vir null.
3. `get_customer_credit_balance` com customerId e o mesmo from/to.

## Abas

- **Cliente**: nome, CPF/CNPJ, e-mail, telefone, ativo ou não; e, por contrato, UC, usina, endereço, desconto
  (discountRate em %), % de crédito vigente, dia de vencimento e se está ativo.
- **Faturas**: uma linha por fatura, em ordem de mês de referência, com UC, mês de referência, vencimento, status,
  enviada em, valor total, JrEnergy, Neoenergia, desconto, kWh compensados e tipo (GDI ou GDII).
- **Créditos**: por UC e mês, o saldo inicial, os kWh recebidos da usina (injectedKwh), os kWh usados (usedKwh) e o
  saldo final; mais uma linha com o saldo no fim do período de cada UC (currentBalanceKwh). Só chame de "saldo
  atual" se o período terminar no mês atual.
- **Fonte**: conforme o padrão.

## Avisos

- Contratos que ainda não têm conta de energia importada não aparecem na aba Créditos. Se algum contrato de
  `get_customer` não aparecer lá, diga isso no Resumo da resposta.
- Meses sem fatura ficam sem linha. Não preencha com zero.

## Conferências

As da seção 4 do SKILL.md.
