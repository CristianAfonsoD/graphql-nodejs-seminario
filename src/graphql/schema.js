// src/graphql/schema.js
// Integrante 5 — schema, queries, mutations e resolvers.
//
// Os resolvers NÃO acessam o banco diretamente: recebem um "repositório"
// (camada de dados do Integrante 4). Contrato em docs/CONTRATO_CAMADA_DE_DADOS.md.
// Por padrão usa o repositório em memória; quando o Integrante 4 entregar o Prisma,
// basta trocar a linha marcada com "TROCAR AQUI" no final do arquivo.

import { createSchema } from "graphql-yoga";
import { GraphQLError } from "graphql";
import { criarRepositorioMemoria } from "../data/repositorio-memoria.js";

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
    "Verificação simples de que a API está de pé (já existia na base)."
    status: String!
    "Exemplo fixo da base inicial (mantido para não quebrar os testes iniciais)."
    projetoExemplo: Projeto!
    "Lista todos os projetos, com suas tarefas."
    projetos: [Projeto!]!
    "Busca um projeto pelo id; retorna null se não existir."
    projeto(id: ID!): Projeto
  }

  type Mutation {
    "Cria uma tarefa (não concluída) dentro de um projeto existente."
    criarTarefa(projetoId: ID!, titulo: String!): Tarefa!
    "Conclui (true) ou reabre (false) uma tarefa existente."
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
      status: () => "API GraphQL inicial em funcionamento",
      projetoExemplo: () => ({
        id: "1",
        nome: "Seminário GraphQL",
        tarefas: [
          { id: "1", titulo: "Preparar apresentação", concluida: false },
          { id: "2", titulo: "Definir schema GraphQL", concluida: true },
        ],
      }),

      projetos: () => repositorio.listarProjetos(),
      projeto: (_, { id }) => repositorio.buscarProjetoPorId(id),
    },

    Mutation: {
      criarTarefa: async (_, { projetoId, titulo }) => {
        const tituloLimpo = titulo.trim();
        if (!tituloLimpo) {
          throw erro(
            "O título da tarefa não pode ser vazio.",
            "TITULO_INVALIDO",
          );
        }
        if (tituloLimpo.length > TITULO_MAX) {
          throw erro(
            `O título deve ter no máximo ${TITULO_MAX} caracteres.`,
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

      alterarStatusTarefa: async (_, { id, concluida }) => {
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

    // Resolvers de relação: usam o dado já carregado quando existir
    // (ex.: Prisma `include`), senão buscam na camada de dados.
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

// TROCAR AQUI quando o Integrante 4 entregar o Prisma:
//   import { repositorioPrisma } from '../data/repositorio-prisma.js';
//   export const schema = criarSchema(repositorioPrisma);
export const schema = criarSchema(criarRepositorioMemoria());
