// Schema, queries, mutations e resolvers GraphQL.
// Os resolvers dependem apenas do contrato da camada de dados.

import { createSchema } from "graphql-yoga";
import { GraphQLError } from "graphql";

export const typeDefs = /* GraphQL */ `
  type Projeto {
    id: ID!
    nome: String!
    tarefas: [Tarefa!]!
  }

  type Tarefa {
    id: ID!
    titulo: String!
    concluida: Boolean!
    projeto: Projeto!
  }

  type Query {
    status: String!
    projetoExemplo: Projeto!
    projetos: [Projeto!]!
    projeto(id: ID!): Projeto
  }

  type Mutation {
    criarTarefa(projetoId: ID!, titulo: String!): Tarefa!
    alterarStatusTarefa(id: ID!, concluida: Boolean!): Tarefa!
  }
`;

const TITULO_MAX = 120;

function erro(mensagem, code) {
  return new GraphQLError(mensagem, { extensions: { code } });
}

export function criarResolvers(repositorio) {
  return {
    Query: {
      status: () => "API GraphQL em funcionamento",
      projetoExemplo: () => ({
        id: "1",
        nome: "Seminário GraphQL",
        tarefas: [
          { id: "1", titulo: "Preparar apresentação", concluida: false },
          { id: "2", titulo: "Definir schema GraphQL", concluida: true },
        ],
      }),
      projetos: () => repositorio.listarProjetos(),
      projeto: (_parent, { id }) => repositorio.buscarProjetoPorId(id),
    },

    Mutation: {
      criarTarefa: async (_parent, { projetoId, titulo }) => {
        const tituloLimpo = titulo.trim();
        if (!tituloLimpo || tituloLimpo.length > TITULO_MAX) {
          throw erro(
            !tituloLimpo
              ? "O título da tarefa não pode ser vazio."
              : `O título deve ter no máximo ${TITULO_MAX} caracteres.`,
            "TITULO_INVALIDO",
          );
        }

        const projeto = await repositorio.buscarProjetoPorId(projetoId);
        if (!projeto) {
          throw erro(
            `Projeto com id "${projetoId}" não encontrado.`,
            "PROJETO_NAO_ENCONTRADO",
          );
        }

        return repositorio.criarTarefa({ projetoId, titulo: tituloLimpo });
      },

      alterarStatusTarefa: async (_parent, { id, concluida }) => {
        const tarefa = await repositorio.buscarTarefaPorId(id);
        if (!tarefa) {
          throw erro(
            `Tarefa com id "${id}" não encontrada.`,
            "TAREFA_NAO_ENCONTRADA",
          );
        }

        return repositorio.atualizarConcluidaTarefa(id, concluida);
      },
    },

    Projeto: {
      tarefas: (projeto) =>
        projeto.tarefas ?? repositorio.listarTarefasDoProjeto(projeto.id),
    },
    Tarefa: {
      projeto: (tarefa) =>
        tarefa.projeto ?? repositorio.buscarProjetoPorId(tarefa.projetoId),
    },
  };
}

export function criarSchema(repositorio) {
  return createSchema({ typeDefs, resolvers: criarResolvers(repositorio) });
}