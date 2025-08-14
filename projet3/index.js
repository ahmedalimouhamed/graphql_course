const {createYoga, createSchema} = require('graphql-yoga');
const {createServer} = require('node:http');

let livres = [
    {
        id: '1',
        titre: 'Le petit Prince',
        auteur: 'Antoine de Saint-Exupéry',
    },
    {
        id: '2',
        titre: 'Le Père Goriot',
        auteur: 'Hugo',
    },
    {
        id: '3',
        titre: '1984',
        auteur: 'George Orwell',
    },
];

const typeDefs = `
    type Livre {
        id: ID!
        titre: String!
        auteur: String!
    }

    type Query {
        livres: [Livre!]!
        livre(id: ID!): Livre
    }

    type Mutation {
        ajouterLivre(titre: String!, auteur: String!): Livre!
        modifierLivre(id: ID!, titre: String!, auteur: String!): Livre!
        supprimerLivre(id: ID!): Boolean!
    }
`;

const resolvers = {
    Query: {
        livres: () => livres,
        livre: (_, {id}) => livres.find(livre => livre.id === id)
    },

    Mutation: {
        ajouterLivre: (_, {titre, auteur}) => {
            const livre = {id: String(livres.length + 1), titre, auteur}
            livres.push(livre)
            return livre
        },

        modifierLivre: (_, {id, titre, auteur}) => {
            const livreIndex = livres.findIndex(livre => livre.id === id)
            if(livreIndex === -1) throw new Error('Livre non trouvé')

                const livreModifie = {
                    ...livres[livreIndex],
                    titre: titre || livres[livreIndex].titre,
                    auteur: auteur || livres[livreIndex].auteur
                }

                livres[livreIndex] = livreModifie
                return livreModifie
        },

        supprimerLivre: (_, {id}) => {
            const longeurInitiale = livres.length
            livres = livres.filter(livre => livre.id !== id)
            return livres.length < longeurInitiale
        }
    }
}

const yoga = createYoga({
    schema: createSchema({
        typeDefs,
        resolvers
    })
})

const serveur = createServer(yoga)

serveur.listen(4000, () => {
    console.log('Server is running on http://localhost:4000')
})
