# JSON para Lovable

O Lovable deve consumir um JSON final já consolidado pelo n8n. O front-end não deve buscar provas soltas no Drive nem aplicar regras de negócio complexas.

## Endpoint Alvo

```txt
GET /webhook/gmad/patrocinadores/relatorio?slug=duratex&ano=2026&trimestre=1
```

Parâmetros:

- `slug`: slug do patrocinador, por exemplo `duratex`;
- `ano`: ano do relatório, por exemplo `2026`;
- `trimestre`: número do trimestre, de `1` a `4`.

## Contrato de Resposta

O endpoint deve retornar um objeto compatível com `schemas/lovable-report.schema.json`.

Fonte recomendada para a resposta:

- `Fornecedores API`: dados do patrocinador;
- `Entregas API`: entregas/provas já consolidadas;
- `Status Mensal API` ou `Status Mensal Blog`: meses comprovados e pendentes;
- `Relatorios API`: cache final quando o JSON for pré-gerado.

Campos principais:

- `report_id`: identificador único do relatório;
- `sponsor`: dados do patrocinador;
- `period`: ano, trimestre e intervalo do relatório;
- `summary`: resumo executivo para o template visual;
- `kpis`: números consolidados;
- `channels`: status e destaques por canal;
- `proofs`: provas exibidas no relatório;
- `monthly_status`: visão mensal do período;
- `status_legend`: legenda controlada pelo backend, incluindo `Em haver`;
- `generated_at`: data/hora de geração;
- `version`: versão do contrato.

## Exemplo Resumido

```json
{
  "report_id": "report-duratex-2026-q1",
  "sponsor": {
    "slug": "duratex",
    "name": "Duratex"
  },
  "period": {
    "year": 2026,
    "quarter": 1,
    "label": "1º Trimestre de 2026"
  },
  "kpis": {
    "total_proofs": 5,
    "total_validated": 5,
    "channels_count": 4,
    "completion_percent": 25
  },
  "status_legend": [
    {
      "status": "pending",
      "label": "Em haver"
    }
  ]
}
```

## Legenda de Status

O front-end deve usar `status_label` e `status_legend`, não textos fixos espalhados pelo layout.

Status padronizados:

```txt
complete -> Comprovado
partial -> Parcial
pending -> Em haver
not_configured -> Em haver
```

Uso esperado:

- canais futuros como Instagram, Canva e ClickUp entram como `not_configured` + `Em haver`;
- meses sem prova entram como `pending` + `Em haver`;
- provas validadas entram como `validated` + `Comprovado`.

Exemplo completo:

```txt
examples/duratex-output-lovable.json
```

## Regras Para o Front-End

O Lovable pode confiar que:

- o relatório já está filtrado por patrocinador;
- nenhuma prova de outro patrocinador será exibida;
- os canais sem prova aparecem como `pending` ou `not_configured`;
- `pending` e `not_configured` devem usar a legenda visual `Em haver`;
- URLs do Drive e URLs originais já vêm prontas;
- textos de resumo já vêm preparados para exibição.

## Regras Para o n8n

O endpoint deve:

- validar parâmetros obrigatórios;
- localizar patrocinador ativo;
- carregar provas consolidadas/cacheadas;
- ler a API nova antes de consultar bases antigas;
- montar JSON final;
- registrar execução em log;
- retornar erro amigável quando não houver dados.

Resposta de erro recomendada:

```json
{
  "error": true,
  "code": "REPORT_NOT_FOUND",
  "message": "Relatório não encontrado para o patrocinador e período informados."
}
```

## Versionamento

O campo `version` deve começar em `v1`.

Mudanças que removem ou renomeiam campos devem gerar uma nova versão do contrato.
