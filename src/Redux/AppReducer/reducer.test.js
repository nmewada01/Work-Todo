import { reducer } from "./reducer";
import {
  GET_TAG_FAILURE,
  GET_TAG_SUCCESS,
  GET_TASKS_FAILURE,
  GET_TASKS_SUCCESS,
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
