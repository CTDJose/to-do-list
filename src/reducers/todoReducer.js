export const TODO_ACTIONS = {
  // Fetch operations
  FETCH_START: 'FETCH_START',
  FETCH_SUCCESS: 'FETCH_SUCCESS',
  FETCH_ERROR: 'FETCH_ERROR',
  
  // Add todo operations
  ADD_TODO_START: 'ADD_TODO_START',
  ADD_TODO_SUCCESS: 'ADD_TODO_SUCCESS',
  ADD_TODO_ERROR: 'ADD_TODO_ERROR',
 
  COMPLETE_TODO_START: 'COMPLETE_TODO_START',
  COMPLETE_TODO_SUCCESS: 'COMPLETE_TODO_SUCCESS',
  COMPLETE_TODO_ERROR: 'COMPLETE_TODO_ERROR',


  UPDATE_TODO_START: 'UPDATE_TODO_START',
  UPDATE_TODO_SUCCESS: 'UPDATE_TODO_SUCCESS',
  UPDATE_TODO_ERROR: 'UPDATE_TODO_ERROR',

  DELETE_TODO_START: 'DELETE_TODO_START',
  DELETE_TODO_SUCCESS: 'DELETE_TODO_SUCCESS',
  DELETE_TODO_ERROR: 'DELETE_TODO_ERROR',

  SET_SORT: 'SET_SORT',
  SET_FILTER: 'SET_FILTER',
  CLEAR_ERROR: 'CLEAR_ERROR',
  RESET_FILTERS: 'RESET_FILTERS',

};

export const initialTodoState = {
  todoList: [],
  error: '',
  isTodoListLoading: false,
  sortBy: 'createdAt',
  sortDirection: 'desc',
  filterTerm: '',
  dataVersion: 0,
  filterError: '',
};

export function todoReducer(state, action) {
     
  switch (action.type) {
        case TODO_ACTIONS.FETCH_START:
            return {
        ...state,
        isTodoListLoading: true,
        error: '',
        filterError: '',
            };
        case TODO_ACTIONS.FETCH_SUCCESS:
        return {
        ...state,
        todoList:(action.payload.tasks),
        filterError: '',
        isTodoListLoading: false,
            };
        case TODO_ACTIONS.FETCH_ERROR:
            return {
        ...state,
        isTodoListLoading: false,
        filterError: action.payload.debouncedFilterTerm || action.payload.sortBy !== 'createdAt' || action.payload.sortDirection !== 'desc'
        ? action.payload.message
        : '',
        error: action.payload.debouncedFilterTerm || action.payload.sortBy !== 'createdAt' || action.payload.sortDirection !== 'desc'
        ? ''
        : action.payload.message
            };
        case TODO_ACTIONS.ADD_TODO_START:
        return {
        ...state,
        todoList: [action.payload.newTodo, ...state.todoList,]
            };
        case TODO_ACTIONS.ADD_TODO_SUCCESS:
        return {
        ...state,
        todoList: state.todoList.map((todo) => {
        return todo.id === action.payload.newTodo.id
                ? {...action.payload.data}
                : todo
        })
            };
        case TODO_ACTIONS.ADD_TODO_ERROR:
        return {
        ...state,
        todoList: state.todoList.filter(todo => todo.id !== action.payload.newTodo.id),
        error: action.payload.message,
            };
        case TODO_ACTIONS.COMPLETE_TODO_START:
        return {
        ...state,
        todoList: state.todoList.map((todo) => {
        return todo.id === action.payload.id
            ? {...todo, isCompleted: true}
            : todo
        })
            };
        case TODO_ACTIONS.COMPLETE_TODO_SUCCESS: 
        return {
        ...state,
        dataVersion: state.dataVersion + 1
            };
        case TODO_ACTIONS.COMPLETE_TODO_ERROR:
        return {
        ...state,
        todoList: state.todoList.map((todo) => {
            return todo.id === action.payload.originalTodo.id
            ?{...action.payload.originalTodo}
            :todo;
        }),
        error: action.payload.message,
            };
        case TODO_ACTIONS.UPDATE_TODO_START:
        return {
        ...state,
        todoList: state.todoList.map((todo) => {
            return todo.id === action.payload.editedTodo.id
                ? {...action.payload.editedTodo}
                :todo;
        })
            };
        case TODO_ACTIONS.UPDATE_TODO_SUCCESS:
        return {
        ...state,
         dataVersion: state.dataVersion + 1
            };
        case TODO_ACTIONS.UPDATE_TODO_ERROR:
        return {
        ...state,
        todoList: state.todoList.map((todo) => {
        return todo.id === action.payload.originalTodo.id
        ?{...action.payload.originalTodo}
        :todo;
        }),
        error: action.payload.message,
            };
        
            
        case TODO_ACTIONS.DELETE_TODO_START: {
        const originalIndex = state.todoList.findIndex(
        todo => todo.id === action.payload.id
        );

        return {
        ...state,
        
        todoList: state.todoList.filter((todo) => {
         return todo.id !== action.payload.id
            })
            }
        };

        case TODO_ACTIONS.DELETE_TODO_SUCCESS:
        return {
        ...state,
        dataVersion: state.dataVersion + 1
            };
        
        case TODO_ACTIONS.DELETE_TODO_ERROR: {
        const restoredList = [...state.todoList];

        restoredList.splice(action.payload.originalIndex, 0, action.payload.originalTodo);
        return {
        ...state,
        todoList: restoredList,
        error: action.payload.message,
        };
        }



        case TODO_ACTIONS.SET_SORT:
        return {
        ...state,
        sortBy: action.payload.sortBy,
        sortDirection: action.payload.sortDirection,
            };
        case TODO_ACTIONS.SET_FILTER:
        return {
        ...state,
        filterTerm: action.payload.newTerm,    
        }
        case TODO_ACTIONS.CLEAR_ERROR:
        return {
        ...state,
        error: '',
        filterError: '',    
        }
        case TODO_ACTIONS.RESET_FILTERS:
        return {
        ...state,
        filterTerm: '',
        sortBy: 'createdAt',
        sortDirection: 'desc',
        filterError: ''
        }
    default:
      throw new Error(`Unknown action type: ${action.type}`);
  }
}

