# Parte do Integrante 5 — GraphQL: queries, mutations e resolvers

## 1. O que foi implementado

| Arquivo | Função |
|---|---|
| `src/graphql/schema.js` | Tipos, queries, mutations, resolvers e validações |
| `src/graphql/activeSchema.js` | Seleção da camada de dados por configuração de ambiente |
| `src/data/repositorio-memoria.js` | Repositório em memória para desenvolvimento e testes isolados |
| `src/data/repositorio-prisma.js` | Implementação do contrato com Prisma/PostgreSQL |
| `docs/CONTRATO_CAMADA_DE_DADOS.md` | Métodos compartilhados entre resolvers e camada de dados |
| `tests/operacoes-graphql.test.js` | Testes das queries e mutations |

## 2. Operações

- `Query.projetos` — lista projetos com tarefas.
- `Query.projeto(id)` — busca um projeto (`null` se não existir).
- `Mutation.criarTarefa(projetoId, titulo)` — cria tarefa.
- `Mutation.alterarStatusTarefa(id, concluida)` — conclui ou reabre.
- Queries `status` e `projetoExemplo` mantidas para compatibilidade com a base inicial.

## 3. Validações e erros

| Código | Quando |
|---|---|
| `TITULO_INVALIDO` | Título vazio ou com mais de 120 caracteres |
| `PROJETO_NAO_ENCONTRADO` | `criarTarefa` recebe projeto inexistente |
| `TAREFA_NAO_ENCONTRADA` | `alterarStatusTarefa` recebe ID inexistente |

## 4. Como a API seleciona os dados

Os resolvers recebem um repositório por injeção. No desenvolvimento/teste, a seleção padrão é memória. Para usar o banco, configure no `.env`:

```env
GRAPHQL_REPOSITORY=prisma
DATABASE_URL="postgresql://usuario:senha@localhost:5432/graphql_seminario?schema=public"
```

Gere o cliente e aplique a migration/seed:

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

O `activeSchema.js` importa o repositório Prisma somente quando `GRAPHQL_REPOSITORY=prisma`; assim, os testes com memória não precisam abrir conexão com o banco.

## 5. Explicação técnica

1. **Schema como contrato:** `Projeto` e `Tarefa` têm relação nos dois sentidos; `!` marca campos obrigatórios.
2. **Query:** o cliente escolhe os campos e obtém projeto + tarefas em uma única requisição GraphQL.
3. **Mutation:** `criarTarefa` e `alterarStatusTarefa` alteram dados e devolvem o objeto atualizado.
4. **Resolvers:** função por campo; `Projeto.tarefas` e `Tarefa.projeto` resolvem as relações.
5. **Camada de dados injetada:** resolvers não conhecem o banco, só o contrato do repositório.
6. **Erros:** `GraphQLError` com `extensions.code` e mensagens em português.
7. **Demonstração:** listar projeto, criar tarefa, consultar novamente, alterar status e mostrar erro tratado.

Pontos a estudar para perguntas: problema N+1 e `include` do Prisma; por que GraphQL usa um único endpoint; diferença entre `Query` e `Mutation`.
