import { prisma } from "../database/prismaClient.js";
import { criarRepositorioPrisma } from "./repositorio-prisma.js";

export const repositorioPrisma = criarRepositorioPrisma(prisma);
