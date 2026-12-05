import { createSchema } from 'graphql-yoga';

// Nesta primeira entrega, somente consultas de demonstração estão disponíveis.
// A equipe implementará as mutations, regras de negócio e persistência posteriormente.
const typeDefs = /* GraphQL */ `
  type Tarefa {
    id: ID!
    titulo: String!
    concluida: Boolean!
  }

  type Projeto {
    id: ID!
    nome: String!
    tarefas: [Tarefa!]!
  }

  type Query {
    status: String!
    projetoExemplo: Projeto!
  }
`;

const projetoExemplo = {
  id: '1',
  nome: 'Seminário GraphQL',
  tarefas: [
    { id: '1', titulo: 'Preparar apresentação', concluida: false },
    { id: '2', titulo: 'Definir schema GraphQL', concluida: true },
  ],
};

const resolvers = {
  Query: {
    status: () => 'API GraphQL inicial em funcionamento',
    projetoExemplo: () => projetoExemplo,
  },
};

export const schema = createSchema({ typeDefs, resolvers });
