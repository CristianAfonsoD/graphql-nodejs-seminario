// src/data/repositorio-memoria.js
// Implementação PROVISÓRIA do contrato da camada de dados, só em memória.
// Serve para o Integrante 5 desenvolver/testar sem esperar o banco e como
// referência do formato que o repositório Prisma (Integrante 4) deve seguir.

export function criarRepositorioMemoria() {
  const projetos = [
    { id: "1", nome: "Seminário GraphQL" },
    { id: "2", nome: "Site da Atlética" },
  ];
  const tarefas = [
    { id: "1", projetoId: "1", titulo: "Montar slides", concluida: false },
    {
      id: "2",
      projetoId: "1",
      titulo: "Ensaiar apresentação",
      concluida: false,
    },
    {
      id: "3",
      projetoId: "2",
      titulo: "Definir paleta de cores",
      concluida: true,
    },
  ];
  let proximoId = tarefas.length + 1;

  const tarefasDo = (projetoId) =>
    tarefas.filter((t) => t.projetoId === projetoId).map((t) => ({ ...t }));

  return {
    async listarProjetos() {
      return projetos.map((p) => ({ ...p, tarefas: tarefasDo(p.id) }));
    },
    async buscarProjetoPorId(id) {
      const p = projetos.find((x) => x.id === String(id));
      return p ? { ...p, tarefas: tarefasDo(p.id) } : null;
    },
    async listarTarefasDoProjeto(projetoId) {
      return tarefasDo(String(projetoId));
    },
    async buscarTarefaPorId(id) {
      const t = tarefas.find((x) => x.id === String(id));
      return t ? { ...t } : null;
    },
    async criarTarefa({ projetoId, titulo }) {
      const nova = {
        id: String(proximoId++),
        projetoId: String(projetoId),
        titulo,
        concluida: false,
      };
      tarefas.push(nova);
      return { ...nova };
    },
    async atualizarConcluidaTarefa(id, concluida) {
      const t = tarefas.find((x) => x.id === String(id));
      if (!t) return null;
      t.concluida = concluida;
      return { ...t };
    },
  };
}
