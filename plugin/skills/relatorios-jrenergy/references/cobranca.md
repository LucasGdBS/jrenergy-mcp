# Cobrança

Mostra tudo o que está em aberto: o que já venceu, o que ainda vai vencer e quem nem recebeu o e-mail da fatura.

## Entrada

Tudo opcional: mês ou período, usina ou cliente. Sem filtro, traga tudo o que está em aberto.

- Cliente citado pelo nome: use `search_customers` primeiro, como no extrato do cliente (se houver mais de um
  resultado, pergunte qual).
- Usina citada pelo nome: traga as faturas sem plantId e fique só com as linhas cuja usina (plant) tem esse nome.
  Assim também funciona para usinas desativadas que ainda têm faturas em aberto.

## Chamada

`list_invoices` com status OPEN (e os filtros pedidos), paginando até nextOffset vir null.

## Classificação de cada fatura

- **Situação**: "Vencida" se o vencimento (dueDate) for antes de hoje; senão, "A vencer". Para as vencidas, mostre
  também os dias de atraso.
- **E-mail**: "Não enviado" quando sentAt é null (status PENDING); senão, a data do envio.

## Abas

- **Resumo**: total em aberto e total vencido, em R$ (totalAmount) e em receita da JrEnergy (jrAmount); os mesmos
  totais por usina; quantidade de faturas vencidas; quantidade de faturas com e-mail não enviado.
- **Em aberto**: uma linha por fatura, ordenada da mais atrasada para a mais nova, com cliente, UC, usina, mês de
  referência, vencimento, situação, dias de atraso, e-mail, valor total e JrEnergy.
- **Fonte**: conforme o padrão.

## Conferências

As da seção 4 do SKILL.md. A soma das linhas de cada usina no Resumo tem de fechar com o total geral.
