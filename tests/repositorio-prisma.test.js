// Testes unitários do repositório Prisma com um cliente falso.
// Não exigem DATABASE_URL e nunca escrevem no banco de desenvolvimento/produção.
import test from "node:test";
import assert from "node:assert/strict";
import { criarRepositorioPrisma } from "../src/data/repositorio-prisma.js";

function criarClientFalso() {
  const projetos = [
    { id: 1, nome: "Projeto de teste", tarefas: [
      { id: 5, projetoId: 1, titulo: "Implementar API", concluida: false },
    ] },
  ];
  const tarefas = [
    { id: 5, projetoId: 1, titulo: "Implementar API", concluida: false },
  ];

  return {
    projeto: {
      findMany: async () => projetos,
      findUnique: async ({ where }) => projetos.find((p) => p.id === where.id) ?? null,
    },
    tarefa: {
      findMany: async ({ where }) => tarefas.filter((t) => t.projetoId === where.projetoId),
      findUnique: async ({ where }) => tarefas.find((t) => t.id === where.id) ?? null,
      create: async ({ data }) => {
        const tarefa = { id: 6, ...data };
        tarefas.push(tarefa);
        return tarefa;
      },
      update: async ({ where, data }) => {
        const tarefa = tarefas.find((t) => t.id === where.id);
        Object.assign(tarefa, data);
        return tarefa;
      },
    },
  };
}

test("o repositório Prisma implementa o contrato da camada de dados", async (t) => {
  const client = criarClientFalso();
  const repositorio = criarRepositorioPrisma(client);

  await t.test("listarProjetos converte IDs e retorna tarefas relacionadas", async () => {
    const projetos = await repositorio.listarProjetos();
    assert.equal(projetos[0].id, "1");
    assert.equal(projetos[0].nome, "Projeto de teste");
    assert.equal(projetos[0].tarefas[0].id, "5");
    assert.equal(projetos[0].tarefas[0].projetoId, "1");
  });

  await t.test("buscarProjetoPorId retorna projeto ou null", async () => {
    assert.equal((await repositorio.buscarProjetoPorId("1")).id, "1");
    assert.equal(await repositorio.buscarProjetoPorId("999"), null);
    assert.equal(await repositorio.buscarProjetoPorId("abc"), null);
  });

  await t.test("listarTarefasDoProjeto retorna tarefas do projeto", async () => {
    const tarefas = await repositorio.listarTarefasDoProjeto("1");
    assert.equal(tarefas.length, 1);
    assert.equal(tarefas[0].projetoId, "1");
  });

  await t.test("buscarTarefaPorId retorna tarefa ou null", async () => {
    assert.equal((await repositorio.buscarTarefaPorId("5")).titulo, "Implementar API");
    assert.equal(await repositorio.buscarTarefaPorId("999"), null);
  });

  await t.test("criarTarefa cria uma tarefa pendente", async () => {
    const criada = await repositorio.criarTarefa({ projetoId: "1", titulo: "Nova tarefa" });
    assert.equal(criada.id, "6");
    assert.equal(criada.concluida, false);
    assert.equal(criada.projetoId, "1");
  });

  await t.test("atualizarConcluidaTarefa atualiza ou retorna null", async () => {
    const atualizada = await repositorio.atualizarConcluidaTarefa("5", true);
    assert.equal(atualizada.concluida, true);
    assert.equal(await repositorio.atualizarConcluidaTarefa("999", true), null);
  });
});
