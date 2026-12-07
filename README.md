# Gerenciador de Projetos e Tarefas — GraphQL com Node.js

Miniprojeto acadêmico da disciplina **WEB II**, desenvolvido para demonstrar o uso de **GraphQL no ecossistema Node.js**.

> **Estado atual:** a base inicial (Integrante 1) foi ampliada com as **queries, mutations, validações e resolvers** (Integrante 5), que funcionam com um **repositório em memória**. **O banco de dados persistente (Prisma/PostgreSQL) e o deploy público ainda não foram integrados.** A equipe deve atualizar este README à medida que as etapas forem concluídas.

## 1. Tema e problema

Um gerenciador de projetos precisa consultar projetos e suas tarefas relacionadas. Em uma API GraphQL, o cliente pode escolher quais campos deseja receber e consultar estruturas relacionadas em uma mesma operação.

**Objetivo:** desenvolver uma API GraphQL em Node.js que permita consultar projetos e tarefas, adicionar tarefas e atualizar seu estado.

## 2. Requisitos da apresentação

- **Entrega:** 07/12/2026 — repositório GitHub público, README com relato de implementação e link do deploy.
- **Apresentação:** 08/12/2026 — máximo de 15 minutos para a equipe.
- Exibir definição, relevância, comparação com REST, aplicações de mercado, problema, métodos, resultados e conclusão.

## 3. Tecnologias e métodos

| Tecnologia           | Uso atual ou planejado                            |
| -------------------- | ------------------------------------------------- |
| Node.js              | Execução do servidor — **presente**               |
| Express              | Aplicação HTTP — **presente**                     |
| GraphQL Yoga         | Servidor GraphQL e GraphiQL — **presente**        |
| GraphQL              | Schema tipado, queries e mutations — **presente** |
| Prisma               | Persistência via ORM — **planejado**              |
| PostgreSQL           | Banco de dados — **planejado**                    |
| Plataforma de deploy | Publicação pública — **a definir**                |

As dependências utilizadas estão declaradas em `package.json`.

## 4. Estrutura dos arquivos

```text
.
├── src/
│   ├── app.js                    # Express e GraphQL Yoga
│   ├── server.js                 # Inicialização do servidor
│   ├── graphql/
│   │   └── schema.js             # Tipos, queries, mutations e resolvers
│   └── data/
│       └── repositorio-memoria.js  # Camada de dados provisória (em memória)
├── tests/
│   ├── schema.test.js            # Testes das consultas iniciais
│   └── operacoes-graphql.test.js # Testes de queries e mutations
├── docs/
│   ├── ROTEIRO_INTEGRANTE_1.md
│   ├── DIVISAO_EQUIPE.md
│   ├── RELATO_IMPLEMENTACAO.md
│   ├── CONTRATO_CAMADA_DE_DADOS.md
│   └── PARTE_INTEGRANTE_5.md
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 5. Como executar localmente

Pré-requisito: **Node.js 22 ou superior** e npm.

```bash
npm install
npm run dev
```

Endereços locais:

- GraphQL / GraphiQL: `http://localhost:4000/graphql`
- Diagnóstico: `http://localhost:4000/health`

Execute os testes com:

```bash
npm test
```

## 6. Operações disponíveis

### Consultas da base inicial

```graphql
query {
  status
}
```

```graphql
query {
  projetoExemplo {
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

`projetoExemplo` usa dados fixos no código, apenas para demonstração.

### Listar projetos com tarefas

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

### Buscar um projeto (retorna `null` se não existir)

```graphql
query {
  projeto(id: "1") {
    nome
    tarefas {
      titulo
      concluida
    }
  }
}
```

### Criar tarefa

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

### Concluir ou reabrir tarefa

```graphql
mutation {
  alterarStatusTarefa(id: "1", concluida: true) {
    id
    titulo
    concluida
  }
}
```

### Erros tratados

Os erros retornam mensagem legível e um código em `extensions.code`:

| Código                   | Quando ocorre                                |
| ------------------------ | -------------------------------------------- |
| `TITULO_INVALIDO`        | título vazio ou com mais de 120 caracteres   |
| `PROJETO_NAO_ENCONTRADO` | `criarTarefa` com projeto inexistente        |
| `TAREFA_NAO_ENCONTRADA`  | `alterarStatusTarefa` com tarefa inexistente |

**Importante:** enquanto o repositório em memória estiver em uso, os dados **não persistem** ao reiniciar a aplicação.

## 7. Funcionalidades planejadas pela equipe

- [x] Estrutura básica Node.js + Express + GraphQL Yoga.
- [x] Schema inicial e consulta de demonstração.
- [x] Testes iniciais do schema.
- [ ] Modelo de dados persistente: Projetos e Tarefas.
- [ ] Consultar lista real de projetos e tarefas (query `projetos` implementada com dados em memória; falta integrar ao banco).
- [x] Mutation para criar tarefas (com dados em memória).
- [x] Mutation para alterar o estado de uma tarefa (com dados em memória).
- [x] Validação e tratamento de erros nas mutations.
- [ ] Testes de integração com persistência.
- [ ] Deploy público e verificação do endpoint publicado.
- [ ] Evidências da apresentação e testes finais.

## 8. Relato de implementação

O trabalho foi iniciado com a estrutura de um projeto Node.js em módulos ES. O Express recebe as requisições HTTP, e o GraphQL Yoga disponibiliza o endpoint `/graphql` e o ambiente interativo GraphiQL. O endpoint `/health` permite verificar o servidor sem utilizar GraphQL.

Na etapa de resolvers e mutations, o schema foi ampliado: os tipos `Projeto` e `Tarefa` ganharam relação nos dois sentidos, e foram adicionadas as queries `projetos` e `projeto(id)` e as mutations `criarTarefa` e `alterarStatusTarefa`, com validação do título e de existência de projeto e tarefa. Os resolvers não acessam o banco diretamente: recebem um repositório (`criarSchema(repositorio)`) que segue o contrato descrito em [`docs/CONTRATO_CAMADA_DE_DADOS.md`](docs/CONTRATO_CAMADA_DE_DADOS.md). Por enquanto é usado um repositório em memória; quando a camada Prisma estiver pronta, basta trocá-lo no final de `src/graphql/schema.js`.

O histórico detalhado e os resultados estão em [`docs/RELATO_IMPLEMENTACAO.md`](docs/RELATO_IMPLEMENTACAO.md).

## 9. Resultados alcançados

- Endpoints `/graphql` e `/health` funcionando localmente.
- Queries e mutations implementadas e cobertas por 6 testes automatizados em `tests/operacoes-graphql.test.js`, que passaram na execução local.
- **Pendente:** integração com banco de dados, demonstração com persistência e endereço público.

## 10. Deploy

**URL pública:** pendente de publicação pela equipe.

Quando a publicação for concluída, substituir esta observação pela URL real e testar as operações de consulta e escrita no ambiente publicado.

## 11. Integrantes e responsabilidades

A divisão proposta está em [`docs/DIVISAO_EQUIPE.md`](docs/DIVISAO_EQUIPE.md). Confirmar nomes e atividades antes da entrega.

## 12. Referências técnicas

- [GraphQL — documentação oficial](https://graphql.org/learn/)
- [GraphQL Yoga — documentação](https://the-guild.dev/graphql/yoga-server/docs)
- [GraphQL Yoga com Express](https://the-guild.dev/graphql/yoga-server/docs/integrations/integration-with-express)
- [Node.js — documentação](https://nodejs.org/docs/latest/api/)

## 13. Observação sobre credenciais

Nunca incluir senhas, tokens, banco de dados ou credenciais de administrador no repositório público. Se a atividade exigir uma conta de teste com permissão total, fornecer os dados pelo canal indicado pelo professor e usar somente credenciais criadas para a demonstração.

---

## Configuração do Banco de Dados (PostgreSQL + Prisma)

### 1. Variáveis de ambiente
Crie um arquivo `.env` na raiz do projeto baseado no `.env.example` e informe a `DATABASE_URL` do PostgreSQL de desenvolvimento:

```env
PORT=4000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/graphql_seminario?schema=public"
```

### 2. Migrações e dados iniciais (Seed)
Com o PostgreSQL em execução, aplique as migrações e popule o banco com os dados iniciais:

```bash
npx prisma migrate dev
npx prisma db seed
```

### 3. Camada de acesso a dados (`src/data/repositorio-prisma.js`)
Exporta `repositorioPrisma` seguindo o contrato em `docs/CONTRATO_CAMADA_DE_DADOS.md`:
- `listarProjetos()` — retorna todos os projetos com suas tarefas relacionadas.
- `buscarProjetoPorId(id)` — retorna um projeto específico pelo ID ou `null`.
- `listarTarefasDoProjeto(projetoId)` — retorna as tarefas de um projeto.
- `buscarTarefaPorId(id)` — retorna uma tarefa pelo ID ou `null`.
- `criarTarefa({ projetoId, titulo })` — cria uma tarefa com `concluida: false`.
- `atualizarConcluidaTarefa(id, concluida)` — atualiza o status de uma tarefa ou retorna `null`.
