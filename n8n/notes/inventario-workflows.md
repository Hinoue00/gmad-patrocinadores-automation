# Inventario n8n - Blog, Portal e Lovable

Data da leitura: 2026-05-22.

Este inventario registra o estado observado via MCP do n8n. Ele nao contem tokens, credenciais ou valores sensiveis.

## Workflows Relevantes

| Workflow | ID | Ativo | Papel atual | Recomendacao |
| --- | --- | --- | --- | --- |
| GMAD - 01 - Portal Tudo Para Moveis \| Buscar Entregas | `JeUVNieIhGy41iVh` | Sim | Busca publicacoes no Portal, valida mencoes e grava na base antiga. | Manter como referencia operacional ate o V2 ser validado. |
| GMAD - 01 - Portal Tudo Para Moveis \| Buscar Entregas V2 | `ozhzNRX9JvTFrZZ6` | Nao | Gera prova HTML no Drive e alimenta `Entregas API`. | Virar o fluxo oficial do Portal depois de teste manual controlado. |
| GMAD - 02 - Status Mensal Blog \| Criar Tarefas Faltantes | `LIcXSU07N7V9APU7` | Sim | Le status mensal e cria tarefas faltantes no ClickUp. | Ajustar configuracao para trimestre antes de escalar. |
| GMAD - 03 - API Relatorio Fornecedor \| Lovable | `iP5JQ3kj8FTp000a` | Nao | Endpoint atual para relatorio, ainda baseado na base antiga. | Refatorar para ler `Fornecedores API` e `Entregas API`. |
| GMAD - 04 - Sincronizar Base API Lovable | `VfixLpzP7QyOqiwS` | Nao | Placeholder sem logica implementada. | Implementar ou remover da arquitetura se o endpoint ler direto do cache API. |
| Gestor de Blogs - Tudo para Moveis | `QenLlRx3E9D11w1h` | Sim | Processa tarefas ClickUp e cria rascunhos WordPress. | Substituir pelo novo gestor apos teste manual. |
| Gestor de Blogs - Tudo para Moveis \| Criar, PDF e Formatar | `UosofFknrsyJBYFq` | Nao | Versao mais completa, com filtro de status processaveis. | Validar manualmente e entao promover para oficial. |

## Logica Atual Confirmada

O ciclo operacional existe:

1. Portal encontra publicacoes que citam fornecedores.
2. O workflow registra entrega/prova na planilha.
3. O status mensal identifica fornecedores/meses faltantes.
4. O ClickUp recebe tarefas para o gestor de blogs.
5. O gestor cria rascunhos de novos posts.
6. Depois de publicado, o Portal encontra a nova publicacao em uma proxima rodada.

## Principais Gaps

- A producao ativa ainda esta mais conectada a base antiga do que a API nova.
- O V2 do Portal, que e melhor para o Lovable, ainda esta inativo.
- O endpoint Lovable atual nao deve ser considerado fonte final, pois precisa ler a API nova.
- O workflow de sincronizacao Lovable esta vazio.
- Foram identificadas credenciais hardcoded em workflows; elas devem ser removidas, migradas para credenciais nativas/variaveis seguras e rotacionadas.

## Decisao de Arquitetura

A API nova deve ser a fonte de verdade para o Lovable:

- `Fornecedores API`: dados do patrocinador.
- `Entregas API`: provas e entregas consolidadas.
- `Status Mensal API` ou `Status Mensal Blog`: meses comprovados e pendentes.
- `Relatorios API`: cache final quando o relatorio for pre-gerado.
