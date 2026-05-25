# Roadmap

Este roadmap organiza a evolução do projeto em fases práticas.

## Fase 1 - Base do Projeto

Status: implementada.

Entregas:

- estrutura de pastas;
- documentação inicial;
- schemas JSON;
- exemplos mockados da Duratex;
- scripts locais sem dependências externas.

Critério de aceite:

- exemplos JSON válidos;
- scripts executam com Node puro;
- contrato Lovable documentado.

## Fase 2 - MCP n8n e Mapeamento

Objetivo: verificar os workflows existentes e mapear o que deve ser mantido, combinado ou refeito.

Status: mapeamento inicial concluído em 2026-05-22.

Entregas:

- configurar MCP oficial do n8n com token temporário;
- listar workflows;
- identificar workflow por canal;
- mapear entradas, saídas, credenciais e dependências;
- definir o orquestrador central.

Critério de aceite:

- inventário dos workflows atuais;
- decisão clara sobre o que vira módulo;
- nenhuma credencial salva no repositório.

## Fase 3 - Portal/Blog

Objetivo: consolidar o primeiro canal automatizado de ponta a ponta.

Status: em andamento.

Entregas:

- coleta de provas do Portal Tudo Para Móveis;
- normalização para `proof.schema.json`;
- gravação no Drive;
- registro em planilha/cache;
- geração de relatório Duratex por trimestre.

Critério de aceite:

- relatório Duratex 2026 T1 gerado por endpoint mockado ou real;
- provas do Portal exibidas no JSON Lovable.

Próxima decisão operacional:

- validar manualmente `Buscar Entregas V2`;
- promover o V2 como fonte da API nova;
- evitar V1 e V2 gravando as mesmas provas ao mesmo tempo.

## Fase 4 - Instagram

Objetivo: criar o módulo de provas de Instagram.

Entregas:

- definir fonte oficial de dados;
- capturar posts, stories ou prints;
- padronizar métricas disponíveis;
- validar prova por patrocinador.

Critério de aceite:

- provas Instagram entram no mesmo schema;
- canal aparece no relatório com status correto.

## Fase 5 - Canva

Objetivo: comprovar peças criadas ou publicadas com patrocinadores.

Entregas:

- definir quais designs contam como prova;
- registrar link, export, preview ou print;
- associar design ao patrocinador e período.

Critério de aceite:

- provas Canva entram no mesmo schema;
- relatório mostra peças com status e link.

## Fase 6 - ClickUp

Objetivo: conectar tarefas e entregas operacionais às provas do relatório.

Entregas:

- mapear listas, tarefas e campos customizados;
- vincular tarefas a patrocinador, canal e período;
- registrar status de entrega.

Critério de aceite:

- entregas ClickUp aparecem como apoio operacional;
- tarefas concluídas podem compor o relatório.

## Fase 7 - Endpoint Lovable

Objetivo: entregar o JSON final em produção.

Status: contrato local implementado com exemplo Duratex T1.

Entregas:

- endpoint n8n com parâmetros `slug`, `ano` e `trimestre`;
- leitura de dados consolidados/cacheados;
- validação do payload final;
- logs de geração.

Critério de aceite:

- Lovable consome endpoint sem precisar conhecer Drive ou Sheets;
- resposta compatível com `lovable-report.schema.json`.

## Fase 8 - Operação e Qualidade

Objetivo: manter confiabilidade e rastreabilidade.

Entregas:

- logs padronizados;
- monitoramento de falhas;
- validação de duplicadas;
- documentação de manutenção;
- rotina de revisão trimestral.

Critério de aceite:

- cada relatório tem origem rastreável;
- falhas de canal não derrubam o relatório inteiro;
- responsáveis conseguem auditar provas rapidamente.
