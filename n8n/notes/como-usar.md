# Como Usar com n8n

Este guia descreve como usar este projeto como apoio para organizar os workflows n8n da GMAD.

## Princípios

- Não salvar credenciais no repositório.
- Não expor tokens em prints, commits ou documentos.
- Começar com leitura e planejamento antes de editar workflows.
- Manter um orquestrador central e módulos menores por canal.
- Registrar logs de execução para auditoria.

## MCP Oficial do n8n

O endpoint MCP planejado é:

```txt
https://jasoninoue.app.n8n.cloud/mcp-server/http
```

Configuração planejada para Codex, sem salvar token neste repositório:

```toml
[mcp_servers.n8n_mcp]
url = "https://jasoninoue.app.n8n.cloud/mcp-server/http"
http_headers = { "authorization" = "Bearer <TOKEN_TEMPORARIO>" }
```

Passos:

1. No n8n, acessar `Settings > Instance-level MCP`.
2. Confirmar que MCP está habilitado.
3. Gerar token temporário.
4. Configurar o token localmente no cliente MCP.
5. Usar primeiro apenas para listar e inspecionar workflows.
6. Revogar ou rotacionar o token depois do uso.

## Mapeamento dos Workflows Existentes

Para cada workflow atual, registrar:

- nome;
- ID;
- objetivo;
- canal;
- gatilho;
- credenciais usadas;
- entradas;
- saídas;
- pasta Drive usada;
- planilha/aba usada;
- status atual;
- observações.

Tabela sugerida:

```txt
Nome | Canal | Entrada | Saída | Mantém? | Vira módulo? | Observações
```

Inventário inicial já criado:

```txt
n8n/notes/inventario-workflows.md
```

## Arquitetura Recomendada

```txt
GMAD - Orquestrador Patrocinadores
  -> GMAD - Módulo Portal Blog
  -> GMAD - Módulo Instagram
  -> GMAD - Módulo Canva
  -> GMAD - Módulo ClickUp
  -> GMAD - Normalizar Provas
  -> GMAD - Gerar JSON Lovable
  -> GMAD - Logs
```

## Endpoint Lovable

Endpoint planejado:

```txt
GET /webhook/gmad/patrocinadores/relatorio?slug=duratex&ano=2026&trimestre=1
```

Responsabilidades:

- validar parâmetros;
- localizar patrocinador;
- carregar dados consolidados/cacheados da API nova;
- gerar JSON compatível com `schemas/lovable-report.schema.json`;
- retornar `status_label` e `status_legend` para o Lovable exibir `Em haver`;
- registrar log;
- retornar erro amigável quando não houver relatório.

Fonte recomendada:

- `Fornecedores API`;
- `Entregas API`;
- `Status Mensal API` ou `Status Mensal Blog`;
- `Relatorios API`, se o JSON final for cacheado.

## Cuidados com Credenciais

Nunca versionar:

- token MCP;
- API key do n8n;
- OAuth client secret;
- tokens Google;
- tokens Instagram;
- tokens Canva;
- tokens ClickUp.

Usar variáveis de ambiente ou credenciais internas do n8n.

## Uso Durante a Reestruturação

Ordem recomendada:

1. Listar workflows atuais via MCP ou export JSON.
2. Agrupar workflows por canal.
3. Identificar duplicações.
4. Definir módulos oficiais.
5. Criar orquestrador.
6. Testar com dados mockados.
7. Ativar um canal por vez.
8. Conectar endpoint Lovable.

Para o canal Blog/Portal, seguir:

```txt
n8n/notes/plano-migracao-blog-portal.md
```
