import {GraphQLScalarType, Kind} from 'graphql';

const users = [
    {id: "1", name: "Alice", role: "ADMIN", joinedAt: new Date()},
    {id: "2", name: "Bob", role: "USER", joinedAt: new Date()},
    {id: "3", name: "Charlie", role: "USER", joinedAt: new Date()},
];

const posts= [
    {id: "101", title: "Premier article", content: "Contenu du premier article", authorId: "1", tags: ["tech", "graphql"]},
    {id: "102", title: "Deuxième article", content: "Contenu du deuxième article", authorId: "2", tags: ["javascript", "nodejs"]},
    {id: "103", title: "Troisième article", content: "Contenu du troisième article", authorId: "3", tags: ["react", "vue"]},
];

export const resolvers = {
    DateTime: new GraphQLScalarType({
        name: "DateTime",
        description: "DateTime scalar type",
        parseValue(value){
            return new Date(value);
        },

        serialize(value){
            return value.toISOString();
        },

        parseLiteral(ast){
            if(ast.kind === Kind.STRING){
                return new Date(ast.value);
            }
            return null;
        }
    }),

    Person: {
        __resolveType(obj){
            if(obj.role) return "User";
            return null;
        }
    },

    SearchResult:{
        __resolveType(obj){
            if(obj.title) return "Post";
            if(obj.role) return "User";
            return null;
        }
    },

    Query: {
        users: () => users,

        posts: () => posts.map(p => ({...p, author: users.find(u => u.id === p.authorId)})),

        search: (_, {keyword}) => {
            const matchedUsers = users.filter(u => u.name.toLocaleLowerCase().includes(keyword.toLocaleLowerCase()))
            const matchedPosts = posts.filter(p => p.title.toLocaleLowerCase().includes(keyword.toLocaleLowerCase()))
            return [...matchedUsers, ...matchedPosts]
        },
    },

    Mutation: {
        createPost: (_, {input}) => {
            const newPost = {
                id: String(posts.length + 101),
                ...input
            };
            posts.push(newPost);
            return {...newPost, author: users.find(u => u.id === input.authorId)};
        },
    },

    Post: {
        author: (parent) => users.find(u => u.id === parent.authorId)
    }
}