import express from 'express';
import { createYoga } from 'graphql-yoga';
import { schema } from './graphql/schema.js';

export const app = express();

// Endpoint HTTP de diagnóstico, independente da API GraphQL.
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', projeto: 'seminario-graphql-node' });
});

const yoga = createYoga({
  schema,
  graphqlEndpoint: '/graphql',
  graphiql: true,
});

app.use(yoga.graphqlEndpoint, yoga);
