//TodoListItem.jsx
import { useState } from 'react';
import TextInputWithLabel from '../../../shared/TextInputWithLabel.jsx';
import {
  isValidTodoTitle,
} from '../../../utils/todoValidation';
import styles from '../../../Checkbox.module.css';

function TodoListItem({
  todo,
  onCompleteTodo,
  onUpdateTodo,
  onDeleteTodo,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [workingTitle, setWorkingTitle] = useState(todo.title);
  const [error, setError] = useState('');

  function handleUpdate(event) {
    event.preventDefault();

    if (!isEditing) {
      return;
    }

    if (!isValidTodoTitle(workingTitle)) {
      setError(
        !workingTitle.trim()
          ? 'Todo title is required.'
          : 'Todo title cannot exceed 100 characters.'
      );
      return;
    }

    onUpdateTodo({
      ...todo,
      title: workingTitle.trim(),
    });

    setIsEditing(false);
    setError('');
  }

  function handleCancel() {
    setWorkingTitle(todo.title);
    setError('');
    setIsEditing(false);
  }

  function handleEdit(event) {
    const newTitle = event.target.value;

    setWorkingTitle(newTitle);

    if (error) {
      setError(
        !newTitle.trim()
          ? 'Todo title is required.'
          : newTitle.trim().length > 100
            ? 'Todo title cannot exceed 100 characters.'
            : ''
      );
    }
  }

  function startEditing() {
    setWorkingTitle(todo.title);
    setError('');
    setIsEditing(true);
  }

  return (
    <li>
      <form onSubmit={handleUpdate}>
        {isEditing ? (
          <>
            <TextInputWithLabel
              ref={undefined}
              elementId={`editTodo-${todo.id}`}
              labelText="Todo"
              value={workingTitle}
              onChange={handleEdit}
              maxLength={100}
            />

            {error && (
              <p role="alert" style={{ color: 'red' }}>
                {error}
              </p>
            )}

           <button
            type="button"
            className="btn btn-secondary"
            onClick={handleCancel}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={!isValidTodoTitle(workingTitle)}
          >
            Update
          </button>

          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onDeleteTodo(todo.id)}
          >
            Delete
          </button>
          </>
        ) : (
          <div className={styles.todoNCheckboxformat}>
            <label>
              <input
                type="checkbox"
                id={`checkbox${todo.id}`}
                checked={todo.isCompleted}
                onChange={() => onCompleteTodo(todo.id)}
              />
            </label>

            <span
              role="button"
              tabIndex={0}
              onClick={startEditing}
              onKeyDown={(event) => {
                if (
                  event.key === 'Enter' ||
                  event.key === ' '
                ) {
                  event.preventDefault();
                  startEditing();
                }
              }}
            >
              {todo.title}
            </span>
          </div>
        )}
      </form>
    </li>
  );
}

export default TodoListItem;
