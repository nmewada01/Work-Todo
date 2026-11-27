import { reducer } from "./reducer";
import {
  GET_TAG_FAILURE,
  GET_TAG_SUCCESS,
  GET_TASKS_FAILURE,
  GET_TASKS_SUCCESS,
  CREATE_TASKS_SUCCESS,
  ADD_TAG_SUCCESS,
  DELETE_TASK_SUCCESS,
  GET_ARCHIVED_TASKS_FAILURE,
  GET_ARCHIVED_TASKS_SUCCESS,
  GET_ARCHIVED_TASKS_REQUEST,
  MOVE_TASK_FAILURE,
  MOVE_TASK_REQUEST,
  MOVE_TASK_SUCCESS,
  RESET_APP_STATE,
  UPDATE_TASK_SUCCESS,
  SET_TASK_ARCHIVED_SUCCESS,
} from "./actionTypes";

test("marks an empty task response as fetched", () => {
  const state = reducer(undefined, {
    type: GET_TASKS_SUCCESS,
    payload: [],
  });

  expect(state).toMatchObject({
    tasks: [],
    hasFetchedTasks: true,
    isLoading: false,
    isError: false,
  });
});

test("marks a failed task request as fetched", () => {
  const state = reducer(undefined, { type: GET_TASKS_FAILURE });

  expect(state).toMatchObject({
    hasFetchedTasks: true,
    isLoading: false,
    isError: true,
  });
});

test("marks empty and failed tag requests as fetched", () => {
  const emptyTags = reducer(undefined, {
    type: GET_TAG_SUCCESS,
    payload: [],
  });
  const failedTags = reducer(undefined, { type: GET_TAG_FAILURE });

  expect(emptyTags.hasFetchedTags).toBe(true);
  expect(failedTags.hasFetchedTags).toBe(true);
});

test("deduplicates loaded and newly added tags without regard to case", () => {
  const loadedTags = reducer(undefined, {
    type: GET_TAG_SUCCESS,
    payload: [
      { id: "personal", tag: "Personal" },
      { id: "duplicate-personal", tag: "personal" },
      { id: "health", tag: "Health" },
    ],
  });
  const withDuplicate = reducer(loadedTags, {
    type: ADD_TAG_SUCCESS,
    payload: { id: "another-personal", tag: "PERSONAL" },
  });

  expect(loadedTags.tags).toEqual([
    { id: "personal", tag: "Personal" },
    { id: "health", tag: "Health" },
  ]);
  expect(withDuplicate.tags).toEqual(loadedTags.tags);
});

test("clears task data and fetch state on logout", () => {
  const state = reducer(
    {
      tasks: [{ id: 1 }],
      tags: [{ id: 1, tag: "Work" }],
      isLoading: false,
      isError: false,
      hasFetchedTasks: true,
      hasFetchedTags: true,
    },
    { type: RESET_APP_STATE }
  );

  expect(state).toMatchObject({
    tasks: [],
    tags: [],
    hasFetchedTasks: false,
    hasFetchedTags: false,
  });
});

test("updates a task status optimistically and rolls it back on failure", () => {
  const initialState = {
    tasks: [{ id: 7, task_status: "todo" }],
    tags: [],
    isLoading: false,
    isError: false,
    isMovingTask: false,
    hasFetchedTasks: true,
    hasFetchedTags: true,
  };
  const movingState = reducer(initialState, {
    type: MOVE_TASK_REQUEST,
    payload: { id: 7, task_status: "done" },
  });
  const failedState = reducer(movingState, {
    type: MOVE_TASK_FAILURE,
    payload: { id: 7, previousStatus: "todo" },
  });

  expect(movingState.tasks[0].task_status).toBe("done");
  expect(movingState.isMovingTask).toBe(true);
  expect(failedState.tasks[0].task_status).toBe("todo");
  expect(failedState.isMovingTask).toBe(false);
});

test("keeps the moved task status when the API confirms the update", () => {
  const initialState = {
    tasks: [{ id: 7, task_status: "todo" }],
    tags: [],
    isLoading: false,
    isError: false,
    isMovingTask: true,
    hasFetchedTasks: true,
    hasFetchedTags: true,
  };
  const state = reducer(initialState, {
    type: MOVE_TASK_SUCCESS,
    payload: { id: 7, task_status: "in-progress" },
  });

  expect(state.tasks[0].task_status).toBe("in-progress");
  expect(state.isMovingTask).toBe(false);
});

test("applies task detail updates and removes deleted tasks by string id", () => {
  const initialState = {
    tasks: [
      { id: "mongo-id", title: "Before", task_status: "todo" },
      { id: "other-id", title: "Unchanged", task_status: "done" },
    ],
    archivedTasks: [{ id: "old-archive", title: "Old archive" }],
    tags: [],
    isLoading: false,
    isError: false,
    hasFetchedTasks: true,
    hasFetchedTags: true,
  };
  const updatedState = reducer(initialState, {
    type: UPDATE_TASK_SUCCESS,
    payload: { id: "mongo-id", title: "After", task_status: "in-progress" },
  });
  const deletedState = reducer(updatedState, {
    type: DELETE_TASK_SUCCESS,
    payload: { id: "mongo-id" },
  });

  expect(updatedState.tasks[0]).toMatchObject({
    title: "After",
    task_status: "in-progress",
  });
  expect(deletedState.tasks).toEqual([
    { id: "other-id", title: "Unchanged", task_status: "done" },
  ]);
  expect(deletedState.archivedTasks).toEqual([
    { id: "old-archive", title: "Old archive" },
  ]);

  const deletedArchivedTask = reducer(
    {
      ...deletedState,
      archivedTasks: [{ id: "archive-id", title: "Archived task" }],
    },
    { type: DELETE_TASK_SUCCESS, payload: { id: "archive-id" } }
  );
  expect(deletedArchivedTask.archivedTasks).toEqual([]);
});

test("adds newly created tasks and custom tags to the current board state", () => {
  const task = { id: "new-task", title: "Plan the week", tags: ["Personal"] };
  const tag = { id: "new-tag", tag: "Health", isDefault: false };
  const withTask = reducer(undefined, {
    type: CREATE_TASKS_SUCCESS,
    payload: task,
  });
  const withTag = reducer(withTask, {
    type: ADD_TAG_SUCCESS,
    payload: tag,
  });

  expect(withTag.tasks).toEqual([task]);
  expect(withTag.tags).toEqual([tag]);
});

test("moves tasks between active and archived state and tracks archive loading", () => {
  const task = { id: "task-id", title: "Plan the week", isArchived: false };
  const initialState = reducer(undefined, {
    type: GET_TASKS_SUCCESS,
    payload: [task],
  });
  const archivedState = reducer(initialState, {
    type: SET_TASK_ARCHIVED_SUCCESS,
    payload: { ...task, isArchived: true },
  });
  const loadingState = reducer(archivedState, {
    type: GET_ARCHIVED_TASKS_REQUEST,
  });
  const fetchedState = reducer(loadingState, {
    type: GET_ARCHIVED_TASKS_SUCCESS,
    payload: [{ ...task, isArchived: true }],
  });
  const failedState = reducer(fetchedState, {
    type: GET_ARCHIVED_TASKS_FAILURE,
  });
  const restoredState = reducer(failedState, {
    type: SET_TASK_ARCHIVED_SUCCESS,
    payload: { ...task, isArchived: false },
  });

  expect(archivedState.tasks).toEqual([]);
  expect(archivedState.archivedTasks).toEqual([{ ...task, isArchived: true }]);
  expect(fetchedState.isLoadingArchivedTasks).toBe(false);
  expect(failedState.isArchivedTasksError).toBe(true);
  expect(restoredState.archivedTasks).toEqual([]);
  expect(restoredState.tasks).toEqual([{ ...task, isArchived: false }]);
});
