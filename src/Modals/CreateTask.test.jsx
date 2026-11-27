import { ChakraProvider } from "@chakra-ui/react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import React, { useState } from "react";
import { Provider } from "react-redux";
import apiClient from "../utils/apiClient";
import store from "../Redux/store";
import { GET_TAG_SUCCESS, RESET_APP_STATE } from "../Redux/AppReducer/actionTypes";
import CreateTask from "./CreateTask";

jest.mock("../utils/apiClient", () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
  },
}));

const mockTags = [
  { id: "personal", tag: "Personal", isDefault: true },
  { id: "official", tag: "Official", isDefault: true },
  { id: "others", tag: "Others", isDefault: true },
];

const TaskFormHarness = () => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <ChakraProvider>
      <button data-testid="open-task-form" onClick={() => setIsOpen(true)}>
        Open task form
      </button>
      <span data-testid="form-state">{isOpen ? "open" : "closed"}</span>
      <CreateTask isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </ChakraProvider>
  );
};

beforeEach(() => {
  store.dispatch({ type: RESET_APP_STATE });
  store.dispatch({ type: GET_TAG_SUCCESS, payload: mockTags });
  apiClient.post.mockResolvedValue({
    data: {
      id: "created-task",
      title: "Prepare report",
      description: "Send it before Friday",
      task_status: "todo",
      priority: "high",
      dueDate: "2026-12-01",
      tags: ["Personal"],
      subTasks: [],
    },
  });
});

afterEach(() => {
  store.dispatch({ type: RESET_APP_STATE });
  jest.clearAllMocks();
});

test("resets task fields and tag selection every time the create form opens", async () => {
  render(
    <Provider store={store}>
      <TaskFormHarness />
    </Provider>
  );

  fireEvent.click(screen.getByTestId("open-task-form"));
  fireEvent.change(screen.getByPlaceholderText("What needs to be done?"), {
    target: { value: "Prepare report" },
  });
  fireEvent.change(screen.getByPlaceholderText("Add details (optional)"), {
    target: { value: "Send it before Friday" },
  });
  fireEvent.click(screen.getByRole("checkbox", { name: /Personal/ }));
  fireEvent.change(screen.getByLabelText("Due date"), {
    target: { value: "2026-12-01" },
  });
  fireEvent.change(screen.getByLabelText("Priority"), {
    target: { value: "high" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Create" }));

  await waitFor(() => {
    expect(apiClient.post).toHaveBeenCalledWith(
      "/tasks",
      expect.objectContaining({
        title: "Prepare report",
        description: "Send it before Friday",
        dueDate: "2026-12-01",
        priority: "high",
        tags: ["Personal"],
      })
    );
    expect(store.getState().AppReducer.tasks).toHaveLength(1);
  });

  await waitFor(() =>
    expect(screen.getByTestId("form-state")).toHaveTextContent("closed")
  );
  fireEvent.click(screen.getByTestId("open-task-form"));

  await waitFor(() => {
    expect(screen.getByTestId("form-state")).toHaveTextContent("open");
    expect(
      screen.getByPlaceholderText("What needs to be done?")
    ).toHaveValue("");
    expect(
      screen.getByPlaceholderText("Add details (optional)")
    ).toHaveValue("");
    expect(screen.getByLabelText("Due date")).toHaveValue("");
    expect(screen.getByLabelText("Priority")).toHaveValue("medium");
    expect(
      screen.getByRole("checkbox", { name: /Personal/ })
    ).not.toBeChecked();
  });
});
