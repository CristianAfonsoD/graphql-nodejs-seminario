import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const totalProjetos = await prisma.projeto.count();
  if (totalProjetos > 0) {
    console.log('Banco já possui dados iniciais.');
    return;
  }

  await prisma.projeto.create({
    data: {
      nome: 'Seminário WEB II - GraphQL',
      tarefas: {
        create: [
          { titulo: 'Definir schema e contrato', concluida: true },
          { titulo: 'Configurar PostgreSQL e Prisma', concluida: true },
          { titulo: 'Implementar resolvers e mutations', concluida: false },
        ],
      },
    },
  });

  await prisma.projeto.create({
    data: {
      nome: 'Sistema Vitrine Acadêmica',
      tarefas: {
        create: [
          { titulo: 'Modelar banco de dados', concluida: true },
          { titulo: 'Publicar API em produção', concluida: false },
        ],
      },
    },
  });

  console.log('Seed executado com sucesso!');
}

main()
  .catch((e) => {
    console.error('Erro ao executar seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
