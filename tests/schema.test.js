import { test } from "node:test";
import assert from "node:assert/strict";
import { graphql } from "graphql";
import { criarSchema } from "../src/graphql/schema.js";
import { criarRepositorioMemoria } from "../src/data/repositorio-memoria.js";

const schema = criarSchema(criarRepositorioMemoria());

test("a consulta status responde corretamente", async () => {
  const result = await graphql({ schema, source: "{ status }" });
  assert.equal(result.errors, undefined);
  assert.equal(result.data.status, "API GraphQL em funcionamento");
});

test("a consulta aninhada de projeto e tarefas funciona", async () => {
  const result = await graphql({
    schema,
    source: "{ projetoExemplo { nome tarefas { titulo concluida } } }",
  });
  assert.equal(result.errors, undefined);
  assert.equal(result.data.projetoExemplo.tarefas.length, 2);
  assert.equal(result.data.projetoExemplo.nome, "Seminário GraphQL");
});
