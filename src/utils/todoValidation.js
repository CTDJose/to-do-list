export const TODO_TITLE_MAX_LENGTH = 100;

export function getTodoTitleError(title) {
  if (typeof title !== "string" || !title.trim()) {
    return "Todo title is required.";
  }

  if (title.trim().length > TODO_TITLE_MAX_LENGTH) {
    return `Todo title cannot exceed ${TODO_TITLE_MAX_LENGTH} characters.`;
  }

  return "";
}

export function isValidTodoTitle(title) {
  return getTodoTitleError(title) === "";
}
