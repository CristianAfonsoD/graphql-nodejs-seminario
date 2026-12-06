# Requisitos, Contrato GraphQL e Comparação REST x GraphQL

**Responsável:** Integrante 2 — Requisitos, modelo e comparação REST x GraphQL  
**Projeto:** Seminário GraphQL no Node.js (Express + GraphQL Yoga + PostgreSQL/Prisma)

---

## 1. Definição do Problema

O objetivo da API é permitir o gerenciamento simples de **projetos** e suas **tarefas** associadas, demonstrando na prática como o GraphQL resolve consultas relacionais e mutações tipadas por meio de um único endpoint (`/graphql`).

O escopo funcional cobre quatro necessidades principais:
1. Consultar todos os projetos cadastrados junto com suas respectivas tarefas (ou buscar um projeto específico por ID).
2. Cadastrar uma nova tarefa vinculada a um projeto existente.
3. Alterar o status de conclusão de uma tarefa (concluir ou reabrir).
4. Garantir validações de entrada e mensagens de erro claras para o cliente (como título inválido, projeto inexistente ou tarefa inexistente).

---

## 2. Casos de Uso e Regras de Negócio

| Código | Caso de Uso | Operação GraphQL | Regras e Validações |
| :--- | :--- | :--- | :--- |
| **UC01** | Listar projetos e tarefas | `Query.projetos` | Retorna todos os projetos cadastrados. Cada projeto expõe sua lista de tarefas (pode ser vazia `[]`, nunca `null`). |
| **UC02** | Consultar um projeto específico | `Query.projeto(id)` | Busca o projeto pelo `id`. Retorna o objeto `Projeto` ou `null` caso não exista. |
| **UC03** | Criar tarefa em um projeto | `Mutation.criarTarefa` | Remove espaços das pontas (`trim`). O título não pode ser vazio e deve ter no máximo **120 caracteres** (`TITULO_INVALIDO`). O `projetoId` deve existir (`PROJETO_NAO_ENCONTRADO`). Toda tarefa nasce com `concluida: false`. |
| **UC04** | Alterar status da tarefa | `Mutation.alterarStatusTarefa` | Verifica se o `id` da tarefa existe (`TAREFA_NAO_ENCONTRADA`). Atualiza o campo `concluida` para `true` (concluída) ou `false` (reaberta). |
| **UC05** | Verificação de saúde / base | `Query.status` e `Query.projetoExemplo` | Mantidas da base inicial para compatibilidade com os testes automatizados iniciais e verificação rápida da API. |

---

## 3. Modelo de Dados e Contrato GraphQL

O relacionamento entre entidades é **1:N** (um `Projeto` possui zero ou muitas `Tarefa`s; cada `Tarefa` pertence obrigatoriamente a um `Projeto`).

### 3.1 Tipos de Entidades

#### `Projeto`
| Campo | Tipo | Obrigatório | Descrição |
| :--- | :--- | :--- | :--- |
| `id` | `ID!` | Sim | Identificador único do projeto. |
| `nome` | `String!` | Sim | Nome do projeto. |
| `tarefas` | `[Tarefa!]!` | Sim | Lista de tarefas pertencentes ao projeto (nunca `null` e sem itens `null`). |

#### `Tarefa`
| Campo | Tipo | Obrigatório | Descrição |
| :--- | :--- | :--- | :--- |
| `id` | `ID!` | Sim | Identificador único da tarefa. |
| `titulo` | `String!` | Sim | Descrição curta da tarefa (1 a 120 caracteres). |
| `concluida` | `Boolean!` | Sim | Indica se a tarefa está concluída (`true`) ou pendente (`false`). |
| `projeto` | `Projeto!` | Sim | Referência ao projeto dono da tarefa. |

### 3.2 Operações (Queries e Mutations)

#### Queries (Leitura)
| Operação | Argumentos | Retorno | Descrição |
| :--- | :--- | :--- | :--- |
| `status` | — | `String!` | Confirma que a API GraphQL está ativa. |
| `projetoExemplo` | — | `Projeto!` | Retorna um projeto fixo em memória (compatibilidade com a base inicial). |
| `projetos` | — | `[Projeto!]!` | Lista todos os projetos e permite consultar suas tarefas na mesma requisição. |
| `projeto` | `id: ID!` | `Projeto` | Busca um projeto específico por ID; retorna `null` se não encontrado. |

#### Mutations (Escrita)
| Operação | Argumentos | Retorno | Descrição |
| :--- | :--- | :--- | :--- |
| `criarTarefa` | `projetoId: ID!`, `titulo: String!` | `Tarefa!` | Cria uma nova tarefa pendente (`concluida: false`) no projeto informado. |
| `alterarStatusTarefa` | `id: ID!`, `concluida: Boolean!` | `Tarefa!` | Atualiza o status da tarefa para concluída (`true`) ou aberta (`false`). |

### 3.3 Códigos de Erro Padronizados (`extensions.code`)

| Código | Operação | Quando ocorre |
| :--- | :--- | :--- |
| `TITULO_INVALIDO` | `criarTarefa` | Título vazio/somente espaços ou acima de 120 caracteres. |
| `PROJETO_NAO_ENCONTRADO` | `criarTarefa` | `projetoId` informado não corresponde a nenhum projeto cadastrado. |
| `TAREFA_NAO_ENCONTRADA` | `alterarStatusTarefa` | `id` informado não corresponde a nenhuma tarefa cadastrada. |

---

## 4. Exemplos de Requisições e Respostas

### 4.1 Query — Listar projetos com suas tarefas (`projetos`)

**Requisição:**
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

**Resposta esperada:**
```json
{
  "data": {
    "projetos": [
      {
        "id": "1",
        "nome": "Seminário GraphQL",
        "tarefas": [
          {
            "id": "1",
            "titulo": "Definir contrato da API",
            "concluida": true
          },
          {
            "id": "2",
            "titulo": "Configurar banco PostgreSQL",
            "concluida": false
          }
        ]
      }
    ]
  }
}
```

### 4.2 Mutation — Criar tarefa (`criarTarefa`)

**Requisição:**
```graphql
mutation {
  criarTarefa(projetoId: "1", titulo: "Escrever testes automatizados") {
    id
    titulo
    concluida
    projeto {
      id
      nome
    }
  }
}
```

**Resposta esperada (sucesso):**
```json
{
  "data": {
    "criarTarefa": {
      "id": "3",
      "titulo": "Escrever testes automatizados",
      "concluida": false,
      "projeto": {
        "id": "1",
        "nome": "Seminário GraphQL"
      }
    }
  }
}
```

**Resposta esperada (erro — projeto inexistente):**
```json
{
  "errors": [
    {
      "message": "Projeto com id \"999\" não encontrado.",
      "path": ["criarTarefa"],
      "extensions": {
        "code": "PROJETO_NAO_ENCONTRADO"
      }
    }
  ],
  "data": null
}
```

### 4.3 Mutation — Alterar status da tarefa (`alterarStatusTarefa`)

**Requisição:**
```graphql
mutation {
  alterarStatusTarefa(id: "3", concluida: true) {
    id
    titulo
    concluida
  }
}
```

**Resposta esperada:**
```json
{
  "data": {
    "alterarStatusTarefa": {
      "id": "3",
      "titulo": "Escrever testes automatizados",
      "concluida": true
    }
  }
}
```

---

## 5. Comparação: REST x GraphQL

REST e GraphQL são abordagens diferentes para projetar APIs — nenhuma substitui universalmente a outra. É importante destacar que **REST não é incapaz** de filtrar campos ou retornar dados relacionados; a diferença está em como cada modelo padroniza e entrega esses recursos.

| Critério | REST | GraphQL |
| :--- | :--- | :--- |
| **Estrutura de endpoints** | Múltiplos endpoints orientados a recursos (ex.: `GET /projetos`, `POST /projetos/:id/tarefas`, `PATCH /tarefas/:id`). | Endpoint único (ex.: `POST /graphql`), onde o corpo da requisição define a operação (`query` ou `mutation`). |
| **Seleção de campos (evitar over-fetching)** | Possível via convenções implementadas pela equipe (como query params `?fields=id,nome` ou especificações como JSON:API/OData), mas não faz parte de um padrão único obrigatório. Sem isso, o servidor tende a retornar o objeto completo. | Nativa na linguagem de consulta: o cliente sempre declara exatamente quais campos deseja receber, e o servidor devolve apenas esses dados. |
| **Consulta de dados relacionados (evitar under-fetching)** | Pode exigir múltiplas chamadas (ex.: `GET /projetos` e depois `GET /projetos/:id/tarefas`) **ou** a criação de endpoints agregadores / parâmetros de expansão (ex.: `?include=tarefas`), definidos caso a caso no backend. | Nativa por meio do grafo de tipos: basta aninhar `tarefas { id titulo }` dentro da query `projetos` para obter dados relacionados em uma única requisição. |
| **Contrato e tipagem** | O contrato geralmente é documentado à parte (ex.: OpenAPI/Swagger), podendo ficar defasado se não for gerado automaticamente pelo código. | O schema tipado (`typeDefs`) é parte executável da própria API, oferecendo validação automática e introspecção (GraphiQL). |
| **Cache HTTP e simplicidade** | Aproveita nativamente o cache HTTP por URL e códigos de status (`200`, `201`, `404`), sendo excelente para APIs simples ou CRUDs diretos. | Usa majoritariamente `POST` com status `200` (mesmo em erros de negócio), exigindo estratégias específicas de cache (ex.: cache normalizado no cliente) e cuidados contra consultas muito profundas (como o problema N+1). |
| **Quando escolher** | APIs com recursos bem definidos, forte dependência de cache HTTP, uploads de arquivos ou integrações simples. | Aplicações com múltiplos clientes (web, mobile) que precisam de combinações flexíveis de dados relacionados sem multiplicar endpoints. |

---

## 6. Validação do Schema Implementado

Conferência realizada sobre `src/graphql/schema.js`:

- [x] Entidades `Projeto` e `Tarefa` correspondem exatamente aos campos e obrigatoriedades definidos no contrato.
- [x] Query `projetos` e query auxiliar `projeto(id)` implementadas e alinhadas ao modelo relacional.
- [x] Mutations `criarTarefa` e `alterarStatusTarefa` implementadas com validação de título (vazio e limite de 120 caracteres) e verificação de existência de projeto/tarefa.
- [x] Queries legadas (`status` e `projetoExemplo`) preservadas para compatibilidade com os testes iniciais.
- [x] Resolvers desacoplados via camada de repositório, prontos para receber a implementação com Prisma/PostgreSQL do Integrante 4.