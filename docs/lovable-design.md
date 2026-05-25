# Design Lovable - Relatorio de Patrocinador

Este documento define a tela inicial que deve ser montada no Lovable para apresentar a comprovacao de patrocinadores.

## Objetivo da Tela

Criar uma pagina individual por patrocinador e trimestre, usando apenas o JSON entregue pelo n8n.

Exemplo de rota desejada no front-end:

```txt
/relatorios/duratex/2026/t1
```

Fonte de dados:

```txt
GET /webhook/gmad/patrocinadores/relatorio?slug=duratex&ano=2026&trimestre=1
```

## Estrutura Visual

### 1. Cabecalho do Relatorio

Usar os campos:

- `sponsor.name`
- `period.label`
- `summary.status`
- `summary.executive_text`
- `sponsor.logo_url`, quando existir
- `sponsor.colors.primary` e `sponsor.colors.secondary`, quando existirem

O cabecalho deve deixar claro que o relatorio e individual. Nao exibir outros fornecedores na mesma tela.

### 2. KPIs do Trimestre

Cards compactos:

- provas encontradas: `kpis.total_proofs`
- provas validadas: `kpis.total_validated`
- canais previstos: `kpis.channels_count`
- conclusao geral: `kpis.completion_percent`

### 3. Status por Canal

Lista ou grid com os itens de `channels`.

Regras de exibicao:

- `status_label = Comprovado`: destaque positivo.
- `status_label = Parcial`: destaque neutro.
- `status_label = Em haver`: destaque de pendencia.
- `missing_items` deve aparecer como observacao curta, sem parecer erro tecnico.

Canais previstos desde o MVP:

- Portal Tudo Para Moveis
- Instagram
- Canva
- ClickUp

### 4. Linha do Tempo Mensal

Usar `monthly_status`.

Cada mes deve mostrar:

- nome do mes;
- total de provas;
- status visual;
- legenda `Em haver` quando `status` for `pending`.

### 5. Provas do Drive

Usar `proofs`.

Cada prova deve exibir:

- titulo;
- canal;
- data de publicacao;
- resumo;
- botao/link para `drive_url`;
- link de origem `source_url`, quando diferente do Drive.

### 6. Legenda

Usar `status_legend` para manter a legenda controlada pelo backend.

O Lovable nao deve inventar novos textos de status. Se precisar mudar a palavra "Em haver", mudar no JSON do n8n.

## Prompt Base para Lovable

```txt
Crie uma tela de relatorio individual de patrocinador para a GMAD.

A tela consome um JSON no formato de examples/duratex-output-lovable.json.
O relatorio e por patrocinador + trimestre.
Use Duratex 2026 T1 como exemplo inicial.

Secoes obrigatorias:
- cabecalho com patrocinador, periodo e resumo executivo;
- KPIs compactos;
- status por canal;
- linha do tempo mensal;
- lista de provas com links para Drive;
- legenda de status usando o array status_legend.

Estados:
- complete deve aparecer como Comprovado;
- partial deve aparecer como Parcial;
- pending e not_configured devem aparecer como Em haver.

Nao buscar Drive, Google Sheets ou ClickUp diretamente no front-end.
O front-end deve consumir apenas o endpoint n8n.
```

## Criterios de Aceite

- Duratex 2026 T1 mostra 5 provas do Portal.
- Instagram, Canva e ClickUp aparecem como `Em haver`.
- Janeiro e marco aparecem como `Em haver`; fevereiro aparece como `Comprovado`.
- Nenhum dado de outro patrocinador aparece na tela.
- Todos os links de prova usam o campo `drive_url`.
