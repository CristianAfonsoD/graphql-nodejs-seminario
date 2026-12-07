import { prisma } from '../database/prismaClient.js';

export const projetoRepository = {
  // Lista todos os projetos com suas tarefas relacionadas
  async listarProjetos() {
    return prisma.projeto.findMany({
      include: {
        tarefas: {
          orderBy: { id: 'asc' },
        },
      },
      orderBy: { id: 'asc' },
    });
  },

  // Busca um projeto específico pelo ID
  async buscarProjetoPorId(id) {
    return prisma.projeto.findUnique({
      where: { id: Number(id) },
      include: {
        tarefas: {
          orderBy: { id: 'asc' },
        },
      },
    });
  },

  // Cria uma nova tarefa vinculada a um projeto existente
  async criarTarefa({ projetoId, titulo }) {
    const idNumerico = Number(projetoId);

    const projetoExiste = await prisma.projeto.findUnique({
      where: { id: idNumerico },
    });

    if (!projetoExiste) {
      throw new Error(`Projeto com id ${projetoId} não encontrado.`);
    }

    return prisma.tarefa.create({
      data: {
        titulo,
        projetoId: idNumerico,
      },
      include: { projeto: true },
    });
  },

  // Altera o status (concluida: true/false) de uma tarefa
  async alterarStatusTarefa({ id, concluida }) {
    const idNumerico = Number(id);

    const tarefaExiste = await prisma.tarefa.findUnique({
      where: { id: idNumerico },
    });

    if (!tarefaExiste) {
      throw new Error(`Tarefa com id ${id} não encontrada.`);
    }

    return prisma.tarefa.update({
      where: { id: idNumerico },
      data: { concluida: Boolean(concluida) },
      include: { projeto: true },
    });
  },
};
