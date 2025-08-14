const {createYoga, createSchema} = require('graphql-yoga');
const {createServer} = require('node:http');
const {GraphQLScalarType, Kind} = require('graphql');
const {DateTimeResolver, JSONResolver} = require('graphql-scalars');
//const GraphQLUpload = require('graphql-upload/GraphQLUpload.mjs');

let users = [
    {id: '1', username: 'alice', password: 'alice123', role: 'ADMIN'},
    {id: '2', username: 'bob', password: 'bob123', role: 'USER'},
];

let posts = [
    {id: '1', title: 'Premier article', content: 'Contenu du premier article', authorId:'1', createdAt: new Date('2023-01-01'), tags: ['tech', 'graphql']},
    {id: '2', title: 'Deuxième article', content: 'Contenu du deuxième article', authorId:'2', createdAt: new Date('2023-01-02'), tags: ['javascript', 'nodejs']},
    {id: '3', title: 'Troisième article', content: 'Contenu du troisième article', authorId:'3', createdAt: new Date('2023-01-03'), tags: ['react', 'vue']},
];

let comments = [
    {id: '1', text: 'Super article', postId: '1', authorId: '3', createdAt: new Date('2023-01-02')},
    {id: '2', text: 'Moi aussi', postId: '1', authorId: '2', createdAt: new Date('2023-01-02')},
    {id: '3', text: 'Très bien', postId: '2', authorId: '1', createdAt: new Date('2023-01-02')},
];

const dateScalar = new GraphQLScalarType({
    name: 'Date',
    description: 'Date custom scalar type',
    serialize(value){
        return value.toISOString();
    },
    parseValue(value){
        return new Date(value);
    },
    parseLiteral(ast){
        if(ast.kind === Kind.STRING){
            return new Date(ast.value);
        }
        return null;
    }
});

const typeDefs = `
    scalar Date
    scalar JSON

    type Query{
        posts(search:String, limit: Int = 10, offset: Int = 0): [Post!]!
        post(id: ID!): Post
        me: User
    }

    type Mutation{
        login(username: String!, password: String!): AuthPayload!
        createPost(title: String!, content: String!, tags: [String!]): Post!
        addComment(postId: ID!, text: String!): Comment!
    }

    type Subscription{
        commentAddes(postId: ID!): Comment!
    }

    type AuthPayload{
        token: String!
        user: User!
    }

    type User{
        id: ID!
        username: String!
        role: String!
        posts: [Post!]!
    }

    type Post{
        id: ID!
        title: String!
        content: String!
        author: User!
        comments: [Comment!]!
        createdAt: Date!
        tags: [String!]!
    }

    type Comment{
        id: ID!
        text: String!
        author: User!
        post: Post!
        createdAt: Date!
    }
`;

const resolvers = {
    Date: dateScalar,
    JSON: JSONResolver,

    Query: {
        posts: (_, {search, limit, offset}) => {
            let results = posts;
            if(search){
                const searchLower = search.toLowerCase()
                results = results.filter(
                    p => p.title.toLowerCase().includes(searchLower) || p.content.toLowerCase().includes(searchLower)
                )
            }
            return results.slice(offset, offset + limit)
        },
        post: (_, {id}) => posts.find(post => post.id === id),
        me: (_, __, context) => context.currentUser
    },

    Mutation: {
        login: (_, {username, password}) => {
            const user = users.find(u => u.username === username && u.password === password)

            if(!user) throw new Error('Invalid credentials')

            return {
                token: `token-${user.id}`,
                user
            }
        },

        createPost: (_, {title, content, tags}, context) => {
            if(!context.currentUser) throw new Error('not authenticated')

            const newPost = {
                id: String(posts.length + 1),
                title,
                content,
                authorId: context.currentUser.id,
                createdAt: new Date(),
                tags: tags || []
            }

            posts.push(newPost)
            return newPost
        },

        addComment: (_, {postId, text}, context) => {
            if(!context.currentUser) throw new Error('Not authenticated')
            if(!posts.some(post => post.id === postId)) throw new Error('Post not found')

            const newComment = {
                id: String(commens.length + 1),
                text,
                postId,
                authorId: context.currentUser.id,
                createdAt: new Date(),
            }

            comments.push(newComment)
            return newComment
        }

    },

    Post: {
        author: post => users.find(user => user.id === post.authorId),
        comments: post => comments.filter(comment => comment.postId === post.id)
    },

    Comment: {
        author: comment => users.find(user => user.id === comment.authorId),
        post: comment => posts.find(post => post.id === comment.postId)
    },

    User: {
        posts: user => posts.filter(post => post.authorId === user.id)
    }

}

const context = async({request}) => {
    const authHeader = request.headers.get('authorization')
    let currentUser = null
    if(authHeader){
        const token = authHeader.replace('Bearer ', '')
        const userId = token.replace('token-', '')
        currentUser = users.find(user => user.id === userId)
    }

    return {
        currentUser
    }
}

const yoga = createYoga({
    schema: createSchema({
        typeDefs,
        resolvers
    }),
    context,
    graphiql: {
        title: 'Blog API playground'
    },
    cors: {
        origin : ['http://localhost:3000']
    },
    logging: 'debug'
})

const server = createServer(yoga)

server.listen(4000, () => {
    console.log('Server is running on http://localhost:4000')
})


