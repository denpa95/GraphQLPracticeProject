require("dotenv").config();
const express = require("express");
const expressGraphQL = require("express-graphql").graphqlHTTP;
const app = express();
const connectToDB = require("./src/database/db");
const schema = require("./src/graphql/schema");
const port = process.env.PORT;

connectToDB();

app.use(
  "/graphql",
  expressGraphQL({
    graphiql: true,
    schema: schema,
  })
);

app.listen(port, () =>
  console.log(`Server is now live and listening to port: ${port}`)
);
