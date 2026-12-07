import { prisma } from '../database/prismaClient.js';

function formatarTarefa(t) {
  return {
    id: String(t.id),
    projetoId: String(t.projetoId),
    titulo: t.titulo,
    concluida: t.concluida,
  };
}

function formatarProjeto(p) {
  return {
    id: String(p.id),
    nome: p.nome,
    tarefas: (p.tarefas ?? []).map(formatarTarefa),
  };
}

export function criarRepositorioPrisma(client = prisma) {
  return {
    async listarProjetos() {
      const projetos = await client.projeto.findMany({
        include: {
          tarefas: { orderBy: { id: 'asc' } },
        },
        orderBy: { id: 'asc' },
      });
      return projetos.map(formatarProjeto);
    },

    async buscarProjetoPorId(id) {
      const idNumerico = Number(id);
      if (Number.isNaN(idNumerico)) return null;

      const projeto = await client.projeto.findUnique({
        where: { id: idNumerico },
        include: {
          tarefas: { orderBy: { id: 'asc' } },
        },
      });
      return projeto ? formatarProjeto(projeto) : null;
    },

    async listarTarefasDoProjeto(projetoId) {
      const idNumerico = Number(projetoId);
      if (Number.isNaN(idNumerico)) return [];

      const tarefas = await client.tarefa.findMany({
        where: { projetoId: idNumerico },
        orderBy: { id: 'asc' },
      });
      return tarefas.map(formatarTarefa);
    },

    async buscarTarefaPorId(id) {
      const idNumerico = Number(id);
      if (Number.isNaN(idNumerico)) return null;

      const tarefa = await client.tarefa.findUnique({
        where: { id: idNumerico },
      });
      return tarefa ? formatarTarefa(tarefa) : null;
    },

    async criarTarefa({ projetoId, titulo }) {
      const idNumerico = Number(projetoId);
      const nova = await client.tarefa.create({
        data: {
          titulo,
          concluida: false,
          projetoId: idNumerico,
        },
      });
      return formatarTarefa(nova);
    },

    async atualizarConcluidaTarefa(id, concluida) {
      const idNumerico = Number(id);
      if (Number.isNaN(idNumerico)) return null;

      const existe = await client.tarefa.findUnique({
        where: { id: idNumerico },
      });
      if (!existe) return null;

      const atualizada = await client.tarefa.update({
        where: { id: idNumerico },
        data: { concluida: Boolean(concluida) },
      });
      return formatarTarefa(atualizada);
    },
  };
}

export const repositorioPrisma = criarRepositorioPrisma();
