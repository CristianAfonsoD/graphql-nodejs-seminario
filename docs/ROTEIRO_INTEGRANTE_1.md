# Roteiro — Integrante 1 (introdução, ~1min30s)

## Slide 1 — Tema e objetivo

**No slide:** GraphQL no ecossistema Node.js — definição, funcionamento e demonstração de uma API de projetos e tarefas.

**Fala sugerida:**

"Bom dia. Nosso seminário apresenta o GraphQL no ecossistema Node.js. Nosso objetivo é explicar o que é essa tecnologia, como ela funciona, quais vantagens e limitações tem em comparação com REST e mostrar sua aplicação em um miniprojeto."

## Slide 2 — O que é GraphQL?

**No slide:** Linguagem de consulta para APIs; schema tipado; cliente escolhe os campos da resposta.

**Fala sugerida:**

"O GraphQL é uma linguagem de consulta para APIs e também possui um mecanismo de execução no servidor. Em vez de depender apenas de respostas com campos predefinidos, o cliente descreve quais informações deseja receber. Um schema define os tipos e operações disponíveis, e os resolvers procuram os dados solicitados."

## Slide 3 — O que vamos demonstrar?

**No slide:** Node.js + GraphQL Yoga; projeto e tarefas; consultas e operações de escrita (quando prontas).

**Fala sugerida:**

"Para mostrar isso na prática, escolhemos um gerenciador de projetos e tarefas desenvolvido em Node.js. A ideia é consultar projetos e suas tarefas por uma única operação e, na versão final, permitir criar ou atualizar tarefas por meio de mutations. Na sequência, meus colegas explicarão o funcionamento e mostrarão a implementação."

## O que você precisa saber para responder perguntas

- **Node.js:** ambiente para executar JavaScript no servidor.
- **GraphQL:** linguagem de consulta e execução para APIs.
- **Schema:** contrato tipado das operações e dos dados.
- **Query:** operação que lê dados.
- **Mutation:** operação que modifica dados.
- **Resolver:** função que obtém ou modifica os dados em resposta a um campo da operação.
- **REST:** estilo arquitetural de APIs normalmente associado a recursos e métodos HTTP.
- **Não diga** que GraphQL é banco de dados ou que substitui automaticamente o backend.
