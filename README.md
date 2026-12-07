# Gerenciador de Projetos e Tarefas — GraphQL com Node.js

Miniprojeto acadêmico da disciplina **WEB II**, desenvolvido para demonstrar GraphQL no ecossistema Node.js, com Express, GraphQL Yoga, Prisma ORM e PostgreSQL.

## Estado da implementação

A API disponibiliza consultas de projetos e tarefas, criação de tarefas e alteração do status de conclusão. Os resolvers usam uma camada de repositório; o aplicativo pode usar o repositório em memória para testes ou Prisma/PostgreSQL para persistência real.

- **API pública:** https://graphql-nodejs-seminario-api.onrender.com
- **Health check:** https://graphql-nodejs-seminario-api.onrender.com/health
- **GraphQL/GraphiQL:** https://graphql-nodejs-seminario-api.onrender.com/graphql
- **Painel Render:** https://dashboard.render.com/web/srv-dcbejvuk1f9s73c5i8b0

O serviço Render já existia antes da integração de Prisma. Para considerar o deploy com persistência concluído, integre este código à branch `main`, configure `DATABASE_URL` no serviço e valide a persistência após reiniciar a aplicação. O banco gratuito de demonstração expira em 06/01/2027; veja `docs/DEPLOY_RENDER.md`.

## 1. Requisitos

- Node.js **22.23.5** (versão fixada em `.node-version`) ou Node.js **24.0.0 ou superior na linha 24.x**.
- npm.
- PostgreSQL para executar com persistência Prisma.

> Prisma ORM 7 estável documenta suporte às linhas 20, 22 e 24, mas ainda não lista Node 26 como versão oficialmente suportada. Por isso, o projeto fixa Node 22.23.5 e executa CI nas versões 22.23.5 e 24.23.0.

## 2. Instalação local

Clone o repositório, entre na pasta e instale as dependências:

```bash
git clone https://github.com/CristianAfonsoD/graphql-nodejs-seminario.git
cd graphql-nodejs-seminario
npm install
```

> Na primeira instalação após alterar `package.json`, use `npm install` para gerar/atualizar `package-lock.json`. Depois que o arquivo estiver versionado, `npm ci` reproduz a instalação.

Gere o Prisma Client:

```bash
npm run db:generate
```

## 3. Executar sem banco (modo memória)

Sem um `.env` configurado, o schema usa o repositório em memória. Para forçar esse modo, defina `GRAPHQL_REPOSITORY=memory`.

```bash
npm run dev
```

Endereços locais:

- GraphQL/GraphiQL: `http://localhost:4000/graphql`
- Diagnóstico: `http://localhost:4000/health`

Os dados em memória são temporários e reiniciam com o processo.

## 4. Executar com PostgreSQL e Prisma

1. Copie `.env.example` para `.env`.
2. Ajuste `DATABASE_URL` com a URL do seu PostgreSQL local.
3. Confirme `GRAPHQL_REPOSITORY=prisma`.
4. Gere o cliente, aplique migrations e rode o seed:

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

5. Inicie a API:

```bash
npm start
```

Com `GRAPHQL_REPOSITORY=prisma`, as queries e mutations utilizam o PostgreSQL. O seed cadastra os projetos `Seminário WEB II - GraphQL` e `Sistema Vitrine Acadêmica`, com tarefas iniciais. O seed verifica a existência dos projetos antes de inseri-los novamente.

**Nunca** coloque `.env`, senhas ou a connection string real no Git. O `.gitignore` já exclui `.env`; somente `.env.example` deve ser versionado.

## 5. Testes automatizados

```bash
npm test
```

Os testes de schema, operações GraphQL, integração HTTP e contrato do repositório Prisma são isolados do banco real. Assim, `npm test` não cria nem altera dados em um banco de desenvolvimento ou produção.

Para verificar a persistência real, use um PostgreSQL de teste separado, rode migrations/seed e faça uma validação manual: crie uma tarefa, reinicie a API e consulte o projeto novamente. Não execute testes destrutivos no banco do Render usado pela demonstração.

## 6. Operações GraphQL

### Listar projetos e tarefas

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

### Buscar um projeto

```graphql
query {
  projeto(id: "1") {
    id
    nome
    tarefas { id titulo concluida }
  }
}
```

### Criar uma tarefa

```graphql
mutation {
  criarTarefa(projetoId: "1", titulo: "Gravar demonstração") {
    id
    titulo
    concluida
    projeto { id nome }
  }
}
```

### Concluir ou reabrir uma tarefa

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

| Código | Quando ocorre |
|---|---|
| `TITULO_INVALIDO` | Título vazio ou com mais de 120 caracteres |
| `PROJETO_NAO_ENCONTRADO` | `criarTarefa` recebe projeto inexistente |
| `TAREFA_NAO_ENCONTRADA` | `alterarStatusTarefa` recebe tarefa inexistente |

As queries `status` e `projetoExemplo` foram mantidas para compatibilidade com a base inicial.

## 7. Arquitetura

```text
src/
├── app.js
├── server.js
├── graphql/
│   ├── schema.js
│   └── activeSchema.js
├── database/
│   └── prismaClient.js
└── data/
    ├── repositorio-memoria.js
    ├── repositorio-prisma.js
    └── repositorio-prisma-runtime.js

prisma/
├── schema.prisma
├── seed.js
└── migrations/
```

O contrato de dados está em `docs/CONTRATO_CAMADA_DE_DADOS.md`. Os resolvers não acessam o banco diretamente; o `activeSchema.js` seleciona Prisma quando `GRAPHQL_REPOSITORY=prisma` e memória caso contrário.

## 8. Deploy no Render

A configuração versionada está em `render.yaml`:

- `npm ci` instala as dependências;
- `npm run db:generate` gera Prisma Client;
- `npm run db:migrate` aplica as migrations;
- `npm run db:seed` insere os dados iniciais;
- `npm start` inicia o servidor;
- `/health` é o endpoint de health check.

No painel do serviço, configure `NODE_ENV=production`, `GRAPHQL_REPOSITORY=prisma` e `DATABASE_URL` com a **Internal Database URL** do PostgreSQL do Render. Não registre o valor no repositório.

Veja o passo a passo e as limitações do plano gratuito em `docs/DEPLOY_RENDER.md`.

## 9. Demonstração

O roteiro de consulta, criação, alteração de status e verificação de persistência está em `docs/EXEMPLOS_DEMONSTRACAO.md`. Para comprovar persistência, crie uma tarefa, reinicie o serviço e consulte a mesma tarefa novamente.

## 10. Documentação da equipe

- `docs/REQUISITOS_E_CONTRATO.md` — problema, casos de uso, contrato e comparação REST x GraphQL.
- `docs/CONTRATO_CAMADA_DE_DADOS.md` — métodos esperados pelos resolvers.
- `docs/RELATO_IMPLEMENTACAO.md` — histórico, testes, deploy e limitações.
- `docs/EXEMPLOS_DEMONSTRACAO.md` — roteiro para GraphiQL.

## 11. Segurança e limitações

- Não versionar secrets, tokens ou `.env`.
- Não apontar testes automatizados para o banco público.
- O PostgreSQL Free do Render é temporário: expira após 30 dias, tem limite de 1 GB e não oferece backups. Não é adequado para dados permanentes.
- O Node 26 não é usado pelo pipeline de produção enquanto a aplicação estiver na linha estável do Prisma ORM 7.

## 12. Referências técnicas

- [GraphQL — documentação oficial](https://graphql.org/learn/)
- [GraphQL Yoga — documentação](https://the-guild.dev/graphql/yoga-server/docs)
- [Node.js — documentação](https://nodejs.org/docs/latest/api/)
- [Prisma ORM 7 — documentação](https://www.prisma.io/docs/orm/v7)
- [Render — documentação](https://render.com/docs)
