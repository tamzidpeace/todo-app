-- Add index on title for faster search
CREATE INDEX IF NOT EXISTS idx_todos_title ON todos (title);

-- Add index on created_at for sorting
CREATE INDEX IF NOT EXISTS idx_todos_created_at ON todos (created_at);

-- Add composite index for common query patterns
CREATE INDEX IF NOT EXISTS idx_todos_completed_created_at ON todos (completed, created_at);
