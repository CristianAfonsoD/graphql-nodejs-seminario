// Testes HTTP reais (Express + GraphQL Yoga), isolados do banco de dados.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { criarApp } from "../src/app.js";
import { criarSchema } from "../src/graphql/schema.js";
import { criarRepositorioMemoria } from "../src/data/repositorio-memoria.js";

let servidor;
let base;

before(async () => {
  const app = criarApp(criarSchema(criarRepositorioMemoria()));
  await new Promise((resolve) => {
    servidor = app.listen(0, "127.0.0.1", resolve);
  });
  base = `http://127.0.0.1:${servidor.address().port}`;
});

after(() => {
  if (servidor) {
    servidor.closeAllConnections();
    servidor.close();
  }
});

async function enviar(query, variables) {
  const resposta = await fetch(`${base}/graphql`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  return resposta.json();
}

const CRIAR = `mutation Criar($projetoId: ID!, $titulo: String!) {
  criarTarefa(projetoId: $projetoId, titulo: $titulo) {
    id titulo concluida projeto { id nome }
  }
}`;
const LISTAR = "{ projetos { id nome tarefas { id titulo concluida } } }";
const contarTarefas = (resposta) =>
  resposta.data.projetos.reduce((total, projeto) => total + projeto.tarefas.length, 0);

test("GET /health responde ok", async () => {
  const resposta = await fetch(`${base}/health`);
  assert.equal(resposta.status, 200);
  assert.equal((await resposta.json()).status, "ok");
});

test("query relacional traz projetos com suas tarefas", async () => {
  const resposta = await enviar(LISTAR);
  assert.equal(resposta.errors, undefined);
  const seminario = resposta.data.projetos.find((projeto) => projeto.id === "1");
  assert.ok(seminario);
  assert.equal(seminario.nome, "Seminário GraphQL");
  assert.ok(seminario.tarefas.length >= 2);
});

test("a resposta contém apenas os campos solicitados", async () => {
  const resposta = await enviar("{ projetos { nome } }");
  assert.deepEqual(Object.keys(resposta.data.projetos[0]), ["nome"]);
});

test("projeto inexistente na query retorna null", async () => {
  const resposta = await enviar('{ projeto(id: "999") { nome } }');
  assert.equal(resposta.errors, undefined);
  assert.equal(resposta.data.projeto, null);
});

test("criar, concluir e consultar a mesma tarefa", async () => {
  const criada = await enviar(CRIAR, { projetoId: "2", titulo: "Publicar site" });
  assert.equal(criada.errors, undefined);
  const { id, projeto } = criada.data.criarTarefa;
  assert.equal(projeto.id, "2");

  const alterada = await enviar(
    "mutation($id: ID!) { alterarStatusTarefa(id: $id, concluida: true) { concluida } }",
    { id },
  );
  assert.equal(alterada.data.alterarStatusTarefa.concluida, true);

  const lista = await enviar('{ projeto(id: "2") { tarefas { id concluida } } }');
  assert.deepEqual(
    lista.data.projeto.tarefas.find((tarefa) => tarefa.id === id),
    { id, concluida: true },
  );
});

test("projeto inexistente gera erro e não cria tarefa", async () => {
  const antes = contarTarefas(await enviar(LISTAR));
  const resposta = await enviar(CRIAR, { projetoId: "999", titulo: "X" });
  assert.equal(resposta.errors[0].extensions.code, "PROJETO_NAO_ENCONTRADO");
  assert.equal(contarTarefas(await enviar(LISTAR)), antes);
});

test("título aceita 120 caracteres e rejeita 121", async () => {
  const valido = await enviar(CRIAR, { projetoId: "1", titulo: "a".repeat(120) });
  assert.equal(valido.errors, undefined);
  const longo = await enviar(CRIAR, { projetoId: "1", titulo: "a".repeat(121) });
  assert.equal(longo.errors[0].extensions.code, "TITULO_INVALIDO");
});

test("campo que não existe no schema é rejeitado", async () => {
  const resposta = await enviar("{ projetos { senha } }");
  assert.match(resposta.errors[0].message, /Cannot query field "senha"/);
});
