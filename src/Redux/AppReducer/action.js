import apiClient from "../../utils/apiClient";
import * as types from "./actionTypes";

const getTasks = () => (dispatch) => {
  dispatch({ type: types.GET_TASKS_REQUEST });
  return apiClient
    .get("/tasks")
    .then((r) => {
      dispatch({ type: types.GET_TASKS_SUCCESS, payload: r.data });
    })
    .catch((e) => {
      dispatch({ type: types.GET_TASKS_FAILURE, payload: e });
    });
};

const getArchivedTasks = () => (dispatch) => {
  dispatch({ type: types.GET_ARCHIVED_TASKS_REQUEST });
  return apiClient
    .get("/tasks?archived=true")
    .then((r) => {
      dispatch({ type: types.GET_ARCHIVED_TASKS_SUCCESS, payload: r.data });
    })
    .catch((e) => {
      dispatch({ type: types.GET_ARCHIVED_TASKS_FAILURE, payload: e });
    });
};

const createTask = (payload) => (dispatch) => {
  dispatch({ type: types.CREATE_TASKS_REQUEST });
  return apiClient
    .post("/tasks", payload)
    .then((r) => {
      dispatch({ type: types.CREATE_TASKS_SUCCESS, payload: r.data });
      return true;
    })
    .catch((e) => {
      dispatch({ type: types.CREATE_TASKS_FAILURE, payload: e });
      return false;
    });
};


const updateTasks = (id, payload) => (dispatch) => {
  dispatch({ type: types.UPDATE_TASK_REQUEST });

  return apiClient
    .patch(`/tasks/${id}`, payload)
    .then((r) => {
      dispatch({ type: types.UPDATE_TASK_SUCCESS, payload: r.data });
      return types.UPDATE_TASK_SUCCESS;
    })
    .catch((e) => {
      dispatch({ type: types.UPDATE_TASK_FAILURE, payload: e });
      return types.UPDATE_TASK_FAILURE;
    });
};

const moveTaskToStatus = (id, task_status) => async (dispatch, getState) => {
  const task = getState().AppReducer.tasks.find(
    (item) => String(item.id) === String(id)
  );
  if (!task) {
    return false;
  }

  const previousStatus = task.task_status;
  dispatch({
    type: types.MOVE_TASK_REQUEST,
    payload: { id, task_status },
  });

  try {
    const response = await apiClient.patch(`/tasks/${id}`, { task_status });
    dispatch({ type: types.MOVE_TASK_SUCCESS, payload: response.data });
    return true;
  } catch (error) {
    dispatch({
      type: types.MOVE_TASK_FAILURE,
      payload: { id, previousStatus, error },
    });
    return false;
  }
};

const deleteTasks = (id) => (dispatch) => {
  dispatch({ type: types.DELETE_TASK_REQUEST });
  return apiClient
    .delete(`/tasks/${id}`)
    .then(() => {
      dispatch({ type: types.DELETE_TASK_SUCCESS, payload: { id } });
      return true;
    })
    .catch((err) => {
      dispatch({ type: types.DELETE_TASK_FAILURE, payload: err });
      return false;
    });
}

const setTaskArchived = (id, isArchived) => (dispatch) => {
  dispatch({ type: types.SET_TASK_ARCHIVED_REQUEST });
  return apiClient
    .patch(`/tasks/${id}`, { isArchived })
    .then((response) => {
      dispatch({
        type: types.SET_TASK_ARCHIVED_SUCCESS,
        payload: response.data,
      });
      return true;
    })
    .catch((error) => {
      dispatch({ type: types.SET_TASK_ARCHIVED_FAILURE, payload: error });
      return false;
    });
};

const updateSubtasksList = (id, payload) => (dispatch) => {
  dispatch({ type: types.UPDATE_SUBTASKS_REQUEST });

  return apiClient
    .patch(`/tasks/${id}`, payload)
    .then((r) => dispatch({ type: types.UPDATE_SUBTASKS_SUCCESS, payload: r }))
    .catch((e) => {
      dispatch({ type: types.UPDATE_SUBTASKS_FAILURE, payload: e });
    });
};





const addSubTasks = (id, payload) => (dispatch) => {
  dispatch({ type: types.ADD_SUBTASKS_REQUEST });

  return apiClient
    .patch(`/tasks/${id}`, payload)
    .then((r) => {
      dispatch({ type: types.ADD_SUBTASKS_SUCCESS, payload: r });
    })
    .catch((e) => {
      dispatch({ type: types.ADD_SUBTASKS_FAILURE, payload: e });
    });
};

const deleteSubTask = (id, payload) => (dispatch) => {
  dispatch({ type: types.DELETE_SUBTASKS_REQUEST });
  return apiClient
    .patch(`/tasks/${id}`, payload)
    .then((r) => dispatch({ type: types.DELETE_SUBTASKS_SUCCESS, payload: r }))
    .catch((e) =>
      dispatch({ type: types.DELETE_SUBTASKS_FAILURE, payload: e })
    );
};



const addTag = (tag) => (dispatch) => {
  dispatch({ type: types.ADD_TAG_REQUEST });

  return apiClient
    .post("/tagList", { tag })
    .then((r) => {
      const action = { type: types.ADD_TAG_SUCCESS, payload: r.data };
      dispatch(action);
      return action;
    })
    .catch((e) => {
      const action = { type: types.ADD_TAG_FAILURE, payload: e };
      dispatch(action);
      return action;
    });
};

const deleteTag = (id) => (dispatch) => {
  dispatch({ type: types.DELETE_TAG_REQUEST });
  return apiClient.delete(`/tagList/${id}`).then(() => {
    dispatch({ type: types.DELETE_TAG_SUCCESS })
  }).catch((err) => {
    dispatch({ type: types.DELETE_TAG_FAILURE, payload: err })
  })
}

const getTagsList = () => (dispatch) => {
  dispatch({ type: types.GET_TAG_REQUEST });

  return apiClient
    .get("/tagList")
    .then((r) => {
      dispatch({ type: types.GET_TAG_SUCCESS, payload: r.data });
    })
    .catch((e) => {
      dispatch({ type: types.GET_TAG_FAILURE, payload: e });
    });
};

export {
  getTasks,
  getArchivedTasks,
  getTagsList,
  updateSubtasksList,
  updateTasks,
  addTag,
  addSubTasks,
  deleteSubTask,
  createTask,
  deleteTasks,
  setTaskArchived,
  deleteTag,
  moveTaskToStatus,
};


