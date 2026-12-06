# Parte do Integrante 5 — GraphQL: queries, mutations e resolvers

## 1. O que foi implementado

| Arquivo                            | Função                                                             |
| ---------------------------------- | ------------------------------------------------------------------ |
| `src/graphql/schema.js`            | Types, queries, mutations, resolvers e validações                  |
| `src/data/repositorio-memoria.js`  | Repositório provisório em memória (referência para o Integrante 4) |
| `docs/CONTRATO_CAMADA_DE_DADOS.md` | Funções que o Integrante 4 deve fornecer                           |
| `tests/operacoes-graphql.test.js`  | 6 testes das operações                                             |

**Operações**

- `Query.projetos` — lista projetos com tarefas
- `Query.projeto(id)` — busca um projeto (`null` se não existir)
- `Mutation.criarTarefa(projetoId, titulo)` — cria tarefa
- `Mutation.alterarStatusTarefa(id, concluida)` — conclui ou reabre
- Mantidas as queries originais `status` e `projetoExemplo`

**Validações e erros** (campo `extensions.code`):

| Código                   | Quando                                     |
| ------------------------ | ------------------------------------------ |
| `TITULO_INVALIDO`        | título vazio ou com mais de 120 caracteres |
| `PROJETO_NAO_ENCONTRADO` | `criarTarefa` com projeto inexistente      |
| `TAREFA_NAO_ENCONTRADA`  | `alterarStatusTarefa` com id inexistente   |

> **Estado real:** o código foi escrito, mas **não foi executado** (sem acesso a `npm install` aqui). Rode `npm test` e registre o resultado real em `docs/RELATO_IMPLEMENTACAO.md`. Com o repositório em memória os dados **não persistem**; a persistência depende do Integrante 4.

## 2. Como instalar na base do grupo

1. Copie `src/graphql/schema.js` e `src/data/repositorio-memoria.js` para o repositório. **Antes de sobrescrever `schema.js`**, compare com o original: mantenha os valores reais de `status` e `projetoExemplo` e o nome do que ele exporta, para `app.js` e `tests/schema.test.js` continuarem funcionando.
2. Instale as dependências, se faltarem: `npm install graphql graphql-yoga`.
3. O código usa **ESM** (`import`/`export`). Se o `package.json` não tiver `"type": "module"`, converta para `require`/`module.exports`.
4. Se o `app.js` importava o schema de outra forma, ajuste para `import { schema } from './graphql/schema.js'`.
5. Branch e PR: `git checkout -b feature/graphql-operacoes`, commit `feat: queries e mutations de projetos e tarefas`, PR para `main`. Evite mexer no `schema.js` ao mesmo tempo que outra pessoa.
6. Rode `npm test` e `npm run dev`.

## 3. Operações para testar no GraphiQL (`http://localhost:4000/graphql`)

Listar projetos:

```graphql
query {
  projetos {
    id
    nome
    tarefas {
      id
      titulo
      concluida
    }
  }
}
```

Criar tarefa:

```graphql
mutation {
  criarTarefa(projetoId: "1", titulo: "Gravar demonstração") {
    id
    titulo
    concluida
    projeto {
      nome
    }
  }
}
```

Concluir tarefa (use um id retornado acima):

```graphql
mutation {
  alterarStatusTarefa(id: "1", concluida: true) {
    id
    titulo
    concluida
  }
}
```

Casos de erro:

```graphql
mutation {
  criarTarefa(projetoId: "999", titulo: "X") {
    id
  }
}
mutation {
  criarTarefa(projetoId: "1", titulo: "   ") {
    id
  }
}
mutation {
  alterarStatusTarefa(id: "999", concluida: true) {
    id
  }
}
```

Envie estas operações ao Integrante 3 (testes) e ao 6 (demonstração).

## 4. Integração com o Integrante 4

Peça a ele um `repositorioPrisma` no formato de `CONTRATO_CAMADA_DE_DADOS.md`. Depois troque as duas últimas linhas do `schema.js` (há um comentário "TROCAR AQUI"). Ao integrar, **os mesmos testes devem passar** com o Prisma.

## 5. Explicação técnica (base para os 3min30s)

1. **Schema como contrato**: `Projeto` e `Tarefa` com relação nos dois sentidos; `!` marca campos obrigatórios.
2. **Query**: o cliente escolhe os campos e traz projeto + tarefas em uma única requisição.
3. **Mutation**: `criarTarefa` e `alterarStatusTarefa` alteram dados e já devolvem o objeto atualizado.
4. **Resolvers**: função por campo; `Projeto.tarefas` e `Tarefa.projeto` resolvem as relações.
5. **Camada de dados injetada**: os resolvers não conhecem o banco, só o repositório; isso permitiu desenvolver antes do Prisma e testar sem banco.
6. **Erros**: `GraphQLError` com `extensions.code`, mensagens legíveis.
7. **Demonstração**: criar tarefa no GraphiQL, listar de novo, concluir, mostrar um erro.

Pontos a estudar para perguntas: problema N+1 e `include` do Prisma (ou DataLoader); por que GraphQL usa um único endpoint; diferença entre `Query` e `Mutation`.
