const { createYoga, createSchema } = require('graphql-yoga');
const { createServer } = require('node:http');

const typeDefs = `
    type Query {
        hello: String!
    }
`;

const resolvers = {
    Query: {
        hello: () => "Hello world"
    }
};

const schema = createSchema({
    typeDefs,
    resolvers
});

const yoga = createYoga({
    schema,
    //graphiql: true // Enable GraphiQL for testing
});

const server = createServer(yoga);

server.listen(4000, () => {
    console.log("Server is running on http://localhost:4000");
    console.log("Visit http://localhost:4000/graphql to use GraphiQL");
});