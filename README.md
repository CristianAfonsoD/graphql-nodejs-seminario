# Gerenciador de Projetos e Tarefas — GraphQL com Node.js

Miniprojeto acadêmico da disciplina **WEB II**, desenvolvido para demonstrar o uso de **GraphQL no ecossistema Node.js**.

> **Estado da entrega inicial (Integrante 1):** repositório organizado, API de exemplo com consultas de leitura, rota de saúde, documentação inicial e testes de schema. **O CRUD, o banco de dados persistente e o deploy público ainda não foram implementados nesta base.** A equipe deverá atualizar este README à medida que as etapas forem concluídas.

## 1. Tema e problema

Um gerenciador de projetos precisa consultar projetos e suas tarefas relacionadas. Em uma API GraphQL, o cliente pode escolher quais campos deseja receber e consultar estruturas relacionadas em uma mesma operação.

**Objetivo:** desenvolver uma API GraphQL em Node.js que permita consultar projetos e tarefas, adicionar tarefas e atualizar seu estado. A versão inicial já demonstra consultas tipadas e relacionadas, com **dados fixos apenas para demonstração**.

## 2. Requisitos da apresentação

- **Entrega:** 07/12/2026 — repositório GitHub público, README com relato de implementação e link do deploy.
- **Apresentação:** 08/12/2026 — máximo de 15 minutos para a equipe.
- Exibir definição, relevância, comparação com REST, aplicações de mercado, problema, métodos, resultados e conclusão.

## 3. Tecnologias e métodos

| Tecnologia | Uso atual ou planejado |
| --- | --- |
| Node.js | Execução do servidor — **presente** |
| Express | Aplicação HTTP — **presente** |
| GraphQL Yoga | Servidor GraphQL e GraphiQL — **presente** |
| GraphQL | Schema tipado e consultas — **presente** |
| Prisma | Persistência via ORM — **planejado** |
| PostgreSQL | Banco de dados — **planejado** |
| Plataforma de deploy | Publicação pública — **a definir** |

As dependências utilizadas na base estão declaradas em `package.json`.

## 4. Estrutura dos arquivos

```text
.
├── src/
│   ├── app.js                # Express e GraphQL Yoga
│   ├── server.js             # Inicialização do servidor
│   └── graphql/
│       └── schema.js         # Tipos e resolvers de demonstração
├── tests/
│   └── schema.test.js        # Testes das consultas iniciais
├── docs/
│   ├── ROTEIRO_INTEGRANTE_1.md
│   ├── DIVISAO_EQUIPE.md
│   └── RELATO_IMPLEMENTACAO.md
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

## 6. Consultas já disponíveis na base

### Verificar o servidor GraphQL

```graphql
query {
  status
}
```

### Consultar um projeto de demonstração com tarefas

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

**Importante:** `projetoExemplo` utiliza dados fixos no código. Ainda não representa dados persistidos ou a implementação final da equipe.

## 7. Funcionalidades planejadas pela equipe

- [x] Estrutura básica Node.js + Express + GraphQL Yoga.
- [x] Schema inicial e consulta de demonstração.
- [x] Testes iniciais do schema.
- [ ] Modelo de dados persistente: Projetos e Tarefas.
- [ ] Consultar lista real de projetos e tarefas relacionadas.
- [ ] Mutation para criar tarefas.
- [ ] Mutation para alterar o estado de uma tarefa.
- [ ] Validação e tratamento de erros.
- [ ] Testes de integração com persistência.
- [ ] Deploy público e verificação do endpoint publicado.
- [ ] Evidências da apresentação e testes finais.

## 8. Relato de implementação

O trabalho foi iniciado com a estrutura de um projeto Node.js em módulos ES. O Express recebe as requisições HTTP, e o GraphQL Yoga disponibiliza o endpoint `/graphql` e o ambiente interativo GraphiQL. O schema inicial define os tipos `Projeto` e `Tarefa` e expõe as consultas `status` e `projetoExemplo`, resolvidas em memória. O endpoint `/health` permite verificar o servidor sem utilizar GraphQL.

Essa etapa fornece uma base para que os demais integrantes implementem persistência, operações de escrita, testes mais completos e deploy. O histórico detalhado e os resultados devem ser atualizados em [`docs/RELATO_IMPLEMENTACAO.md`](docs/RELATO_IMPLEMENTACAO.md).

## 9. Resultados alcançados

**Na base inicial:** projeto configurado com endpoints `/graphql` e `/health`, schema e dados demonstrativos, além de testes automatizados do schema. Os resultados finais de integração e deploy ainda não estão disponíveis nesta versão inicial.

**Pendente para a entrega:** registrar aqui os resultados reais dos testes da equipe, a demonstração com banco e o endereço público.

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
