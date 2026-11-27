import apiClient from "../../utils/apiClient";
import {
  getArchivedTasks,
  moveTaskToStatus,
  setTaskArchived,
  updateTasks,
} from "./action";
import {
  GET_ARCHIVED_TASKS_SUCCESS,
  SET_TASK_ARCHIVED_FAILURE,
  SET_TASK_ARCHIVED_SUCCESS,
  MOVE_TASK_FAILURE,
  MOVE_TASK_REQUEST,
  MOVE_TASK_SUCCESS,
  UPDATE_TASK_SUCCESS,
} from "./actionTypes";

jest.mock("../../utils/apiClient", () => ({
  __esModule: true,
  default: { get: jest.fn(), patch: jest.fn(), post: jest.fn() },
}));

const getState = () => ({
  AppReducer: {
    tasks: [{ id: 7, task_status: "todo" }],
  },
});

beforeEach(() => {
  jest.clearAllMocks();
});

test("persists a task status change through the existing task API", async () => {
  apiClient.patch.mockResolvedValue({
    data: { id: 7, task_status: "done" },
  });
  const dispatch = jest.fn();

  const result = await moveTaskToStatus(7, "done")(dispatch, getState);

  expect(result).toBe(true);
  expect(apiClient.patch).toHaveBeenCalledWith(
    expect.stringMatching(/\/tasks\/7$/),
    { task_status: "done" }
  );
  expect(dispatch).toHaveBeenNthCalledWith(1, {
    type: MOVE_TASK_REQUEST,
    payload: { id: 7, task_status: "done" },
  });
  expect(dispatch).toHaveBeenNthCalledWith(2, {
    type: MOVE_TASK_SUCCESS,
    payload: { id: 7, task_status: "done" },
  });
});

test("returns failure and dispatches rollback metadata when the API rejects", async () => {
  apiClient.patch.mockRejectedValue(new Error("API unavailable"));
  const dispatch = jest.fn();

  const result = await moveTaskToStatus(7, "done")(dispatch, getState);

  expect(result).toBe(false);
  expect(dispatch).toHaveBeenNthCalledWith(
    2,
    expect.objectContaining({
      type: MOVE_TASK_FAILURE,
      payload: expect.objectContaining({
        id: 7,
        previousStatus: "todo",
      }),
    })
  );
});

test("persists inline subtask changes and dispatches the updated task", async () => {
  const updatedTask = {
    id: "mongo-task-id",
    subTasks: [{ subTaskTitle: "Send update", status: true }],
  };
  apiClient.patch.mockResolvedValue({ data: updatedTask });
  const dispatch = jest.fn();

  const result = await updateTasks("mongo-task-id", {
    subTasks: updatedTask.subTasks,
  })(dispatch);

  expect(result).toBe(UPDATE_TASK_SUCCESS);
  expect(apiClient.patch).toHaveBeenCalledWith(
    "/tasks/mongo-task-id",
    { subTasks: updatedTask.subTasks }
  );
  expect(dispatch).toHaveBeenCalledWith({
    type: UPDATE_TASK_SUCCESS,
    payload: updatedTask,
  });
});

test("loads archived tasks from the authenticated task API", async () => {
  const archivedTask = { id: "archived-id", isArchived: true };
  apiClient.get.mockResolvedValue({ data: [archivedTask] });
  const dispatch = jest.fn();

  await getArchivedTasks()(dispatch);

  expect(apiClient.get).toHaveBeenCalledWith("/tasks?archived=true");
  expect(dispatch).toHaveBeenCalledWith({
    type: GET_ARCHIVED_TASKS_SUCCESS,
    payload: [archivedTask],
  });
});

test("archives or restores a task and reports API failures", async () => {
  const archivedTask = { id: "task-id", isArchived: true };
  apiClient.patch.mockResolvedValue({ data: archivedTask });
  const dispatch = jest.fn();

  await expect(setTaskArchived("task-id", true)(dispatch)).resolves.toBe(true);
  expect(apiClient.patch).toHaveBeenCalledWith("/tasks/task-id", {
    isArchived: true,
  });
  expect(dispatch).toHaveBeenLastCalledWith({
    type: SET_TASK_ARCHIVED_SUCCESS,
    payload: archivedTask,
  });

  apiClient.patch.mockRejectedValueOnce(new Error("API unavailable"));
  await expect(setTaskArchived("task-id", false)(dispatch)).resolves.toBe(false);
  expect(dispatch).toHaveBeenLastCalledWith(
    expect.objectContaining({ type: SET_TASK_ARCHIVED_FAILURE })
  );
});
