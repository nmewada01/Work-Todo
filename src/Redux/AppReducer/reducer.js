import * as types from "./actionTypes";

const initialState = {
  tasks: [],
  tags: [],
  isLoading: false,
  isError: false,
  hasFetchedTasks: false,
  hasFetchedTags: false,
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

    case types.GET_TASKS_FAILURE:
      return {
        ...state,
        isLoading: false,
        isError: true,
        hasFetchedTasks: true,
      };

    case types.GET_TAG_REQUEST:
      return { ...state };

    case types.GET_TAG_SUCCESS:
      return { ...state, hasFetchedTags: true, tags: payload };

    case types.GET_TAG_FAILURE:
      return { ...state, hasFetchedTags: true };

    default:
      return state;
  }
};

export { reducer };
