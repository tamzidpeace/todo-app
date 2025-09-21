import pool from './config';

export interface Todo {
 id?: number;
  title: string;
  description?: string;
  completed: boolean;
  created_at?: Date;
  updated_at?: Date;
}

// Get all todos with optimized query
export async function getTodos(): Promise<Todo[]> {
  const client = await pool.connect();
  try {
    const result = await client.query('SELECT id, title, description, completed, created_at, updated_at FROM todos ORDER BY created_at DESC LIMIT 100');
    return result.rows;
  } catch (error) {
    console.error('Error fetching todos:', error);
    throw new Error('Failed to fetch todos');
  } finally {
    client.release();
  }
}

// Get a todo by ID with optimized query
export async function getTodoById(id: number): Promise<Todo | null> {
  if (isNaN(id) || id <= 0) {
    throw new Error('Invalid todo ID');
  }

  const client = await pool.connect();
  try {
    const result = await client.query('SELECT id, title, description, completed, created_at, updated_at FROM todos WHERE id = $1', [id]);
    return result.rows.length > 0 ? result.rows[0] : null;
  } catch (error) {
    console.error(`Error fetching todo with id ${id}:`, error);
    throw new Error('Failed to fetch todo');
  } finally {
    client.release();
  }
}

// Create a new todo
export async function createTodo(todo: Omit<Todo, 'id' | 'created_at' | 'updated_at'>): Promise<Todo> {
  // Validate input
  if (!todo.title || todo.title.trim().length === 0) {
    throw new Error('Title is required');
  }

  if (todo.title.length > 255) {
    throw new Error('Title must be less than 255 characters');
  }

  const client = await pool.connect();
  try {
    const result = await client.query(
      'INSERT INTO todos (title, description, completed) VALUES ($1, $2, $3) RETURNING id, title, description, completed, created_at, updated_at',
      [todo.title, todo.description, todo.completed]
    );
    return result.rows[0];
 } catch (error) {
    console.error('Error creating todo:', error);
    throw new Error('Failed to create todo');
  } finally {
    client.release();
  }
}

// Update a todo
export async function updateTodo(id: number, todo: Partial<Omit<Todo, 'id' | 'created_at' | 'updated_at'>>): Promise<Todo | null> {
  if (isNaN(id) || id <= 0) {
    throw new Error('Invalid todo ID');
  }

  // Validate input if title is provided
  if (todo.title !== undefined && todo.title !== null) {
    if (todo.title.trim().length === 0) {
      throw new Error('Title cannot be empty');
    }

    if (todo.title.length > 255) {
      throw new Error('Title must be less than 255 characters');
    }
  }

  const client = await pool.connect();
  try {
    const fields = [];
    const values = [];
    let index = 1;
    
    if (todo.title !== undefined) {
      fields.push(`title = $${index++}`);
      values.push(todo.title);
    }
    
    if (todo.description !== undefined) {
      fields.push(`description = $${index++}`);
      values.push(todo.description);
    }
    
    if (todo.completed !== undefined) {
      fields.push(`completed = $${index++}`);
      values.push(todo.completed);
    }
    
    if (fields.length === 0) {
      return await getTodoById(id);
    }
    
    values.push(id);
    const result = await client.query(
      `UPDATE todos SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = $${index} RETURNING id, title, description, completed, created_at, updated_at`,
      values
    );
    
    return result.rows.length > 0 ? result.rows[0] : null;
  } catch (error) {
    console.error(`Error updating todo with id ${id}:`, error);
    throw new Error('Failed to update todo');
  } finally {
    client.release();
  }
}

// Delete a todo
export async function deleteTodo(id: number): Promise<boolean> {
  if (isNaN(id) || id <= 0) {
    throw new Error('Invalid todo ID');
  }

  const client = await pool.connect();
  try {
    const result = await client.query('DELETE FROM todos WHERE id = $1', [id]);
    return result.rowCount > 0;
  } catch (error) {
    console.error(`Error deleting todo with id ${id}:`, error);
    throw new Error('Failed to delete todo');
  } finally {
    client.release();
  }
}
