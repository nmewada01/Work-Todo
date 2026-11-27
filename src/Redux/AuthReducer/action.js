import apiClient from "../../utils/apiClient";
import { saveLocalData } from "../../utils/localStorage";
import * as types from "./actionTypes";

const register = (payload) => (dispatch) => {
  dispatch({ type: types.REGISTER_REQUEST });
  return apiClient
    .post("/auth/signup", payload)
    .then((response) =>
      dispatch({ type: types.REGISTER_SUCCESS, payload: response.data })
    )
    .catch((error) =>
      dispatch({ type: types.REGISTER_FAILURE, payload: error })
    );
};

const login = (payload) => (dispatch) => {
  dispatch({ type: types.LOGIN_REQUEST });
  return apiClient
    .post("/auth/login", payload)
    .then((response) => {
      if (
        response.data?.msg !== "login successfully" ||
        typeof response.data.token !== "string" ||
        !response.data.token
      ) {
        throw new Error("The authentication API returned an invalid login response.");
      }
      saveLocalData("userCredentials", payload.email);
      return dispatch({ type: types.LOGIN_SUCCESS, payload: response.data });
    })
    .catch((error) =>
      dispatch({ type: types.LOGIN_FAILURE, payload: error })
    );
};

const profile = (payload) => (dispatch) => {
  dispatch({ type: types.PROFILE_REQUEST });
  return apiClient
    .get(`/auth/${encodeURIComponent(payload.email)}`)
    .then((response) =>
      dispatch({ type: types.PROFILE_SUCCESS, payload: response.data })
    )
    .catch((error) =>
      dispatch({ type: types.PROFILE_FAILURE, payload: error })
    );
};

export { login, register, profile };
