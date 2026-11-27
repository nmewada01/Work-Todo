import { ChakraProvider } from "@chakra-ui/react";
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import React from "react";
import { Provider } from "react-redux";
import apiClient from "../utils/apiClient";
import store from "../Redux/store";
import { RESET_APP_STATE } from "../Redux/AppReducer/actionTypes";
import TaskDetailsDrawer from "./TaskDetailsDrawer";

jest.mock("../utils/apiClient", () => ({
  __esModule: true,
  default: { patch: jest.fn(), post: jest.fn() },
}));

test("shows and invokes restore for a task opened from the archived view", async () => {
  store.dispatch({ type: RESET_APP_STATE });
  apiClient.patch.mockResolvedValue({
    data: {
      id: "archived-task",
      isArchived: false,
      archivedAt: null,
    },
  });

  const onTaskRemoved = jest.fn();

  render(
    <Provider store={store}>
      <ChakraProvider>
        <TaskDetailsDrawer
          isOpen
          isArchivedView
          onClose={jest.fn()}
          onTaskRemoved={onTaskRemoved}
          task={{
            id: "archived-task",
            title: "Review plan",
            description: "",
            task_status: "todo",
            tags: [],
            isArchived: false,
          }}
        />
      </ChakraProvider>
    </Provider>
  );

  const restoreButton = await screen.findByRole("button", {
    name: "Restore task",
  });
  expect(
    screen.queryByRole("button", { name: "Archive task" })
  ).not.toBeInTheDocument();
  await waitFor(() => expect(restoreButton).toBeEnabled());
  fireEvent.click(restoreButton);

  await waitFor(() => {
    expect(apiClient.patch).toHaveBeenCalledWith("/tasks/archived-task", {
      isArchived: false,
    });
    expect(onTaskRemoved).toHaveBeenCalled();
  });
});

test("saves a task due date and priority from the details drawer", async () => {
  store.dispatch({ type: RESET_APP_STATE });
  apiClient.patch.mockResolvedValue({
    data: {
      id: "planned-task",
      title: "Prepare release",
      description: "",
      task_status: "todo",
      tags: [],
      dueDate: "2026-12-10",
      priority: "high",
    },
  });

  render(
    <Provider store={store}>
      <ChakraProvider>
        <TaskDetailsDrawer
          isOpen
          onClose={jest.fn()}
          onTaskRemoved={jest.fn()}
          task={{
            id: "planned-task",
            title: "Prepare release",
            description: "",
            task_status: "todo",
            tags: [],
            dueDate: null,
            priority: "medium",
          }}
        />
      </ChakraProvider>
    </Provider>
  );

  fireEvent.change(screen.getByLabelText("Due date"), {
    target: { value: "2026-12-10" },
  });
  fireEvent.change(screen.getByLabelText("Priority"), {
    target: { value: "high" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

  expect(await screen.findByText("Task updated")).toBeInTheDocument();
  expect(apiClient.patch).toHaveBeenCalledWith("/tasks/planned-task", {
    title: "Prepare release",
    description: "",
    task_status: "todo",
    priority: "high",
    dueDate: "2026-12-10",
    tags: [],
  });
});
