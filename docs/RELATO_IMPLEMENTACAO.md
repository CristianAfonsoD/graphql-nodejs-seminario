# Relato de implementação — atualização obrigatória antes da entrega

## Problema e objetivo

Disponibilizar dados de projetos e tarefas por meio de uma API GraphQL em Node.js, permitindo ao cliente selecionar os campos da resposta e consultar dados relacionados.

## Etapa 1 — Base inicial (preparada para o grupo)

- Projeto ES Modules com Node.js e Express.
- GraphQL Yoga integrado ao endpoint `/graphql`.
- Schema inicial com `Query.status`, `Query.projetoExemplo`, `Projeto` e `Tarefa`.
- Dados estáticos de demonstração; nenhuma gravação persistente nesta fase.
- Rota `/health` para diagnóstico.
- Testes automatizados de consulta com `node:test` e `graphql`.
- README e divisão do grupo preparados.

## Etapa 2 — Banco de dados (a preencher pelos responsáveis)

- Ferramentas escolhidas:
- Entidades e relacionamentos implementados:
- Migrações realizadas:
- Comprovante/testes:

## Etapa 3 — Resolvers e mutations

- Queries implementadas:
  - `projetos`: lista todos os projetos, cada um com suas tarefas.
  - `projeto(id: ID!)`: busca um projeto pelo id e retorna `null` se não existir.
  - `status` e `projetoExemplo`: mantidas da base inicial.
  - Resolvers de relação: `Projeto.tarefas` e `Tarefa.projeto`, que usam o dado já carregado quando existe ou consultam a camada de dados.
- Mutations implementadas:
  - `criarTarefa(projetoId: ID!, titulo: String!)`: cria uma tarefa não concluída em um projeto existente e retorna a tarefa criada.
  - `alterarStatusTarefa(id: ID!, concluida: Boolean!)`: conclui (`true`) ou reabre (`false`) uma tarefa e retorna a tarefa atualizada.
- Validações:
  - O título da tarefa é limpo com `trim` e não pode ser vazio nem ter mais de 120 caracteres.
  - Em `criarTarefa`, o projeto precisa existir.
  - Em `alterarStatusTarefa`, a tarefa precisa existir.
- Tratamento de erros:
  - Os erros usam `GraphQLError` com mensagem legível em português e um código em `extensions.code`: `TITULO_INVALIDO`, `PROJETO_NAO_ENCONTRADO` e `TAREFA_NAO_ENCONTRADA`.
  - A camada de dados retorna `null` quando não encontra um registro, e o resolver converte isso em erro GraphQL.
- Arquitetura: os resolvers não acessam o banco diretamente. Eles recebem um repositório (`criarSchema(repositorio)`) que segue o contrato de `docs/CONTRATO_CAMADA_DE_DADOS.md`. Por enquanto é usado o repositório em memória (`src/data/repositorio-memoria.js`); a troca pelo repositório Prisma do Integrante 4 é feita em duas linhas no final do `schema.js`.
- Testes: `tests/operacoes-graphql.test.js` tem 6 testes (query relacional, criar tarefa e consultar depois, concluir e reabrir, e os 3 casos de erro). Resultado real: os 6 passaram. Os 2 testes iniciais de `tests/schema.test.js` falharam após a alteração do `schema.js` (status: \_\_ — corrigido / em correção; atualizar).
- Limitações: com o repositório em memória os dados não persistem ao reiniciar. A persistência depende da integração com o Prisma/PostgreSQL. Integração com o banco: pendente (atualizar quando concluída).

## Etapa 4 — Testes e resultados (a preencher)

- Comandos executados (07/12/2026, Node.js 22): `npm ci` e `npm test`.
- Testes aprovados: 16 de 16, sem falhas (2 iniciais, 6 das operações e 8 de integração HTTP em `tests/integracao-http.test.js`).
- Evidências de funcionamento: `/health` responde 200; a query relacional retorna projetos com tarefas; uma tarefa criada e concluída aparece assim na consulta seguinte; projeto inexistente gera `PROJETO_NAO_ENCONTRADO` sem criar tarefa; o título aceita 120 caracteres e rejeita 121.
- Limitações conhecidas: os dados ficam em memória e se perdem ao reiniciar o servidor (verificado). Não há banco integrado nesta versão, e os testes não cobrem Prisma/PostgreSQL nem o deploy.
- Exemplos para a demonstração: `docs/EXEMPLOS_DEMONSTRACAO.md`.

## Etapa 5 — Deploy e conclusão (a preencher)

- Plataforma utilizada:
- URL pública real:
- Variáveis de ambiente configuradas (somente NOMES, nunca valores secretos):
- Testes no ambiente público:
- Resultado geral e melhorias futuras:

> Atualizar essas seções com fatos verificáveis. Não marcar funcionalidades como prontas sem implementação e teste.
