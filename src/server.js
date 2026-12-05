import { app } from './app.js';

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  console.log(`API GraphQL: http://localhost:${port}/graphql`);
  console.log(`Health: http://localhost:${port}/health`);
});
