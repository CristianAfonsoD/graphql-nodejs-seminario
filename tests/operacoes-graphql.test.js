// tests/operacoes-graphql.test.js
// Testes das operações do Integrante 5. Usam um repositório em memória novo
// a cada teste, então não dependem de banco nem de ordem de execução.
// O Integrante 3 pode ampliar/substituir estes casos.

import test from "node:test";
import assert from "node:assert/strict";
import { graphql } from "graphql";
import { criarSchema } from "../src/graphql/schema.js";
import { criarRepositorioMemoria } from "../src/data/repositorio-memoria.js";

const executar = (source, variableValues) =>
  graphql({
    schema: criarSchema(criarRepositorioMemoria()),
    source,
    variableValues,
  });

test("query projetos retorna projetos com tarefas", async () => {
  const r = await executar(
    "{ projetos { id nome tarefas { titulo concluida } } }",
  );
  assert.equal(r.errors, undefined);
  assert.ok(r.data.projetos.length >= 1);
  assert.ok(r.data.projetos[0].tarefas.length >= 1);
});

test("criarTarefa cria e a tarefa aparece na consulta seguinte", async () => {
  const schema = criarSchema(criarRepositorioMemoria());
  const criar = await graphql({
    schema,
    source: `mutation { criarTarefa(projetoId: "1", titulo: "  Nova tarefa  ") { id titulo concluida projeto { nome } } }`,
  });
  assert.equal(criar.errors, undefined);
  assert.equal(criar.data.criarTarefa.titulo, "Nova tarefa"); // trim aplicado
  assert.equal(criar.data.criarTarefa.concluida, false);

  const lista = await graphql({
    schema,
    source: '{ projeto(id: "1") { tarefas { titulo } } }',
  });
  const titulos = lista.data.projeto.tarefas.map((t) => t.titulo);
  assert.ok(titulos.includes("Nova tarefa"));
});

test("criarTarefa com projeto inexistente retorna erro PROJETO_NAO_ENCONTRADO", async () => {
  const r = await executar(
    'mutation { criarTarefa(projetoId: "999", titulo: "X") { id } }',
  );
  assert.equal(r.errors[0].extensions.code, "PROJETO_NAO_ENCONTRADO");
});

test("criarTarefa com título vazio retorna erro TITULO_INVALIDO", async () => {
  const r = await executar(
    'mutation { criarTarefa(projetoId: "1", titulo: "   ") { id } }',
  );
  assert.equal(r.errors[0].extensions.code, "TITULO_INVALIDO");
});

test("alterarStatusTarefa conclui e reabre a tarefa", async () => {
  const schema = criarSchema(criarRepositorioMemoria());
  const concluir = await graphql({
    schema,
    source:
      'mutation { alterarStatusTarefa(id: "1", concluida: true) { id concluida } }',
  });
  assert.equal(concluir.data.alterarStatusTarefa.concluida, true);

  const reabrir = await graphql({
    schema,
    source:
      'mutation { alterarStatusTarefa(id: "1", concluida: false) { id concluida } }',
  });
  assert.equal(reabrir.data.alterarStatusTarefa.concluida, false);
});

test("alterarStatusTarefa com id inexistente retorna erro TAREFA_NAO_ENCONTRADA", async () => {
  const r = await executar(
    'mutation { alterarStatusTarefa(id: "999", concluida: true) { id } }',
  );
  assert.equal(r.errors[0].extensions.code, "TAREFA_NAO_ENCONTRADA");
});
