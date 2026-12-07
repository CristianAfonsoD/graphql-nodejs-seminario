# Relato de implementação — versão integrada para revisão final

## Problema e objetivo

Disponibilizar dados de projetos e tarefas por meio de uma API GraphQL em Node.js, permitindo ao cliente selecionar os campos da resposta e consultar dados relacionados. A entrega usa Express, GraphQL Yoga, Prisma ORM e PostgreSQL.

## Etapa 1 — Base inicial

- Projeto ES Modules com Node.js e Express.
- GraphQL Yoga integrado ao endpoint `/graphql`.
- Schema inicial com `Query.status`, `Query.projetoExemplo`, `Projeto` e `Tarefa`.
- Rota `/health` para diagnóstico.
- Testes automatizados com `node:test`.

## Etapa 2 — Banco de dados (Integrante 4)

- Banco escolhido: PostgreSQL.
- ORM: Prisma ORM 7.10.1, com driver adapter `@prisma/adapter-pg`.
- Modelos: `Projeto` e `Tarefa`, com relacionamento 1:N.
- Migration versionada em `prisma/migrations/20261207175810_init_projetos_tarefas/`.
- Seed versionada em `prisma/seed.js`, com verificação de projetos existentes antes de criar dados.
- Camada de dados: `src/data/repositorio-prisma.js`, que implementa os seis métodos do contrato documentado em `docs/CONTRATO_CAMADA_DE_DADOS.md`.
- Configuração do Prisma 7 em `prisma.config.ts`; a URL do banco não é armazenada no schema nem versionada.

## Etapa 3 — Resolvers e mutations (Integrante 5)

- Queries: `status`, `projetoExemplo`, `projetos` e `projeto(id)`.
- Mutations: `criarTarefa(projetoId, titulo)` e `alterarStatusTarefa(id, concluida)`.
- Regras: título aparado com `trim`, obrigatório e limitado a 120 caracteres; validação de projeto/tarefa antes das operações.
- Códigos de erro: `TITULO_INVALIDO`, `PROJETO_NAO_ENCONTRADO` e `TAREFA_NAO_ENCONTRADA`.
- Os resolvers recebem uma camada de repositório e não acessam o Prisma diretamente.
- O servidor usa Prisma quando `GRAPHQL_REPOSITORY=prisma`; sem essa variável, o schema usa o repositório em memória para desenvolvimento/testes isolados.

## Etapa 4 — Testes e resultados

- Testes existentes preservados: testes básicos do schema, operações GraphQL e integração HTTP.
- Foram acrescentados testes unitários do repositório Prisma com cliente falso, sem gravar no banco de desenvolvimento/produção.
- O PR do Integrante 3 registrava 16 testes aprovados na versão anterior, que ainda usava memória. Os testes do código integrado desta versão precisam ser executados novamente depois de `npm install`/`npm ci`; não se deve reutilizar o resultado antigo como evidência da versão Prisma.
- Comandos previstos: `npm install` (primeira atualização do lockfile), `npm ci`, `npm test`, `npm run db:generate`, `npm run db:migrate` e `npm run db:seed`.
- A validação final de banco deve comprovar criação, alteração e consulta depois de reiniciar a aplicação.

## Etapa 5 — Deploy e conclusão (Integrante 6)

- Plataforma: Render.
- Serviço: `graphql-nodejs-seminario-api`.
- URL pública: https://graphql-nodejs-seminario-api.onrender.com
- Endpoints: `/health` e `/graphql`.
- Configuração versionada em `render.yaml`, com build que instala dependências, gera Prisma Client, aplica migrations e roda seed.
- PostgreSQL de demonstração criado no Render em 07/12/2026, região Virginia, plano Free.
- `DATABASE_URL` precisa ser copiada da Internal Database URL e cadastrada no Environment do serviço; ela não deve ser inserida no Git.
- O serviço existente acompanhava `main` e estava ativo antes da integração do Prisma. O deploy com persistência somente estará concluído depois que as alterações forem integradas à branch monitorada, a variável `DATABASE_URL` for configurada e a sequência de verificações públicas for executada.

## Limitações conhecidas

- O PostgreSQL Free do Render expira em 30 dias (data informada: 06/01/2027), limita armazenamento a 1 GB e não fornece backups. É um ambiente temporário para demonstração acadêmica.
- Prisma ORM 7 estável não declara suporte oficial ao Node.js 26; a configuração usa Node 22.23.5 como versão de referência e testa também Node 24.23.0.
- A validação pública de persistência após reinicialização ainda depende da implantação da versão integrada no serviço Render.

> Atualize este relato com os resultados e horários reais depois de realizar os testes finais no Render. Não marque deploy com persistência como concluído antes de observar a mesma tarefa após uma reinicialização.
