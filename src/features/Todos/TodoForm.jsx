//TodoForm.jsx
import { useRef, useState } from 'react';
import TextInputWithLabel from '../../shared/TextInputWithLabel.jsx';
import { isValidTodoTitle } from '../../utils/todoValidation';

function TodoForm({ onAddTodo }) {
  const inputRef = useRef(null);
  const [workingTodoTitle, setWorkingTodoTitle] = useState('');
  const [error, setError] = useState('');

  const handleAddTodo = (event) => {
    event.preventDefault();

    if (!isValidTodoTitle(workingTodoTitle)) {
      setError(
        !workingTodoTitle.trim()
          ? 'Todo title is required.'
          : 'Todo title cannot exceed 100 characters.'
      );
      return;
    }

    onAddTodo(workingTodoTitle.trim());

    setWorkingTodoTitle('');
    setError('');

    inputRef.current?.focus();
  };

  return (
    <form onSubmit={handleAddTodo}>
      <TextInputWithLabel
        ref={inputRef}
        value={workingTodoTitle}
        onChange={(event) => {
          setWorkingTodoTitle(event.target.value);
          setError('');
        }}
        elementId="todoTitle"
        labelText="Todo"
        maxLength={100}
      />

      {error && (
        <p role="alert" style={{ color: 'red' }}>
          {error}
        </p>
      )}

      <button
        type="submit"
        className="btn btn-primary"
        disabled={!isValidTodoTitle(workingTodoTitle)}
       >
        Add Todo
      </button>
    </form>
  );
}

export default TodoForm;
