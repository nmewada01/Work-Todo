import { LOGIN_FAILURE, LOGOUT } from "./actionTypes";
import { reducer } from "./reducer";

beforeEach(() => {
  localStorage.clear();
});

test("clears authentication and profile state on logout", () => {
  const state = reducer(
    {
      isAuth: true,
      token: "session-token",
      profileData: { name: "Test User" },
      isLoading: false,
      isError: false,
      hasFetchedProfile: true,
      isProfileLoading: false,
      isProfileError: false,
    },
    { type: LOGOUT }
  );

  expect(state).toMatchObject({
    isAuth: false,
    token: "",
    profileData: null,
    hasFetchedProfile: false,
  });
});

test("removes a stale persisted session after login fails", () => {
  localStorage.setItem("token", "stale-token");
  localStorage.setItem("userCredentials", "old@example.com");

  reducer(
    {
      isAuth: true,
      token: "stale-token",
      profileData: { email: "old@example.com" },
      isLoading: true,
      isError: false,
    },
    { type: LOGIN_FAILURE }
  );

  expect(localStorage.getItem("token")).toBeNull();
  expect(localStorage.getItem("userCredentials")).toBeNull();
});
