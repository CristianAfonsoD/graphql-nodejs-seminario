import "dotenv/config";
import { criarRepositorioMemoria } from "../data/repositorio-memoria.js";
import { criarSchema } from "./schema.js";

let repositorio = criarRepositorioMemoria();

if (process.env.GRAPHQL_REPOSITORY === "prisma") {
  const { repositorioPrisma } = await import("../data/repositorio-prisma-runtime.js");
  repositorio = repositorioPrisma;
}

export const schema = criarSchema(repositorio);
