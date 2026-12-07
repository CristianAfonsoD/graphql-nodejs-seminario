# Exemplos para a demonstração (Integrante 3 → Integrante 6)

Abra o GraphiQL em `/graphql` e execute um bloco de cada vez, nesta ordem.
Os dados estão em memória: ao reiniciar o servidor, voltam ao estado inicial.

## 1. Listar projetos e tarefas

```graphql
query {
  projetos { id nome tarefas { id titulo concluida } }
}
```

## 2. Criar tarefa (anote o id retornado)

```graphql
mutation {
  criarTarefa(projetoId: "1", titulo: "Gravar demonstração") {
    id titulo concluida projeto { nome }
  }
}
```

## 3. Concluir a tarefa

Troque `4` pelo id anotado (com o servidor recém-iniciado, é `4`).

```graphql
mutation {
  alterarStatusTarefa(id: "4", concluida: true) { id titulo concluida }
}
```

## 4. Consultar de novo para confirmar

```graphql
query {
  projeto(id: "1") { nome tarefas { id titulo concluida } }
}
```

## 5. Mostrar um erro tratado

```graphql
mutation {
  criarTarefa(projetoId: "999", titulo: "X") { id }
}
```

Esperado: código `PROJETO_NAO_ENCONTRADO` em `errors[0].extensions.code`.
