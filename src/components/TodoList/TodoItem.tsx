import React from 'react';
import {
  ListItem,
  ListItemText,
  IconButton,
  Checkbox,
  Divider,
  Typography,
  Box,
  Chip,
} from '@mui/material';
import { format, isPast, startOfDay } from 'date-fns';
import type { Todo } from '../../types/Todo';
import { useTodo } from '../../hooks/useTodo';

interface TodoItemProps {
  todo: Todo;
  onEditClick: (todo: Todo) => void;
}

export const TodoItem: React.FC<TodoItemProps> = ({ todo, onEditClick }) => {
  const { toggleTodoCompletion, deleteTodo } = useTodo();

  const formatDueDate = (dueDate: string) => {
    const date = new Date(dueDate);
    return format(date, 'PP'); // e.g., "Jan 1, 2024"
  };

  const isOverdue = (dueDate: string) => {
    const date = new Date(dueDate);
    return isPast(startOfDay(date));
  };

  return (
    <>
      <ListItem
        sx={{
          bgcolor: 'background.paper',
          py: 1,
          borderLeft: todo.completed ? '4px solid green' : '4px solid transparent',
          '&:hover': {
            bgcolor: 'action.hover',
            cursor: 'pointer',
          },
        }}
        onClick={() => onEditClick(todo)}
        secondaryAction={
          <IconButton
            edge="end"
            aria-label="delete"
            onClick={e => {
              e.stopPropagation();
              deleteTodo(todo.id);
            }}
          >
            Delete
          </IconButton>
        }
      >
        <Checkbox
          edge="start"
          checked={todo.completed}
          onClick={e => {
            e.stopPropagation();
            toggleTodoCompletion(todo.id);
          }}
          color="primary"
          sx={{ mr: 1 }}
        />
        <ListItemText
          disableTypography
          primary={
            <Box>
              <Typography
                variant="body1"
                sx={{
                  textDecoration: todo.completed ? 'line-through' : 'none',
                  color: todo.completed ? 'text.secondary' : 'text.primary',
                  fontWeight: 500,
                }}
              >
                {todo.title}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: 'text.secondary',
                  textDecoration: todo.completed ? 'line-through' : 'none',
                }}
              >
                {todo.description}
              </Typography>
              {todo.dueDate && (
                <Box
                  sx={{
                    mt: 1,
                    color: isOverdue(todo.dueDate) ? 'error.main' : 'text.secondary',
                    fontSize: '0.875rem',
                  }}
                >
                  Due: {formatDueDate(todo.dueDate)}
                  {isOverdue(todo.dueDate) && (
                    <Chip
                      label="Overdue"
                      color="error"
                      size="small"
                      sx={{ ml: 1 }}
                      data-testid="overdue-chip"
                    />
                  )}
                </Box>
              )}
            </Box>
          }
        />
      </ListItem>
      <Divider />
    </>
  );
};
