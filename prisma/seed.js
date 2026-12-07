import { prisma } from "../src/database/prismaClient.js";

async function criarProjetoSeNaoExistir(nome, tarefas) {
  const existente = await prisma.projeto.findFirst({ where: { nome } });
  if (existente) {
    console.log(`Seed preservado: o projeto "${nome}" já existe.`);
    return existente;
  }

  return prisma.projeto.create({
    data: {
      nome,
      tarefas: { create: tarefas },
    },
  });
}

async function main() {
  await criarProjetoSeNaoExistir("Seminário WEB II - GraphQL", [
    { titulo: "Definir schema e contrato", concluida: true },
    { titulo: "Configurar PostgreSQL e Prisma", concluida: true },
    { titulo: "Implementar resolvers e mutations", concluida: false },
  ]);

  await criarProjetoSeNaoExistir("Sistema Vitrine Acadêmica", [
    { titulo: "Modelar banco de dados", concluida: true },
    { titulo: "Publicar API em produção", concluida: false },
  ]);

  console.log("Seed concluído.");
}

main()
  .catch((error) => {
    console.error("Erro ao executar seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
