'use client';

import { useState } from 'react';
import { gql } from '@apollo/client';
import { useMutation } from '@apollo/client/react';

const UPDATE_TODO = gql`
  mutation UpdateTodo($id: Int!, $input: TodoUpdateInput!) {
    updateTodo(id: $id, input: $input) {
      id
      title
      description
      completed
      created_at
      updated_at
    }
  }
`;

const DELETE_TODO = gql`
  mutation DeleteTodo($id: Int!) {
    deleteTodo(id: $id)
  }
`;

export default function TodoItem({ todo, refetch }: { todo: any; refetch: () => void }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTodo, setEditTodo] = useState({ title: todo.title, description: todo.description });
  const [errorMessage, setErrorMessage] = useState('');
  
  const [updateTodo] = useMutation(UPDATE_TODO);
  const [deleteTodo] = useMutation(DELETE_TODO);

  const handleToggleComplete = async () => {
    try {
      await updateTodo({
        variables: {
          id: todo.id,
          input: {
            completed: !todo.completed
          }
        }
      });
      refetch();
    } catch (err: any) {
      console.error('Error updating todo:', err);
      setErrorMessage(err.message || 'Failed to update todo');
      // Clear error message after 3 seconds
      setTimeout(() => setErrorMessage(''), 3000);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    
    if (!editTodo.title.trim()) {
      setErrorMessage('Title is required');
      return;
    }
    
    try {
      await updateTodo({
        variables: {
          id: todo.id,
          input: {
            title: editTodo.title,
            description: editTodo.description
          }
        }
      });
      setIsEditing(false);
      refetch();
    } catch (err: any) {
      console.error('Error updating todo:', err);
      setErrorMessage(err.message || 'Failed to update todo');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this todo?')) {
      try {
        await deleteTodo({
          variables: {
            id: todo.id
          }
        });
        refetch();
      } catch (err: any) {
        console.error('Error deleting todo:', err);
        setErrorMessage(err.message || 'Failed to delete todo');
        // Clear error message after 3 seconds
        setTimeout(() => setErrorMessage(''), 3000);
      }
    }
  };

  return (
    <div className={`p-4 rounded-lg shadow-md ${todo.completed ? 'bg-green-50' : 'bg-white'}`}>
      {errorMessage && (
        <div className="mb-3 p-2 bg-red-100 text-red-700 rounded text-sm">
          {errorMessage}
        </div>
      )}
      
      {isEditing ? (
        <form onSubmit={handleUpdate}>
          <div className="mb-3">
            <input
              type="text"
              value={editTodo.title}
              onChange={(e) => setEditTodo({ ...editTodo, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              required
            />
          </div>
          <div className="mb-3">
            <textarea
              value={editTodo.description}
              onChange={(e) => setEditTodo({ ...editTodo, description: e.target.value })}
              className="w-full px-3 py-2 border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={2}
            />
          </div>
          <div className="flex space-x-2">
            <button
              type="submit"
              className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-medium py-1 px-3 rounded-md transition duration-300 text-sm"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => {
                setIsEditing(false);
                setErrorMessage('');
              }}
              className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-medium py-1 px-3 rounded-md transition duration-300 text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="flex items-start">
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={handleToggleComplete}
              className="mt-1 h-5 w-5 text-blue-500 rounded focus:ring-blue-400"
            />
            <div className="ml-3 flex-1">
              <h3 className={`font-medium ${todo.completed ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                {todo.title}
              </h3>
              {todo.description && (
                <p className={`mt-1 text-sm ${todo.completed ? 'line-through text-gray-400' : 'text-gray-600'}`}>
                  {todo.description}
                </p>
              )}
              <div className="mt-2 text-xs text-gray-500">
                Created: {new Date(todo.created_at).toLocaleString()}
                {todo.updated_at && todo.updated_at !== todo.created_at && (
                  <>
                    <br />
                    Updated: {new Date(todo.updated_at).toLocaleString()}
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="mt-3 flex space-x-2">
            <button
              onClick={() => setIsEditing(true)}
              className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white font-medium py-1 px-3 rounded-md transition duration-300 text-sm"
            >
              Edit
            </button>
            <button
              onClick={handleDelete}
              className="flex-1 bg-red-500 hover:bg-red-600 text-white font-medium py-1 px-3 rounded-md transition duration-300 text-sm"
            >
              Delete
            </button>
          </div>
        </>
      )}
    </div>
  );
}
