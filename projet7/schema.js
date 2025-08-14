import {gql} from "apollo-server";

export const typeDefs = gql`
    scalar DateTime

    enum Role{
        ADMIN
        USER
    }

    interface Person{
        id: ID!
        name: String!
    }

    type User implements Person{
        id: ID!
        name: String!
        role: Role!
        joinedAt: DateTime!
    }

    type Post{
        id: ID!
        title: String!
        content: String!
        author: User!
        tags: [String!]!
    }

    union SearchResult = User | Post

    input CreatePostInput{
        title: String!
        content: String!
        authorId: ID!
        tags: [String!]!
    }

    type Query{
        users: [User!]!
        posts: [Post!]!
        search(keyword: String!): [SearchResult!]!
    }

    type Mutation{
        createPost(input: CreatePostInput!): Post!
    }
`