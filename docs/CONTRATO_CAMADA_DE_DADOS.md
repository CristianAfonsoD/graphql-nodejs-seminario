# Contrato da camada de dados (Integrante 5 → Integrante 4)

Os resolvers GraphQL chamam apenas os métodos abaixo. Todas as funções são assíncronas. Existem duas implementações com o mesmo contrato:

- `src/data/repositorio-memoria.js` — isolamento e testes sem PostgreSQL.
- `src/data/repositorio-prisma.js` — implementação com Prisma ORM/PostgreSQL.

| Função | Retorno |
|---|---|
| `listarProjetos()` | `[{ id, nome, tarefas: [...] }]` |
| `buscarProjetoPorId(id)` | `{ id, nome, tarefas }` ou `null` se não existir |
| `listarTarefasDoProjeto(projetoId)` | `[{ id, projetoId, titulo, concluida }]` |
| `buscarTarefaPorId(id)` | `{ id, projetoId, titulo, concluida }` ou `null` |
| `criarTarefa({ projetoId, titulo })` | tarefa criada, com `concluida: false` |
| `atualizarConcluidaTarefa(id, concluida)` | tarefa atualizada ou `null` se não existir |

## Regras

1. Retornar `null` quando não encontrar projeto/tarefa; o resolver transforma a ausência em erro GraphQL legível.
2. IDs chegam como string (tipo GraphQL `ID`). O repositório Prisma converte para `Int` e volta a expor os IDs como string.
3. Cada tarefa expõe `projetoId`. `listarProjetos` e `buscarProjetoPorId` carregam tarefas relacionadas para evitar consultas extras.
4. Validação do título (vazio e máximo de 120 caracteres) e existência do projeto ficam no resolver. O repositório executa a persistência.
5. Campos públicos devem manter os nomes `id`, `nome`, `titulo`, `concluida` e `projetoId`, mesmo que o modelo do banco use nomes mapeados.

## Seleção da implementação

`src/graphql/activeSchema.js` usa o repositório em memória por padrão. Para usar PostgreSQL, configure `GRAPHQL_REPOSITORY=prisma` e `DATABASE_URL`; o módulo carrega `src/data/repositorio-prisma-runtime.js`, que cria o cliente e injeta-o em `criarRepositorioPrisma()`.

Os testes de operações criam explicitamente um repositório em memória. Os testes unitários do repositório Prisma utilizam um cliente falso, sem executar comandos de escrita em um banco real.
