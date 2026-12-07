# Exemplos para a demonstração (Integrante 3 → Integrante 6)

Abra o GraphiQL em `/graphql` e execute uma operação por vez. Com `GRAPHQL_REPOSITORY=prisma`, os dados vêm do PostgreSQL e permanecem depois de reiniciar a API.

## 1. Listar projetos e tarefas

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

A seed cria os projetos `Seminário WEB II - GraphQL` e `Sistema Vitrine Acadêmica`, com tarefas relacionadas. Os IDs devem ser lidos da resposta; não presuma valores fixos.

## 2. Criar tarefa

Use o ID de um projeto retornado na primeira consulta. Exemplo com o projeto `1`:

```graphql
mutation {
  criarTarefa(projetoId: "1", titulo: "Gravar demonstração") {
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

Anote o `id` retornado pela mutation.

## 3. Concluir a tarefa criada

Substitua `ID_RETORNADO` pelo ID recebido na etapa anterior:

```graphql
mutation {
  alterarStatusTarefa(id: "ID_RETORNADO", concluida: true) {
    id
    titulo
    concluida
  }
}
```

## 4. Consultar novamente

```graphql
query {
  projeto(id: "1") {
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

Confirme que `Gravar demonstração` aparece com `concluida: true`.

## 5. Comprovar persistência

Depois de criar a tarefa:

1. reinicie o serviço ou faça um novo deploy;
2. execute novamente a query `projeto(id: "1")`;
3. confirme que a mesma tarefa e o mesmo ID continuam no banco.

Essa última verificação é a evidência de persistência. A consulta feita imediatamente depois da mutation, sozinha, não comprova que os dados sobreviveram a uma reinicialização.

## 6. Mostrar erro tratado

```graphql
mutation {
  criarTarefa(projetoId: "999999", titulo: "X") {
    id
  }
}
```

Esperado: código `PROJETO_NAO_ENCONTRADO` em `errors[0].extensions.code`.
