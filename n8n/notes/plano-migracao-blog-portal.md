# Plano de Migracao - Blog/Portal para Lovable

Este plano transforma o ciclo atual de Blog/Portal em uma base confiavel para o relatorio visual no Lovable.

## Fluxo Alvo

```txt
Portal Tudo Para Moveis V2
  -> cria prova HTML no Drive
  -> registra entrega em Entregas API
  -> registra log em Logs API
  -> endpoint Lovable le a API nova
  -> Lovable exibe comprovados e Em haver
```

O loop de pendencias continua:

```txt
Status Mensal Blog
  -> identifica meses/fornecedores faltantes
  -> cria tarefa no ClickUp
  -> Gestor de Blogs novo cria/formata rascunho
  -> publicacao entra no Portal
  -> Portal V2 encontra e registra a prova
```

## Ordem Segura de Implementacao

1. Exportar ou salvar backup dos workflows atuais no n8n.
2. Rodar o `Buscar Entregas V2` manualmente com limite pequeno de migracao.
3. Conferir se os arquivos HTML foram criados no Drive correto do fornecedor.
4. Conferir se `Entregas API` recebeu apenas linhas do fornecedor/periodo esperado.
5. Ajustar o endpoint Lovable para ler `Fornecedores API` + `Entregas API`.
6. Testar endpoint com Duratex 2026 T1.
7. Testar o novo gestor de blogs manualmente com uma tarefa controlada.
8. Ativar o novo gestor somente depois de confirmar os status processaveis.
9. Desativar o gestor antigo depois que o novo estiver aprovado.
10. Promover o Portal V2 como fluxo oficial e desativar agenda do V1 para evitar duplicidade.

## Regras Para Nao Duplicar Provas

- Nao deixar V1 e V2 gravando a mesma entrega em producao sem chave de deduplicacao.
- Usar `id_entrega` e `id_prova` como chaves de append/update.
- Considerar duplicada a combinacao de fornecedor + canal + URL/prova + data.
- Registrar em log quando uma prova for ignorada por duplicidade.

## Ajuste do Status Mensal

O workflow de tarefas faltantes deve ser dirigido por trimestre:

```txt
ano = 2026
trimestre = 1
meses_alvo = Jan, Fev, Mar
```

Para T2:

```txt
meses_alvo = Abr, Mai, Jun
```

Isso evita misturar meses fora do periodo do relatorio.

## Status Processaveis no Novo Gestor

Antes de ativar recorrencia, confirmar que o novo gestor processa somente:

- `PRONTO PARA PROCESSAR`
- `CRIAR POST A PARTIR DE PDF`
- `FORMATAR POST PRONTO`

Tarefas em `BACKLOG`, `EM HAVER`, `PENDENTE` ou equivalentes nao devem ser processadas pelo gestor.

## Criterios de Aceite

- Duratex 2026 T1 aparece no endpoint com provas do Portal.
- Meses sem prova aparecem como `Em haver`.
- Instagram, Canva e ClickUp aparecem como canais futuros, tambem `Em haver`.
- O endpoint nao le o Drive inteiro a cada acesso.
- Nenhuma credencial fica hardcoded no workflow ou no repositorio.
