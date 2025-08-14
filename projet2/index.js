const {createYoga, createSchema} = require('graphql-yoga');
const {createServer} = require('node:http');

const typeDefs = `
    type Query {
        hello: String!
        greet(name: String): String!
    }

    type Mutation {
        add(a: Int!, b:Int!): Int!
    }
`;

const resolvers = {
    Query: {
        hello: () => 'Hello World',
        greet: (_, {name}) => `Hello ${name|| 'Anonymous'}!`
    },

    Mutation: {
        add: (_, {a, b}) => a + b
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

