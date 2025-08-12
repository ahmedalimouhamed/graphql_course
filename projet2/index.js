const {createYoga, createSchema} = require('graphql-yoga');
const {createServer} = require('node:http');

const typeDefs = `
    type Query {
        hello: String!
        greet(name: String): String!
    }
`;

const resolvers = {
    Query: {
        hello: () => 'Hello World',
        greet: (_, {name}) => `Hello ${name|| 'Anonymous'}!`
    }
};

const yoga = createYoga({
    schema: createSchema({
        typeDefs,
        resolvers
    })
});

const server = createServer(yoga);

server.listen(4000, () => {
    console.log("Server is running on http://localhost:4000");
})

