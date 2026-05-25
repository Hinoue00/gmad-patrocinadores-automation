# Padrão de Provas

Este documento define como uma prova deve ser nomeada, armazenada, normalizada e validada.

## O Que É Uma Prova

Uma prova é qualquer evidência verificável de que um patrocinador foi citado, exibido, usado ou entregue em algum canal da GMAD.

Exemplos:

- artigo publicado no Portal Tudo Para Móveis;
- post ou story no Instagram;
- arte ou peça criada no Canva;
- tarefa ou entrega registrada no ClickUp;
- print, HTML, PDF ou arquivo salvo no Drive.

## Canais

Canais padronizados:

```txt
portal_blog
instagram
canva
clickup
drive_manual
other
```

## Tipos de Prova

Tipos padronizados:

```txt
article
post
story
design
task
file
screenshot
report
other
```

## Nome de Arquivo

Padrão recomendado:

```txt
AAAA-MM-DD_slug-patrocinador_canal_tipo_slug-conteudo.ext
```

Exemplo:

```txt
2026-02-15_duratex_portal-blog_article_colecao-recanto-duratex.html
```

Regras:

- usar datas no formato `AAAA-MM-DD`;
- usar `slug` em minúsculas;
- evitar espaços, acentos e caracteres especiais no nome do arquivo;
- manter o patrocinador no nome mesmo quando a pasta já for do patrocinador;
- preservar extensão original quando possível.

## Organização no Drive

Pasta recomendada para provas validadas:

```txt
02 - Provas Organizadas/{Patrocinador}/{Canal}/{Ano}/{MM - mes}
```

Exemplo:

```txt
02 - Provas Organizadas/Duratex/Portal Blog/2026/02 - fevereiro
```

## Campos Obrigatórios

Toda prova normalizada deve conter:

- `id_proof`;
- `sponsor_slug`;
- `sponsor_name`;
- `channel`;
- `proof_type`;
- `title`;
- `publication_date`;
- `collected_at`;
- `period`;
- `source`;
- `drive`;
- `validation`;
- `content`.

O schema formal está em `schemas/proof.schema.json`.

## Status de Validação

Status permitidos:

```txt
raw
normalized
validated
duplicate
rejected
```

Uso recomendado:

- `raw`: prova capturada, ainda sem normalização.
- `normalized`: campos padronizados, mas ainda sem validação final.
- `validated`: prova aceita para relatório.
- `duplicate`: prova repetida, vinculada a uma prova principal.
- `rejected`: prova descartada por erro, baixa confiança ou conteúdo inválido.

## Deduplicação

Uma prova deve ser marcada como duplicada quando houver:

- mesmo patrocinador;
- mesmo canal;
- mesma URL original ou mesmo arquivo;
- mesma data de publicação;
- mesmo título ou título altamente semelhante.

Quando for duplicada:

- `validation.status` deve ser `duplicate`;
- `validation.duplicate_of` deve apontar para o `id_proof` principal;
- a duplicata não deve contar como entrega validada no relatório.

## Provas de Canais Ainda Sem Automação

Instagram, Canva e ClickUp entram inicialmente como stubs.

Isso significa:

- o schema já aceita esses canais;
- o relatório final já prevê status por canal;
- as provas podem ser inseridas manualmente ou mockadas;
- a automação real será criada em fases futuras.

## Exemplo

Veja `examples/prova-exemplo.json` para uma prova mockada da Duratex.
