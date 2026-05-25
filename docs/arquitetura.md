# Arquitetura

Este projeto documenta e apoia a arquitetura de automação da GMAD para comprovação de patrocinadores.

## Objetivo

Criar um fluxo confiável para provar que os nomes e marcas dos patrocinadores estão sendo utilizados nos canais combinados, com organização por patrocinador e por trimestre.

## Componentes

### Google Drive

O Drive é a central de armazenamento.

Estrutura recomendada:

```txt
00 - Base Central
01 - Entrada de Provas
02 - Provas Organizadas
03 - Relatórios Trimestrais
04 - Arquivos Antigos
05 - Base Patrocinadores
```

Uso esperado:

- `01 - Entrada de Provas`: arquivos brutos recebidos de cada automação.
- `02 - Provas Organizadas`: provas normalizadas por patrocinador, canal, ano e mês.
- `03 - Relatórios Trimestrais`: relatórios finais ou arquivos de apoio por período.
- `00 - Base Central`: planilhas mestras e camada de API/cache.

### Google Sheets

As planilhas funcionam como base mestre e cache operacional.

Planilha principal de API/cache:

```txt
GMAD - API Relatórios Patrocinadores
```

Abas importantes:

- `Fornecedores API`: dados públicos e privados de cada patrocinador.
- `Entregas API`: entregas/provas já consolidadas.
- `Relatorios API`: JSON final gerado por período.
- `Config API`: valores padrão como ano, período, trimestre e privacidade.
- `Logs API`: histórico de execuções e erros.

### n8n

O n8n deve ser organizado como um orquestrador central com módulos por canal.

Arquitetura alvo:

```txt
Workflow Orquestrador
  -> Módulo Portal/Blog
  -> Módulo Instagram
  -> Módulo Canva
  -> Módulo ClickUp
  -> Normalizador de provas
  -> Consolidador por patrocinador/trimestre
  -> Endpoint Lovable
  -> Logs
```

O orquestrador deve controlar:

- patrocinador alvo;
- ano;
- trimestre;
- canais habilitados;
- status de cada módulo;
- gravação de logs;
- geração do JSON final.

### Lovable

O Lovable terá um template visual fixo para relatório de patrocinador.

O front-end não deve montar a regra de negócio. Ele deve consumir um JSON pronto, validado e padronizado.

Endpoint alvo:

```txt
GET /webhook/gmad/patrocinadores/relatorio?slug=duratex&ano=2026&trimestre=1
```

Resposta esperada:

- patrocinador;
- período;
- resumo executivo;
- KPIs;
- status por canal;
- provas;
- status mensal;
- legenda de status, incluindo `Em haver`;
- metadados de geração.

## Fluxo de Dados

1. Cada módulo de canal coleta ou recebe provas.
2. A prova bruta é salva no Drive.
3. O normalizador transforma a prova no padrão `proof.schema.json`.
4. A prova normalizada é registrada no cache/planilha.
5. O consolidador agrupa as provas por patrocinador e trimestre.
6. O gerador cria um JSON compatível com `lovable-report.schema.json`.
7. O endpoint n8n entrega o JSON para o Lovable.

## Regras de Arquitetura

- O Drive é a fonte de arquivos.
- A planilha API/cache é a fonte de leitura rápida para o endpoint.
- O Lovable não deve depender de leitura direta no Drive.
- Credenciais nunca entram no repositório.
- Cada canal deve gerar provas no mesmo schema.
- O relatório final deve ser reproduzível: mesmo patrocinador + mesmo trimestre deve gerar o mesmo conjunto de dados, salvo novas provas validadas.

## Estado Atual

O MCP do n8n já permite leitura dos workflows relevantes.

Estado observado em 2026-05-22:

- ativo: `GMAD - 01 - Portal Tudo Para Móveis | Buscar Entregas`;
- ativo: `GMAD - 02 - Status Mensal Blog | Criar Tarefas Faltantes`;
- ativo: `Gestor de Blogs – Tudo para Moveis`;
- inativo: `GMAD - 01 - Portal Tudo Para Móveis | Buscar Entregas V2`;
- inativo: `GMAD - 03 - API Relatorio Fornecedor | Lovable`;
- inativo: `GMAD - 04 - Sincronizar Base API Lovable`;
- inativo: `Gestor de Blogs – Tudo para Móveis | Criar, PDF e Formatar`.

Decisão atual:

- usar a API nova como fonte do Lovable;
- promover o Portal V2 depois de teste manual;
- migrar para o novo gestor de blogs depois de validar os status processáveis;
- manter Instagram, Canva e ClickUp como canais previstos com legenda `Em haver` até suas automações existirem.
