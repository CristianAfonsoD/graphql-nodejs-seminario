function formatarTarefa(tarefa) {
  return {
    id: String(tarefa.id),
    projetoId: String(tarefa.projetoId),
    titulo: tarefa.titulo,
    concluida: tarefa.concluida,
  };
}

function formatarProjeto(projeto) {
  return {
    id: String(projeto.id),
    nome: projeto.nome,
    tarefas: (projeto.tarefas ?? []).map(formatarTarefa),
  };
}

export function criarRepositorioPrisma(client) {
  if (!client) {
    throw new Error("O cliente Prisma não foi fornecido ao repositório.");
  }

  return {
    async listarProjetos() {
      const projetos = await client.projeto.findMany({
        include: { tarefas: { orderBy: { id: "asc" } } },
        orderBy: { id: "asc" },
      });
      return projetos.map(formatarProjeto);
    },

    async buscarProjetoPorId(id) {
      const idNumerico = Number(id);
      if (!Number.isInteger(idNumerico) || idNumerico <= 0) return null;

      const projeto = await client.projeto.findUnique({
        where: { id: idNumerico },
        include: { tarefas: { orderBy: { id: "asc" } } },
      });
      return projeto ? formatarProjeto(projeto) : null;
    },

    async listarTarefasDoProjeto(projetoId) {
      const idNumerico = Number(projetoId);
      if (!Number.isInteger(idNumerico) || idNumerico <= 0) return [];

      const tarefas = await client.tarefa.findMany({
        where: { projetoId: idNumerico },
        orderBy: { id: "asc" },
      });
      return tarefas.map(formatarTarefa);
    },

    async buscarTarefaPorId(id) {
      const idNumerico = Number(id);
      if (!Number.isInteger(idNumerico) || idNumerico <= 0) return null;

      const tarefa = await client.tarefa.findUnique({
        where: { id: idNumerico },
      });
      return tarefa ? formatarTarefa(tarefa) : null;
    },

    async criarTarefa({ projetoId, titulo }) {
      const idNumerico = Number(projetoId);
      if (!Number.isInteger(idNumerico) || idNumerico <= 0) return null;

      const tarefa = await client.tarefa.create({
        data: {
          titulo,
          concluida: false,
          projetoId: idNumerico,
        },
      });
      return formatarTarefa(tarefa);
    },

    async atualizarConcluidaTarefa(id, concluida) {
      const idNumerico = Number(id);
      if (!Number.isInteger(idNumerico) || idNumerico <= 0) return null;

      const existente = await client.tarefa.findUnique({
        where: { id: idNumerico },
      });
      if (!existente) return null;

      const tarefa = await client.tarefa.update({
        where: { id: idNumerico },
        data: { concluida: Boolean(concluida) },
      });
      return formatarTarefa(tarefa);
    },
  };
}
