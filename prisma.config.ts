import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "node prisma/seed.js",
  },
  datasource: {
    // O fallback permite gerar o Prisma Client sem um banco configurado.
    // Para migrations, DATABASE_URL precisa apontar para um PostgreSQL real.
    url:
      process.env.DATABASE_URL ??
      "postgresql://postgres:postgres@localhost:5432/graphql_seminario?schema=public",
  },
});
