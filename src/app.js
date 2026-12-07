import express from "express";
import { createYoga } from "graphql-yoga";

export function criarApp(schema) {
  if (!schema) {
    throw new Error("O schema GraphQL precisa ser informado ao criar a aplicação.");
  }

  const app = express();
  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok", projeto: "seminario-graphql-node" });
  });

  const yoga = createYoga({
    schema,
    graphqlEndpoint: "/graphql",
    graphiql: true,
  });

  app.use(yoga.graphqlEndpoint, yoga);
  return app;
}
