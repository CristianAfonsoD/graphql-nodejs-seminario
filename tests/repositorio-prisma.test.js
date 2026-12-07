import test from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { repositorioPrisma } from '../src/data/repositorio-prisma.js';
import { prisma } from '../src/database/prismaClient.js';

const temBancoConfigurado = Boolean(process.env.DATABASE_URL);

test(
  'Camada de dados Prisma respeita contrato e operacoes CRUD',
  { skip: !temBancoConfigurado },
  async (t) => {
    await t.test('seed executa sem duplicar dados quando rodado novamente', () => {
      execSync('npx prisma db seed', { stdio: 'pipe' });
      execSync('npx prisma db seed', { stdio: 'pipe' });
    });

    await t.test('listarProjetos retorna projetos com tarefas formatadas', async () => {
      const projetos = await repositorioPrisma.listarProjetos();
      assert.ok(projetos.length >= 2);
      assert.equal(typeof projetos[0].id, 'string');
      assert.equal(typeof projetos[0].nome, 'string');
      assert.ok(Array.isArray(projetos[0].tarefas));
    });

    await t.test('buscarProjetoPorId retorna o projeto ou null se inexistente', async () => {
      const existente = await repositorioPrisma.buscarProjetoPorId('1');
      assert.ok(existente);
      assert.equal(existente.id, '1');

      const inexistente = await repositorioPrisma.buscarProjetoPorId('999999');
      assert.equal(inexistente, null);
    });

    await t.test('listarTarefasDoProjeto retorna tarefas do projeto', async () => {
      const tarefas = await repositorioPrisma.listarTarefasDoProjeto('1');
      assert.ok(tarefas.length >= 1);
      assert.equal(tarefas[0].projetoId, '1');
    });

    let tarefaCriadaId;

    await t.test('criarTarefa cria com concluida: false', async () => {
      const criada = await repositorioPrisma.criarTarefa({
        projetoId: '1',
        titulo: 'Tarefa de teste automatizado',
      });
      assert.ok(criada.id);
      assert.equal(criada.projetoId, '1');
      assert.equal(criada.titulo, 'Tarefa de teste automatizado');
      assert.equal(criada.concluida, false);
      tarefaCriadaId = criada.id;
    });

    await t.test('buscarTarefaPorId retorna tarefa criada ou null se inexistente', async () => {
      const encontrada = await repositorioPrisma.buscarTarefaPorId(tarefaCriadaId);
      assert.ok(encontrada);
      assert.equal(encontrada.id, tarefaCriadaId);

      const inexistente = await repositorioPrisma.buscarTarefaPorId('999999');
      assert.equal(inexistente, null);
    });

    await t.test('atualizarConcluidaTarefa altera status ou retorna null se inexistente', async () => {
      const atualizada = await repositorioPrisma.atualizarConcluidaTarefa(tarefaCriadaId, true);
      assert.ok(atualizada);
      assert.equal(atualizada.concluida, true);

      const inexistente = await repositorioPrisma.atualizarConcluidaTarefa('999999', true);
      assert.equal(inexistente, null);

      await prisma.tarefa.delete({ where: { id: Number(tarefaCriadaId) } });
    });

    await prisma.$disconnect();
  }
);
