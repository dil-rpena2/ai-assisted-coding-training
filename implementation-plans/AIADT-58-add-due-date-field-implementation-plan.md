# Implementation Plan: Add Due Date Field to Todos (AIADT-58)

## Context

**Jira Ticket**: [AIADT-58](https://diligentbrands.atlassian.net/browse/AIADT-58)

**Business Value**: Allow users to set and view deadlines for tasks, enabling better prioritization and time-management.

**Original Request**: Add Due Date field to todos

**Scope**:

- **In Scope**: Extend Todo data model with optional due date, UI changes (date picker in create/edit modal, display in list), basic validation, unit tests
- **Out of Scope**: Reminder notifications, calendar sync, automatic sorting, API/backend persistence (future work)

**Technical Context**:

- React + TypeScript todo application
- Using Material-UI components
- Current persistence: in-memory (session storage planned but not yet implemented)
- Testing: Vitest with React Testing Library

**Dependencies**:

- @mui/x-date-pickers (Material-UI date picker components)
- @date-io/date-fns (date adapter for date-fns)
- date-fns (date utility library)

**Key Files Affected**:

- `src/types/Todo.ts`
- `src/contexts/TodoContext.tsx`
- `src/components/TodoModal/TodoModal.tsx`
- `src/components/TodoList/TodoItem.tsx`
- Tests in `src/__tests__`

## Task List

### Task 1: Install Required Dependencies

**Status**: TODO
**Depends On**: None
**Description**:
Install the required npm packages for date handling and date picker UI components:

- @mui/x-date-pickers for Material-UI date picker components
- @date-io/date-fns for date adapter integration with date-fns
- date-fns for date utility functions

**Code Snippets**:

```bash
npm install @mui/x-date-pickers @date-io/date-fns date-fns
```

**Verification**:

- All packages are listed in package.json dependencies
- npm install runs without errors
- Application builds successfully after installation

### Task 2: Update Todo Type Definition

**Status**: TODO
**Depends On**: [1]
**Description**:
Add optional `dueDate` field to the Todo interface as an ISO 8601 string format to ensure consistent date handling and timezone compatibility.

**Code Snippets**:

```typescript
// src/types/Todo.ts
export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
  dueDate?: string; // ISO 8601 format (optional)
}
```

**Verification**:

- Todo interface includes optional dueDate field
- TypeScript compilation passes without errors
- Existing todo objects remain compatible (dueDate is optional)

### Task 3: Setup Date Provider in Main App

**Status**: TODO
**Depends On**: [1]
**Description**:
Wrap the application with LocalizationProvider from @mui/x-date-pickers to enable date picker functionality throughout the app.

**Code Snippets**:

```typescript
// src/main.tsx
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

// Wrap App with LocalizationProvider
<LocalizationProvider dateAdapter={AdapterDateFns}>
  <App />
</LocalizationProvider>
```

**Verification**:

- LocalizationProvider wraps the main App component
- Date picker components can be used anywhere in the application
- Application renders without errors

### Task 4: Update TodoContext for Due Date Support

**Status**: TODO
**Depends On**: [2]
**Description**:
Modify the TodoContext to handle due dates in addTodo and editTodo functions. Update function signatures and implementation to accept and process optional due date parameter.

**Code Snippets**:

```typescript
// src/contexts/TodoContext.tsx
const addTodo = (text: string, dueDate?: string) => {
  const newTodo: Todo = {
    id: Date.now().toString(),
    text,
    completed: false,
    createdAt: new Date().toISOString(),
    dueDate: dueDate || undefined,
  };
  setTodos([...todos, newTodo]);
};

const editTodo = (id: string, text: string, dueDate?: string) => {
  setTodos(
    todos.map(todo => (todo.id === id ? { ...todo, text, dueDate: dueDate || undefined } : todo))
  );
};
```

**Verification**:

- addTodo function accepts optional dueDate parameter
- editTodo function accepts optional dueDate parameter
- Functions properly handle undefined/missing due dates
- Context functions maintain backward compatibility

### Task 5: Add Date Picker to TodoModal

**Status**: TODO
**Depends On**: [3, 4]
**Description**:
Integrate Material-UI DatePicker into the TodoModal component for creating and editing todos. Include form state management for the due date field and proper validation.

**Code Snippets**:

```typescript
// src/components/TodoModal/TodoModal.tsx
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { format } from 'date-fns';

const [dueDate, setDueDate] = useState<Date | null>(
  todo?.dueDate ? new Date(todo.dueDate) : null
);

// In form submission
const handleSubmit = () => {
  const dueDateString = dueDate ? dueDate.toISOString() : undefined;

  if (todo) {
    editTodo(todo.id, text, dueDateString);
  } else {
    addTodo(text, dueDateString);
  }
};

// In JSX
<DatePicker
  label="Due Date (Optional)"
  value={dueDate}
  onChange={(newValue) => setDueDate(newValue)}
  slotProps={{
    textField: {
      fullWidth: true,
      margin: 'normal',
      error: false, // Add validation as needed
    }
  }}
/>
```

**Verification**:

- Date picker appears in both create and edit modes
- Date picker shows existing due date when editing
- Date picker allows clearing the due date (set to null)
- Form properly handles date picker value changes
- Date validation prevents obviously invalid dates

### Task 6: Display Due Date in TodoItem

**Status**: TODO
**Depends On**: [2]
**Description**:
Update TodoItem component to display due date information when present. Include formatting using date-fns and optional visual differentiation for overdue items.

**Code Snippets**:

```typescript
// src/components/TodoList/TodoItem.tsx
import { format, isPast, startOfDay } from 'date-fns';

const formatDueDate = (dueDate: string) => {
  const date = new Date(dueDate);
  return format(date, 'PP'); // e.g., "Jan 1, 2024"
};

const isOverdue = (dueDate: string) => {
  const date = new Date(dueDate);
  return isPast(startOfDay(date));
};

// In JSX
{todo.dueDate && (
  <Box sx={{
    mt: 1,
    color: isOverdue(todo.dueDate) ? 'error.main' : 'text.secondary',
    fontSize: '0.875rem'
  }}>
    Due: {formatDueDate(todo.dueDate)}
    {isOverdue(todo.dueDate) && (
      <Chip
        label="Overdue"
        color="error"
        size="small"
        sx={{ ml: 1 }}
      />
    )}
  </Box>
)}
```

**Verification**:

- Due date displays correctly in todo items when present
- Due date uses human-readable format (e.g., "Jan 1, 2024")
- Overdue items are visually differentiated (red text/badge)
- Todos without due dates display normally
- Date formatting handles different locales correctly

### Task 7: Add Input Validation and Error Handling

**Status**: TODO
**Depends On**: [5]
**Description**:
Implement validation for date input to prevent submission of invalid dates and provide appropriate error messages to users.

**Code Snippets**:

```typescript
// src/components/TodoModal/TodoModal.tsx
const [dateError, setDateError] = useState<string | null>(null);

const validateDate = (date: Date | null) => {
  if (!date) return null;

  // Check for obviously invalid dates
  if (isNaN(date.getTime())) {
    return 'Invalid date format';
  }

  // Optional: prevent dates too far in the past
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

  if (date < oneYearAgo) {
    return 'Due date cannot be more than a year in the past';
  }

  return null;
};

// In DatePicker onChange
const handleDateChange = (newValue: Date | null) => {
  setDueDate(newValue);
  setDateError(validateDate(newValue));
};
```

**Verification**:

- Form prevents submission when date validation fails
- Clear error messages display for invalid dates
- Validation handles edge cases (leap years, invalid day/month combinations)
- Error messages disappear when valid date is entered

### Task 8: Update Unit Tests for Due Date Feature

**Status**: TODO
**Depends On**: [4, 5, 6]
**Description**:
Update existing unit tests and add new test cases to cover due date functionality across TodoContext, TodoModal, and TodoItem components.

**Code Snippets**:

```typescript
// src/__tests__/TodoContext.test.tsx
describe('TodoContext with due dates', () => {
  test('addTodo with due date', () => {
    const { result } = renderHook(() => useTodo(), { wrapper });

    act(() => {
      result.current.addTodo('Test todo', '2024-12-31T00:00:00.000Z');
    });

    expect(result.current.todos[0].dueDate).toBe('2024-12-31T00:00:00.000Z');
  });

  test('addTodo without due date', () => {
    const { result } = renderHook(() => useTodo(), { wrapper });

    act(() => {
      result.current.addTodo('Test todo');
    });

    expect(result.current.todos[0].dueDate).toBeUndefined();
  });
});

// src/__tests__/TodoItem.test.tsx
describe('TodoItem due date display', () => {
  test('displays due date when present', () => {
    const todo = {
      id: '1',
      text: 'Test todo',
      completed: false,
      createdAt: '2024-01-01T00:00:00.000Z',
      dueDate: '2024-12-31T00:00:00.000Z'
    };

    render(<TodoItem todo={todo} />);
    expect(screen.getByText(/Due: Dec 31, 2024/)).toBeInTheDocument();
  });

  test('shows overdue badge for past due dates', () => {
    const todo = {
      id: '1',
      text: 'Test todo',
      completed: false,
      createdAt: '2024-01-01T00:00:00.000Z',
      dueDate: '2020-01-01T00:00:00.000Z' // Past date
    };

    render(<TodoItem todo={todo} />);
    expect(screen.getByText('Overdue')).toBeInTheDocument();
  });
});
```

**Verification**:

- All existing tests continue to pass
- New tests cover due date functionality thoroughly
- Test coverage remains at or above existing baseline
- Tests cover both success and error scenarios
- Edge cases are properly tested (null dates, invalid dates, overdue scenarios)

### Task 9: Update Hook Integration

**Status**: TODO
**Depends On**: [4]
**Description**:
Ensure the useTodo hook properly exposes the updated context functions with due date support and maintains type safety.

**Code Snippets**:

```typescript
// src/hooks/useTodo.tsx
import { TodoContextType } from '../contexts/TodoContextType';

// Verify hook returns updated function signatures
export const useTodo = (): TodoContextType => {
  // Return context with updated addTodo and editTodo signatures
  return useContext(TodoContext);
};
```

**Verification**:

- useTodo hook exposes functions with correct due date parameters
- TypeScript compilation passes without type errors
- Hook maintains backward compatibility
- Components can successfully call updated functions through hook

### Task 10: Final Integration Testing and Verification

**Status**: TODO
**Depends On**: [5, 6, 7, 8, 9]
**Description**:
Perform comprehensive end-to-end testing to ensure all due date functionality works correctly together and meets acceptance criteria.

**Verification**:

- User can optionally pick a due date when creating a todo ✓
- Existing todos without due date remain unaffected ✓
- Editing a todo shows current due date and allows change or removal ✓
- Due date shows in todo item list ✓
- Validation prevents submission of clearly invalid dates ✓
- All unit tests pass and coverage ≥ existing baseline ✓
- No console errors during normal usage ✓
- Application performance remains acceptable ✓
- UI remains responsive on both desktop and mobile viewports ✓

## Execution Guide

1. Pick the next task that is not in progress and has all dependencies marked as DONE.
   If multiple tasks are eligible, pick the first one in the list.

2. Execute the selected task:
   a. Set status to IN-PROGRESS
   b. Follow the task description and code snippets
   c. Complete verification steps
   d. Set status to DONE when verified successfully

3. Continue to the next eligible task until all tasks are completed.

## Risk Mitigation

**Potential Risks**:

- Date picker library compatibility issues
- Timezone handling complexity
- Performance impact of date operations
- Backward compatibility with existing todos

**Mitigation Strategies**:

- Use well-established MUI date picker with proper adapters
- Store dates in ISO format for consistency
- Use efficient date-fns operations, avoid heavy computations in render
- Make dueDate optional to maintain backward compatibility

## Definition of Done

- All acceptance criteria from AIADT-58 are met
- Code follows existing project patterns and conventions
- Unit tests pass with coverage ≥ existing baseline
- No TypeScript compilation errors
- No console errors during normal application usage
- Feature works correctly on both desktop and mobile viewports
- Code is properly documented with comments where necessary
