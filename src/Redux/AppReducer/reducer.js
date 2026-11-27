import * as types from "./actionTypes";

const initialState = {
  tasks: [],
  archivedTasks: [],
  tags: [],
  isLoading: false,
  isError: false,
  isLoadingArchivedTasks: false,
  isArchivedTasksError: false,
  isMovingTask: false,
  hasFetchedTasks: false,
  hasFetchedArchivedTasks: false,
  hasFetchedTags: false,
};

const normalizeTagName = (tag) =>
  typeof tag === "string" ? tag.trim().toLowerCase() : "";

const uniqueTagsByName = (tags) => {
  const seen = new Set();
  return tags.filter((tag) => {
    const name = normalizeTagName(tag.tag);
    if (!name || seen.has(name)) {
      return false;
    }
    seen.add(name);
    return true;
  });
};

const reducer = (state = initialState, action) => {
  const { type, payload } = action;
  switch (type) {
    case types.GET_TASKS_REQUEST:
      return { ...state, isLoading: true, isError: false };

    case types.GET_TASKS_SUCCESS:
      return {
        ...state,
        isLoading: false,
        isError: false,
        hasFetchedTasks: true,
        tasks: payload,
      };

    case types.CREATE_TASKS_SUCCESS:
      return {
        ...state,
        tasks: [...state.tasks, payload],
      };

    case types.GET_TASKS_FAILURE:
      return {
        ...state,
        isLoading: false,
        isError: true,
        hasFetchedTasks: true,
      };

    case types.GET_ARCHIVED_TASKS_REQUEST:
      return {
        ...state,
        isLoadingArchivedTasks: true,
        isArchivedTasksError: false,
      };

    case types.GET_ARCHIVED_TASKS_SUCCESS:
      return {
        ...state,
        archivedTasks: payload,
        hasFetchedArchivedTasks: true,
        isLoadingArchivedTasks: false,
        isArchivedTasksError: false,
      };

    case types.GET_ARCHIVED_TASKS_FAILURE:
      return {
        ...state,
        hasFetchedArchivedTasks: true,
        isLoadingArchivedTasks: false,
        isArchivedTasksError: true,
      };

    case types.SET_TASK_ARCHIVED_SUCCESS:
      if (payload.isArchived) {
        return {
          ...state,
          tasks: state.tasks.filter(
            (task) => String(task.id) !== String(payload.id)
          ),
          archivedTasks: [
            ...state.archivedTasks.filter(
              (task) => String(task.id) !== String(payload.id)
            ),
            payload,
          ],
        };
      }
      return {
        ...state,
        archivedTasks: state.archivedTasks.filter(
          (task) => String(task.id) !== String(payload.id)
        ),
        tasks: [
          ...state.tasks.filter(
            (task) => String(task.id) !== String(payload.id)
          ),
          payload,
        ],
      };

    case types.GET_TAG_REQUEST:
      return { ...state };

    case types.GET_TAG_SUCCESS:
      return {
        ...state,
        hasFetchedTags: true,
        tags: uniqueTagsByName(payload),
      };

    case types.ADD_TAG_SUCCESS:
      return {
        ...state,
        tags: state.tags.some(
          (tag) =>
            tag.id === payload.id ||
            normalizeTagName(tag.tag) === normalizeTagName(payload.tag)
        )
          ? state.tags
          : [...state.tags, payload],
      };

    case types.GET_TAG_FAILURE:
      return { ...state, hasFetchedTags: true };

    case types.UPDATE_TASK_SUCCESS:
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          String(task.id) === String(payload.id) ? { ...task, ...payload } : task
        ),
        archivedTasks: state.archivedTasks.map((task) =>
          String(task.id) === String(payload.id) ? { ...task, ...payload } : task
        ),
      };

    case types.DELETE_TASK_SUCCESS:
      return {
        ...state,
        tasks: state.tasks.filter(
          (task) => String(task.id) !== String(payload.id)
        ),
        archivedTasks: state.archivedTasks.filter(
          (task) => String(task.id) !== String(payload.id)
        ),
      };

    case types.MOVE_TASK_REQUEST:
      return {
        ...state,
        isMovingTask: true,
        tasks: state.tasks.map((task) =>
          String(task.id) === String(payload.id)
            ? { ...task, task_status: payload.task_status }
            : task
        ),
      };

    case types.MOVE_TASK_SUCCESS:
      return {
        ...state,
        isMovingTask: false,
        tasks: state.tasks.map((task) =>
          String(task.id) === String(payload.id) ? { ...task, ...payload } : task
        ),
      };

    case types.MOVE_TASK_FAILURE:
      return {
        ...state,
        isMovingTask: false,
        tasks: state.tasks.map((task) =>
          String(task.id) === String(payload.id)
            ? { ...task, task_status: payload.previousStatus }
            : task
        ),
      };

    case types.RESET_APP_STATE:
      return initialState;

    default:
      return state;
  }
};

export { reducer };
