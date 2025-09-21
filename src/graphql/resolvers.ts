import { getTodos, getTodoById, createTodo, updateTodo, deleteTodo, Todo } from '../db/todos';

export const resolvers = {
  Query: {
    todos: async (): Promise<Todo[]> => {
      try {
        return await getTodos();
      } catch (error) {
        throw new Error(`Failed to fetch todos: ${error.message}`);
      }
    },
    todo: async (_: any, { id }: { id: number }): Promise<Todo | null> => {
      try {
        return await getTodoById(id);
      } catch (error) {
        throw new Error(`Failed to fetch todo: ${error.message}`);
      }
    },
  },

  Mutation: {
    createTodo: async (_: any, { input }: { input: Omit<Todo, 'id' | 'created_at' | 'updated_at'> }): Promise<Todo> => {
      try {
        return await createTodo(input);
      } catch (error) {
        throw new Error(`Failed to create todo: ${error.message}`);
      }
    },
    updateTodo: async (_: any, { id, input }: { id: number; input: Partial<Omit<Todo, 'id' | 'created_at' | 'updated_at'>> }): Promise<Todo | null> => {
      try {
        return await updateTodo(id, input);
      } catch (error) {
        throw new Error(`Failed to update todo: ${error.message}`);
      }
    },
    deleteTodo: async (_: any, { id }: { id: number }): Promise<boolean> => {
      try {
        return await deleteTodo(id);
      } catch (error) {
        throw new Error(`Failed to delete todo: ${error.message}`);
      }
    },
  },
};
