# gmad-patrocinadores-automation

Projeto de documentação, padronização e apoio às automações n8n da GMAD para comprovação de patrocinadores.

O objetivo é organizar provas de uso de nomes/marcas de patrocinadores em canais como Blog/Portal Tudo Para Móveis, Instagram, Canva e ClickUp, consolidar essas evidências no Google Drive e entregar um JSON padronizado para um front-end feito no Lovable.

## Visão Geral

- Google Drive é a central de arquivos, provas, prints, HTMLs e planilhas.
- n8n será o orquestrador das automações.
- Cada canal terá um módulo próprio de coleta e normalização.
- Uma automação final consolida as provas por patrocinador e período.
- Lovable consome um endpoint n8n com JSON compatível com `schemas/lovable-report.schema.json`.
- Nesta versão inicial não há conexão com APIs reais, tokens ou credenciais.

## Estrutura

```txt
docs/
  arquitetura.md
  lovable-design.md
  padrao-provas.md
  json-lovable.md
  roadmap.md
schemas/
  proof.schema.json
  sponsor.schema.json
  lovable-report.schema.json
examples/
  duratex-api-cache.json
  prova-exemplo.json
  duratex-output-lovable.json
n8n/
  notes/
    como-usar.md
    inventario-workflows.md
    plano-migracao-blog-portal.md
scripts/
  normalizeProofs.js
  generateLovableJson.js
  validateReport.js
```

## Fluxo Alvo

1. Automações por canal coletam provas.
2. Provas brutas entram no Drive em `01 - Entrada de Provas`.
3. O n8n normaliza cada prova no padrão `proof.schema.json`.
4. As provas organizadas ficam em `02 - Provas Organizadas/{Patrocinador}/{Canal}/{Ano}/{MM - mes}`.
5. O orquestrador consolida por patrocinador e trimestre.
6. O endpoint n8n retorna o JSON final para o Lovable.

Endpoint alvo:

```txt
GET /webhook/gmad/patrocinadores/relatorio?slug=duratex&ano=2026&trimestre=1
```

## Scripts Locais

Os scripts usam apenas Node.js nativo.

Normalizar uma prova mockada:

```bash
node scripts/normalizeProofs.js examples/prova-exemplo.json
```

Gerar JSON Lovable mockado:

```bash
node scripts/generateLovableJson.js examples/duratex-api-cache.json --slug=duratex --ano=2026 --trimestre=1
```

Validar o exemplo final:

```bash
node scripts/validateReport.js examples/duratex-output-lovable.json
```

## Convenções Importantes

- Nunca salvar tokens, chaves de API ou credenciais no repositório.
- Os exemplos usam Duratex com dados mockados.
- O exemplo principal agora simula a API nova em `examples/duratex-api-cache.json`.
- Instagram, Canva e ClickUp já existem como canais no modelo, mas começam como stubs.
- A unidade oficial do relatório é patrocinador + trimestre.
- O endpoint do Lovable deve ler dados consolidados/cacheados, não varrer o Drive inteiro a cada abertura.
- A legenda visual `Em haver` vem do JSON, pelos campos `status_label` e `status_legend`.

## Estado n8n Mapeado

O ciclo Blog/Portal já existe:

1. Portal busca publicações e registra entregas/provas.
2. Status Mensal identifica faltantes.
3. ClickUp recebe tarefas para criação de conteúdo.
4. Gestor de Blogs cria/formata rascunhos.
5. Depois de publicado, o Portal encontra a prova na próxima rodada.

Decisão atual:

- usar `Buscar Entregas V2` como base futura, pois cria prova HTML no Drive e alimenta `Entregas API`;
- refatorar o endpoint Lovable para ler a API nova;
- migrar para `Gestor de Blogs | Criar, PDF e Formatar` depois de teste manual;
- manter V1 e V2 sem gravação concorrente em produção.

## Próximo Passo

Usar `n8n/notes/plano-migracao-blog-portal.md` como checklist para validar manualmente o Portal V2, ajustar o endpoint Lovable e promover o novo gestor de blogs com segurança.
