import "dotenv/config";

const [{ schema }, { criarApp }] = await Promise.all([
  import("./graphql/activeSchema.js"),
  import("./app.js"),
]);

const app = criarApp(schema);
const port = Number(process.env.PORT || 4000);
const host = "0.0.0.0";

const servidor = app.listen(port, host, () => {
  console.log(`API GraphQL disponível em http://localhost:${port}/graphql`);
  console.log(`Health check disponível em http://localhost:${port}/health`);
});

function encerrar(signal) {
  console.log(`Recebido ${signal}; encerrando servidor...`);
  servidor.close(() => process.exit(0));
}

process.on("SIGTERM", () => encerrar("SIGTERM"));
process.on("SIGINT", () => encerrar("SIGINT"));
