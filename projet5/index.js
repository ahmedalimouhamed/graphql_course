const {createYoga, createSchema} = require('graphql-yoga');
const {createServer} = require('node:http');
const {GraphQLScalarType} = require('graphql');

let posts = [
    {
        id: '1',
        title: 'Premier article',
        content: 'Contenu du premier article',
        featuredImage: null
    },
    {
        id: '2',
        title: 'Deuxième article',
        content: 'Contenu du deuxième article',
        featuredImage: null
    },
    {
        id: '3',
        title: 'Troisième article',
        content: 'Contenu du troisième article',
        featuredImage: null
    }
]

const typeDefs = `
    scalar Upload

    type Post{
        id: ID!
        title: String!
        content: String!
        featuredImage: Upload
    }

    type Query{
        posts: [Post!]!
        post(id: ID!): Post
    }

    type Mutation{
        createPost(title: String!, content: String!): Post!
        uploadFeaturedImage(postId: ID!, file: Upload!): Post!
        uploadFile(file: Upload!): String!
    }

`;

const resolvers = {
    Upload : new GraphQLScalarType({
        name: 'Upload',
        description: 'the Upload scalar tyoe represents a file upload',
        parseValue(value){
            return value
        },

        parseLiteral(ast){
            throw new Error('not implemented')
        },

        serialize(value){
            throw new Error('not implemented')
        }
    }),

    Query: {
        posts: () => posts,
        post: (_, {id}) => posts.find(post => post.id === id)
    },

    Mutation: {
        createPost: (_, {title, content}) => {
            const newPost = {
                id: String(posts.length + 1),
                title,
                content,
                featuredImage: null
            }
            posts.push(newPost)
            return newPost
        },

        uploadFeaturedImage: async (_, {postId, file}) => {
            const {createReadStram, filename, mimetype, encoding} = await file

            console.log(`Received file : ${filename} (${mimetype}, ${encoding})`)

            await new Promise((resolve) => {
                const stream = createReadStream()
                stream.on('data', (data) => {console.log(`Received ${data.length} bytes`)} )
                stream.on('end', resolve)
                stream.on('error', (error) => {throw error})
            })

            const postIndex = posts.findIndex(p => p.id === postId)
            if(postIndex === -1) throw new Error('Post not found')

            posts[postIndex].featuredImage = `/uploads/${filename}`
            return posts[postIndex]
        },


        uploadFile: async (_, { file }) => {
            const { filename, mimetype, encoding, createReadStream } = await file;
            console.log(`Received file: ${filename} (${mimetype}, ${encoding})`);
            
            // Process the file stream if needed
            const stream = createReadStream();
            // ... handle the file stream ...

            return `File "${filename}" uploaded successfully (${mimetype}, ${encoding})`;
        }
    }
}

const yoga = createYoga({
    schema: createSchema({
        typeDefs,
        resolvers
    }),
    graphiql: {
        headerEditorEnabled: true,
        shouldPersistHeaders: true,
        title: 'Blog API playground',
        defaultQuery: `#Try Uploading a file:
        mutation {
            mutation($file: Upload!) {
                uploadFile(file: $file)
            }
        }
        `
    },
    multipart: true
})

const server = createServer(yoga)

server.listen(4000, () => {
    console.log('Server is running on http://localhost:4000')
})
