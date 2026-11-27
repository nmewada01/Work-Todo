import * as types from "./actionTypes";
import {
  getLocalData,
  removeLocalData,
  saveLocalData,
} from "../../utils/localStorage";

const initialState = {
  isAuth: getLocalData("token") ? true : false,
  token: getLocalData("token") || "",
  profileData: null,
  isLoading: false,
  isError: false,
  hasFetchedProfile: false,
  isProfileLoading: false,
  isProfileError: false,
};

const reducer = (state = initialState, action) => {
  const { type, payload } = action;
  switch (type) {
    case types.REGISTER_REQUEST:
      return { ...state, isLoading: true, isError: false };

    case types.REGISTER_SUCCESS:
      return { ...state, isLoading: false, RegisterUser: payload };
    case types.REGISTER_FAILURE:
      return { ...state, isLoading: false, isError: true };

    case types.LOGIN_REQUEST:
      return { ...state, isLoading: true, isError: false };
    case types.LOGIN_SUCCESS:
      saveLocalData("token", payload.token);
      return { ...state, isLoading: false, isAuth: true, token: payload.token };
    case types.LOGIN_FAILURE:
      removeLocalData("token");
      removeLocalData("userCredentials");
      return {
        ...state,
        isLoading: false,
        isError: true,
        isAuth: false,
        token: "",
      };
    case types.PROFILE_SUCCESS: {
      return {
        ...state,
        hasFetchedProfile: true,
        isProfileLoading: false,
        isProfileError: false,
        profileData: payload,
      };
    }
    case types.PROFILE_REQUEST:
      return {
        ...state,
        hasFetchedProfile: false,
        isProfileLoading: true,
        isProfileError: false,
      };
    case types.PROFILE_FAILURE:
      return {
        ...state,
        hasFetchedProfile: true,
        isProfileLoading: false,
        isProfileError: true,
      };
    case types.LOGOUT:
      removeLocalData("token");
      removeLocalData("userCredentials");
      return {
        ...initialState,
        isAuth: false,
        token: "",
        profileData: null,
      };
    default:
      return state;
  }
};

export { reducer };
