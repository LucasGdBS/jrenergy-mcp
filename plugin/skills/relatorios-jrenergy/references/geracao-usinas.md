# Geração das usinas

Mostra quantos kWh cada usina injetou na rede, mês a mês.

## Entrada

- Período: o pedido, ou, se não disserem, os últimos 12 meses (padrão da ferramenta).
- Usina: opcional. Se citarem uma pelo nome, chame primeiro sem plantId para descobrir o id.

## Chamada

`get_plant_generation` com from/to (e plantId, se houver).

## Abas

- **Resumo**: por usina, o total do período, a média mensal (só sobre os meses com leitura), o melhor e o pior mês, e
  a quantidade de meses sem leitura; mais uma linha com o total geral.
- **Mensal**: uma linha por usina e uma coluna por mês (AAAA-MM), com kWh.
- **Fonte**: conforme o padrão.

## Avisos

- Sem usina escolhida, só entram as usinas ativas. Diga isso na resposta.
- Mês sem leitura fica vazio, nunca zero, e não entra na média.

## Conferências

O total de cada usina no Resumo é igual a totalKwh da ferramenta. O total geral é a soma das usinas.
