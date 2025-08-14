const {createYoga, createSchema} = require('graphql-yoga');
const {createServer} = require('node:http');

const posts = [
    {
        id: '1',
        title: 'Premier article',
        content: 'Contenu du premier article'
    },
    {
        id: '2',
        title: 'Deuxième article',
        content: 'Contenu du deuxième article'
    },
    {
        id: '3',
        title: 'Troisième article',
        content: 'Contenu du troisième article'
    }
];

const typeDefs = `
    type Post{
        id: ID!
        title: String!
        content: String!
    }

    type Query{
        hello(name: String): String!
        posts: [Post!]!
    }

    type Mutation{
        createPost(title: String!, content: String!): Post!
    }
`

const resolvers = {
    Query: {
        hello: (_, {name}) => `Bonjour ${name || 'monde'} !`,
        posts: () => posts  
    },

    Mutation: {
        createPost: (_, {title, content}) => {
            const newPost = {
                id: String(posts.length + 1),
                title,
                content
            }
            posts.push(newPost)
            return newPost
        }
    }
}

const yoga = createYoga({
    schema: createSchema({
        typeDefs,
        resolvers
    })
})

const server = createServer(yoga);

server.listen(4000, () => {
    console.log('Serveur Graphql sur http://localhost:4000')
})