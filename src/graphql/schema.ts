import { gql } from 'graphql-tag';

export const typeDefs = gql`
  type Todo {
    id: Int!
    title: String!
    description: String
    completed: Boolean!
    created_at: String
    updated_at: String
  }

  input TodoInput {
    title: String!
    description: String
    completed: Boolean
  }

 input TodoUpdateInput {
    title: String
    description: String
    completed: Boolean
  }

  type Query {
    todos: [Todo!]!
    todo(id: Int!): Todo
  }

  type Mutation {
    createTodo(input: TodoInput!): Todo!
    updateTodo(id: Int!, input: TodoUpdateInput!): Todo
    deleteTodo(id: Int!): Boolean!
  }
`;
