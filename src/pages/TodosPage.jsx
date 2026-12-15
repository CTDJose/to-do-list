//TodosPage.jsx
import { useSearchParams } from 'react-router';

import { useReducer, useEffect, useCallback, useState } from 'react';

import TodoList from '../features/Todos/TodoList/TodoList.jsx';
import TodoForm from '../features/Todos/TodoForm.jsx';
import SortBy from '../shared/SortBy.jsx';
import StatusFilter from '../shared/StatusFilter';
import useDebounce from '../utils/useDebounce.js';
import FilterInput from '../shared/FilterInput.jsx';

import {
  todoReducer,
  initialTodoState,
  TODO_ACTIONS,
} from '../reducers/todoReducer';

import { useAuth } from '../contexts/AuthContext.jsx';
import { isValidTodoTitle } from '../utils/todoValidation';

import styles from '../Filters.module.css';

const MAX_PAGE_SIZE = 100;
const MAX_FILTER_LENGTH = 100;

const VALID_STATUSES = ['all', 'active', 'completed'];

function TodosPage() {
  const { token } = useAuth();

  const [searchParams, setSearchParams] = useSearchParams();

  const [state, dispatch] = useReducer(
    todoReducer,
    initialTodoState
  );

  const [hasNextPage, setHasNextPage] = useState(false);

  // Validate URL parameters.
  const rawStatus = searchParams.get('status') || 'all';

  const statusFilter = VALID_STATUSES.includes(rawStatus)
    ? rawStatus
    : 'all';

  const rawPage = searchParams.get('page') ?? '0';
  const rawLimit = searchParams.get('limit') ?? '99';

  const pageValue = Number(rawPage);
  const limitValue = Number(rawLimit);

  const page =
    /^\d+$/.test(rawPage) &&
    Number.isSafeInteger(pageValue)
      ? pageValue
      : 0;

  const limit =
    /^\d+$/.test(rawLimit) &&
    Number.isSafeInteger(limitValue) &&
    limitValue >= 1 &&
    limitValue <= MAX_PAGE_SIZE
      ? limitValue
      : 99;

  const {
    todoList,
    error,
    filterError,
    isTodoListLoading,
    sortBy,
    sortDirection,
    filterTerm,
    dataVersion,
  } = state;

  const debouncedFilterTerm = useDebounce(
    filterTerm,
    300
  );

  // Refresh Todo data after successful mutations.
  const invalidateCache = useCallback(() => {
    dispatch({
      type: TODO_ACTIONS.COMPLETE_TODO_SUCCESS,
    });
  }, []);

  // Handle search input.
  const handleFilterChange = (newTerm) => {
    if (typeof newTerm !== 'string') {
      return;
    }

    dispatch({
      type: TODO_ACTIONS.SET_FILTER,
      payload: {
        newTerm: newTerm.slice(0, MAX_FILTER_LENGTH),
      },
    });
  };

  // Fetch Todos.
  useEffect(() => {
    if (!token) {
      setHasNextPage(false);
      return;
    }

    let cancelled = false;

    async function fetchTodos() {
      dispatch({
        type: TODO_ACTIONS.FETCH_START,
      });

      try {
        const paramsObject = {
          page: String(page),
          limit: String(limit),
          sortBy,
          sortDirection,
        };

        if (debouncedFilterTerm.trim()) {
          paramsObject.find = debouncedFilterTerm.trim();
        }

        const params = new URLSearchParams(paramsObject);

        const response = await fetch(
          `/api/tasks?${params.toString()}`,
          {
            method: 'GET',
            headers: {
              'X-CSRF-TOKEN': token,
            },
            credentials: 'include',
          }
        );

        if (!response.ok) {
          throw new Error('Unable to load Todos.');
        }

        const data = await response.json();

        if (cancelled) return;

        setHasNextPage(
          data.pagination?.hasNext === true
        );

        dispatch({
          type: TODO_ACTIONS.FETCH_SUCCESS,
          payload: {
            tasks: data.tasks,
          },
        });

      } catch {
        if (cancelled) return;

        setHasNextPage(false);

        dispatch({
          type: TODO_ACTIONS.FETCH_ERROR,
          payload: {
            debouncedFilterTerm,
            sortBy,
            sortDirection,
            message: 'Unable to load your Todos. Please try again.',
          },
        });
      }
    }

    fetchTodos();

    return () => {
      cancelled = true;
    };

  }, [
    sortBy,
    sortDirection,
    token,
    debouncedFilterTerm,
    page,
    limit,
  ]);

  // Pagination.
  const handlePageChange = (nextPage) => {
    if (!Number.isSafeInteger(nextPage) || nextPage < 0) {
      return;
    }

    const nextParams = new URLSearchParams(searchParams);

    nextParams.set('page', String(nextPage));
    nextParams.set('limit', String(limit));

    setSearchParams(nextParams);
  };

  // Update Todo.
  async function updateTodo(editedTodo) {
    const originalTodo = todoList.find(
      (todo) => todo.id === editedTodo.id
    );

    if (
      !originalTodo ||
      !isValidTodoTitle(editedTodo.title) ||
      typeof editedTodo.isCompleted !== 'boolean'
    ) {
      dispatch({
        type: TODO_ACTIONS.UPDATE_TODO_ERROR,
        payload: {
          originalTodo: originalTodo || editedTodo,
          message: 'Please enter a valid Todo.',
        },
      });

      return;
    }

    dispatch({
      type: TODO_ACTIONS.UPDATE_TODO_START,
      payload: {
        editedTodo,
      },
    });

    try {
      const response = await fetch(
        `/api/tasks/${encodeURIComponent(editedTodo.id)}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': token,
          },
          credentials: 'include',
          body: JSON.stringify({
            title: editedTodo.title.trim(),
            isCompleted: editedTodo.isCompleted,
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Update failed');
      }

      dispatch({
        type: TODO_ACTIONS.UPDATE_TODO_SUCCESS,
      });

      invalidateCache();

    } catch {
      dispatch({
        type: TODO_ACTIONS.UPDATE_TODO_ERROR,
        payload: {
          originalTodo,
          message: 'Unable to update Todo. Please try again.',
        },
      });
    }
  }

  // Add Todo.
  async function addTodo(todoTitle) {
    if (!isValidTodoTitle(todoTitle)) {
      return;
    }

    if (!token) {
      dispatch({
        type: TODO_ACTIONS.ADD_TODO_ERROR,
        payload: {
          newTodo: {
            id: Date.now(),
          },
          message: 'Please log in again.',
        },
      });

      return;
    }

    const newTodo = {
      id: Date.now(),
      title: todoTitle.trim(),
      isCompleted: false,
    };

    dispatch({
      type: TODO_ACTIONS.ADD_TODO_START,
      payload: {
        newTodo,
      },
    });

    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': token,
        },
        credentials: 'include',
        body: JSON.stringify({
          title: newTodo.title,
          isCompleted: newTodo.isCompleted,
        }),
      });

      if (!response.ok) {
        throw new Error('Add failed');
      }

      const data = await response.json();

      dispatch({
        type: TODO_ACTIONS.ADD_TODO_SUCCESS,
        payload: {
          newTodo,
          data,
        },
      });

      invalidateCache();

    } catch {
      dispatch({
        type: TODO_ACTIONS.ADD_TODO_ERROR,
        payload: {
          newTodo,
          message: 'Unable to add Todo. Please try again.',
        },
      });
    }
  }

  // Complete Todo.
  
async function completeTodo(id) {
  const originalTodo = todoList.find(
    (todo) => todo.id === id
  );

  if (!originalTodo || !token) return;

  // Toggle the completion status.
  const updatedTodo = {
    ...originalTodo,
    isCompleted: !originalTodo.isCompleted,
  };

  dispatch({
    type: TODO_ACTIONS.UPDATE_TODO_START,
    payload: {
      editedTodo: updatedTodo,
    },
  });

  try {
    const response = await fetch(
      `/api/tasks/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': token,
        },
        credentials: 'include',
        body: JSON.stringify({
          isCompleted: updatedTodo.isCompleted,
        }),
      }
    );

    if (!response.ok) {
      throw new Error('Update failed');
    }

    dispatch({
      type: TODO_ACTIONS.UPDATE_TODO_SUCCESS,
    });

    invalidateCache();

  } catch {
    dispatch({
      type: TODO_ACTIONS.UPDATE_TODO_ERROR,
      payload: {
        originalTodo,
        message: 'Unable to update Todo. Please try again.',
      },
    });
  }
}


  // Delete Todo.
  async function deleteTodo(id) {
    const originalTodo = todoList.find(
      (todo) => todo.id === id
    );

    if (!originalTodo || !token) return;

    const originalIndex = todoList.findIndex(
      (todo) => todo.id === id
    );

    dispatch({
      type: TODO_ACTIONS.DELETE_TODO_START,
      payload: {
        id,
        originalIndex,
        originalTodo,
      },
    });

    try {
      const response = await fetch(
        `/api/tasks/${encodeURIComponent(id)}`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': token,
          },
          credentials: 'include',
        }
      );

      if (!response.ok) {
        throw new Error('Delete failed');
      }

      dispatch({
        type: TODO_ACTIONS.DELETE_TODO_SUCCESS,
      });

      invalidateCache();

    } catch {
      dispatch({
        type: TODO_ACTIONS.DELETE_TODO_ERROR,
        payload: {
          originalTodo,
          originalIndex,
          message: 'Unable to delete Todo. Please try again.',
        },
      });
    }
  }

  return (
    <>
      <div>

        {error && (
          <>
            <p role="alert">{error}</p>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() =>
                dispatch({
                  type: TODO_ACTIONS.CLEAR_ERROR,
                })
              }
            >
              Clear Error
            </button>
          </>
        )}

        {filterError && (
          <div>
            <p role="alert">{filterError}</p>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() =>
                dispatch({
                  type: TODO_ACTIONS.CLEAR_ERROR,
                })
              }
            >
              Clear Filter Error
            </button>

            <button
              type="button"
              className="btn btn-outline"
              onClick={() =>
                dispatch({
                  type: TODO_ACTIONS.RESET_FILTERS,
                })
              }
            >
              Reset Filters
            </button>
          </div>
        )}

        {isTodoListLoading && (
          <p role="status">Loading...</p>
        )}

        <div className={styles.filtersFormat}>

          <SortBy
            sortBy={sortBy}
            sortDirection={sortDirection}
            onSortByChange={(newSortBy) =>
              dispatch({
                type: TODO_ACTIONS.SET_SORT,
                payload: {
                  sortBy: newSortBy,
                  sortDirection,
                },
              })
            }
            onSortDirectionChange={(newSortDirection) =>
              dispatch({
                type: TODO_ACTIONS.SET_SORT,
                payload: {
                  sortDirection: newSortDirection,
                  sortBy,
                },
              })
            }
          />

          <StatusFilter />

          <FilterInput
            filterTerm={filterTerm}
            onFilterChange={handleFilterChange}
          />

        </div>

        <TodoForm onAddTodo={addTodo} />

        <TodoList
          todoList={todoList}
          onCompleteTodo={completeTodo}
          onUpdateTodo={updateTodo}
          dataVersion={dataVersion}
          statusFilter={statusFilter}
          onDeleteTodo={deleteTodo}
        />

      </div>

      <div>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => handlePageChange(page - 1)}
          disabled={page === 0 || isTodoListLoading}
        >
          Previous
        </button>

        <span> Page {page + 1} </span>

        <button
          type="button"
          className="btn btn-outline"
          onClick={() => handlePageChange(page + 1)}
          disabled={!hasNextPage || isTodoListLoading}
        >
          Next
        </button>
      </div>
    </>
  );
}

export default TodosPage;
