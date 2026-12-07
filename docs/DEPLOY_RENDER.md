# Deploy no Render — API GraphQL

## Serviço web

- Nome: `graphql-nodejs-seminario-api`
- URL: https://graphql-nodejs-seminario-api.onrender.com
- Health check: https://graphql-nodejs-seminario-api.onrender.com/health
- GraphQL/GraphiQL: https://graphql-nodejs-seminario-api.onrender.com/graphql
- Painel: https://dashboard.render.com/web/srv-dcbejvuk1f9s73c5i8b0
- Região: Virginia
- Branch monitorada: `main`
- Build: `npm ci && npm run db:generate && npm run db:migrate && npm run db:seed`
- Start: `npm start`

O serviço já existia no Render e estava publicado a partir do commit `77bbc4c43d65a2ecffb993ee41f486a3a2fee799`, antes da integração de Prisma. Ele só utilizará PostgreSQL depois que as alterações deste pacote forem integradas à branch configurada no serviço.

## PostgreSQL de demonstração

Foi criado no workspace Render um PostgreSQL 18 chamado `graphql-nodejs-seminario-db`.

- Plano: Free
- Região: Virginia
- Banco: `graphql_nodejs_seminario_db`
- Painel: https://dashboard.render.com/d/dpg-dcbg6el9fdbs73e8riq0-a
- Expiração informada pelo Render: **06/01/2027**

**Limitação importante:** o PostgreSQL Free do Render expira após 30 dias, tem limite de 1 GB e não oferece backups. Ele atende à demonstração e à validação acadêmica de curto prazo, mas não deve ser tratado como banco permanente ou produção. Faça exportação antes da data de expiração ou migre para um plano/fornecedor permanente.

## Variáveis no serviço

Configure na página **Environment** do serviço, sem colocar valores secretos no Git:

| Nome | Valor |
|---|---|
| `NODE_ENV` | `production` |
| `GRAPHQL_REPOSITORY` | `prisma` |
| `DATABASE_URL` | Connection string interna do PostgreSQL criado no Render |

Para obter `DATABASE_URL`, abra o painel do banco e copie a **Internal Database URL**. Cole o valor diretamente no campo de variável `DATABASE_URL` do serviço. Não envie essa URL no chat, README, issue ou repositório.

Depois de configurar a variável e integrar as alterações na branch `main`, o Render executará build, geração do Prisma Client, migrations e seed. O seed evita criar novamente os dois projetos se eles já existirem.

## Verificações depois do deploy

1. Abra `/health` e confirme `{"status":"ok", ...}`.
2. Abra `/graphql` e execute a query `projetos` descrita em `EXEMPLOS_DEMONSTRACAO.md`.
3. Crie uma tarefa com a mutation `criarTarefa`.
4. Consulte o projeto novamente e confirme a tarefa.
5. Reinicie ou faça novo deploy e repita a consulta para comprovar persistência.

O campo Health Check Path já está especificado como `/health` em `render.yaml`. Como o serviço existente foi criado diretamente, confira no painel do Render se essa configuração foi aplicada ao serviço; o YAML não altera o serviço até ser sincronizado/aplicado.

## Segurança

- Não versionar `.env` ou `DATABASE_URL`.
- Usar `DATABASE_URL` como variável de ambiente no Render.
- Não usar a URL externa do banco quando a aplicação está no mesmo workspace/região; prefira a URL interna.
- Nunca usar o banco do Render como destino de testes destrutivos.
