# Contrato da camada de dados (Integrante 5 → Integrante 4)

Os resolvers GraphQL chamam **apenas** as funções abaixo. Todas são `async`.
Implementação de referência: `src/data/repositorio-memoria.js`.
Arquivo esperado do Integrante 4: `src/data/repositorio-prisma.js`, exportando `repositorioPrisma` com este mesmo formato.

| Função                                    | Retorno                                          |
| ----------------------------------------- | ------------------------------------------------ |
| `listarProjetos()`                        | `[{ id, nome, tarefas: [...] }]`                 |
| `buscarProjetoPorId(id)`                  | `{ id, nome, tarefas }` ou `null` se não existir |
| `listarTarefasDoProjeto(projetoId)`       | `[{ id, projetoId, titulo, concluida }]`         |
| `buscarTarefaPorId(id)`                   | `{ id, projetoId, titulo, concluida }` ou `null` |
| `criarTarefa({ projetoId, titulo })`      | tarefa criada, com `concluida: false`            |
| `atualizarConcluidaTarefa(id, concluida)` | tarefa atualizada (ou `null` se não existir)     |

## Regras importantes

1. **Retornar `null` quando não achar** (não lançar exceção): o resolver converte isso em erro GraphQL legível.
2. **IDs chegam como string** (tipo `ID` do GraphQL). Se o Prisma usar `Int`, converta dentro do repositório (`Number(id)`).
3. Cada tarefa deve trazer `projetoId`. Usar `include: { tarefas: true }` em `listarProjetos` evita consultas extras (os resolvers aproveitam `projeto.tarefas` se vier preenchido).
4. A validação de título (vazio, máximo 120 caracteres) e a checagem de projeto existente ficam no resolver; o repositório só grava.
5. Campos devem ter exatamente os nomes: `id`, `nome`, `titulo`, `concluida`, `projetoId`. Se o modelo Prisma usar outros nomes, mapeie dentro do repositório.

## Como ligar ao banco

Em `src/graphql/schema.js`, trocar as duas últimas linhas por:

```js
import { repositorioPrisma } from "../data/repositorio-prisma.js";
export const schema = criarSchema(repositorioPrisma);
```
