'use client';

import { useState } from 'react';
import { gql } from '@apollo/client';
import { useQuery, useMutation } from '@apollo/client/react';
import TodoItem from './TodoItem';

const GET_TODOS = gql`
  query GetTodos {
    todos {
      id
      title
      description
      completed
      created_at
      updated_at
    }
  }
`;

const CREATE_TODO = gql`
  mutation CreateTodo($input: TodoInput!) {
    createTodo(input: $input) {
      id
      title
      description
      completed
      created_at
      updated_at
    }
  }
`;

export default function TodoList() {
  const { loading, error, data, refetch } = useQuery(GET_TODOS);
  const [createTodo] = useMutation(CREATE_TODO);
  const [newTodo, setNewTodo] = useState({ title: '', description: '' });
  const [errorMessage, setErrorMessage] = useState('');

  const handleAddTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    
    if (!newTodo.title.trim()) {
      setErrorMessage('Title is required');
      return;
    }

    try {
      await createTodo({
        variables: {
          input: {
            title: newTodo.title,
            description: newTodo.description,
            completed: false
          }
        }
      });
      setNewTodo({ title: '', description: '' });
      refetch();
    } catch (err: any) {
      console.error('Error creating todo:', err);
      setErrorMessage(err.message || 'Failed to create todo');
    }
  };

  if (loading) return <div className="text-center py-4">Loading...</div>;
  if (error) return <div className="text-center py-4 text-red-500">Error: {error.message}</div>;

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-3xl font-bold text-center mb-8">Todo App</h1>
      
      {errorMessage && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
          {errorMessage}
        </div>
      )}
      
      <form onSubmit={handleAddTodo} className="mb-8 p-4 bg-white rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Add New Todo</h2>
        <div className="mb-4">
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            Title
          </label>
          <input
            type="text"
            id="title"
            value={newTodo.title}
            onChange={(e) => setNewTodo({ ...newTodo, title: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter todo title"
            required
          />
        </div>
        <div className="mb-4">
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            id="description"
            value={newTodo.description}
            onChange={(e) => setNewTodo({ ...newTodo, description: e.target.value })}
            className="w-full px-3 py-2 border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter todo description"
            rows={3}
          />
        </div>
        <button
          type="submit"
          className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-md transition duration-300"
        >
          Add Todo
        </button>
      </form>

      <div className="space-y-4">
        {data?.todos?.map((todo: any) => (
          <TodoItem key={todo.id} todo={todo} refetch={refetch} />
        ))}
      </div>
    </div>
  );
}
