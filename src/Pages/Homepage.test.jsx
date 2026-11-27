import { ChakraProvider } from "@chakra-ui/react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import React from "react";
import { createStore } from "redux";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import Homepage from "./Homepage";

jest.mock("@dnd-kit/core", () => {
  const React = require("react");
  return {
    DndContext: ({ children }) =>
      React.createElement(React.Fragment, null, children),
    DragOverlay: () => null,
    KeyboardSensor: {},
    PointerSensor: {},
    pointerWithin: jest.fn(),
    useDroppable: () => ({ isOver: false, setNodeRef: jest.fn() }),
    useSensor: jest.fn(),
    useSensors: (...sensors) => sensors,
  };
});

jest.mock("../Components/TaskCard", () => {
  const React = require("react");
  return ({ title }) =>
    React.createElement("div", { "data-testid": "task-card" }, title);
});

jest.mock("../Components/TaskDetailsDrawer", () => () => null);

const makeStore = () => {
  const tasks = [
    {
      id: "older",
      title: "Plan the release",
      description: "Prepare rollout notes",
      task_status: "todo",
      tags: ["Official"],
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-02T00:00:00.000Z",
    },
    {
      id: "newer",
      title: "Review expenses",
      description: "Check monthly report",
      task_status: "todo",
      tags: ["Personal"],
      createdAt: "2026-01-03T00:00:00.000Z",
      updatedAt: "2026-01-04T00:00:00.000Z",
    },
    {
      id: "done",
      title: "Send invoice",
      description: "Check rollout",
      task_status: "done",
      tags: ["Official"],
      createdAt: "2026-01-05T00:00:00.000Z",
      updatedAt: "2026-01-06T00:00:00.000Z",
    },
  ];
  const state = {
    AppReducer: {
      tasks,
      archivedTasks: [],
      isLoadingArchivedTasks: false,
      isArchivedTasksError: false,
      hasFetchedTasks: true,
      isError: false,
      isMovingTask: false,
    },
  };
  return createStore((currentState = state) => currentState);
};

const renderHomepage = () =>
  render(
    <Provider store={makeStore()}>
      <MemoryRouter>
        <ChakraProvider>
          <Homepage />
        </ChakraProvider>
      </MemoryRouter>
    </Provider>
  );

test("searches visible task fields and filters the board by status", () => {
  renderHomepage();

  fireEvent.change(screen.getByRole("textbox", { name: "Search tasks" }), {
    target: { value: "rollout" },
  });
  expect(screen.getAllByTestId("task-card")).toHaveLength(2);
  expect(screen.getByText("Plan the release")).toBeInTheDocument();
  expect(screen.getByText("Send invoice")).toBeInTheDocument();
  expect(screen.queryByText("Review expenses")).not.toBeInTheDocument();

  fireEvent.change(screen.getByRole("textbox", { name: "Search tasks" }), {
    target: { value: "" },
  });
  fireEvent.change(screen.getByRole("combobox", { name: "Filter tasks by status" }), {
    target: { value: "done" },
  });
  expect(screen.getAllByTestId("task-card")).toHaveLength(1);
  expect(screen.getByText("Send invoice")).toBeInTheDocument();
  expect(screen.queryByRole("region", { name: "TODO tasks" })).not.toBeInTheDocument();
});

test("applies the selected sort order inside each status column", () => {
  renderHomepage();
  fireEvent.change(screen.getByRole("combobox", { name: "Sort tasks" }), {
    target: { value: "title-asc" },
  });

  const todoColumn = screen.getByRole("region", { name: "TODO tasks" });
  expect(
    within(todoColumn)
      .getAllByTestId("task-card")
      .map((card) => card.textContent)
  ).toEqual(["Plan the release", "Review expenses"]);
});
