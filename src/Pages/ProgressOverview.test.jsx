import { ChakraProvider } from "@chakra-ui/react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import apiClient from "../utils/apiClient";
import { getLocalDateKey } from "../utils/dates";
import ProgressOverview from "./ProgressOverview";

jest.mock("../utils/apiClient", () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

const progressResponse = {
  activeCounts: { todo: 3, "in-progress": 2, done: 4 },
  completions: [
    { date: "2026-11-21", count: 0 },
    { date: "2026-11-22", count: 1 },
    { date: "2026-11-23", count: 2 },
    { date: "2026-11-24", count: 0 },
    { date: "2026-11-25", count: 1 },
    { date: "2026-11-26", count: 0 },
    { date: "2026-11-27", count: 1 },
  ],
  dueTasks: [
    {
      id: "due-task",
      title: "Send proposal",
      dueDate: getLocalDateKey(),
      task_status: "todo",
    },
  ],
};

beforeEach(() => {
  apiClient.get.mockResolvedValue({ data: progressResponse });
});

afterEach(() => {
  jest.clearAllMocks();
});

test("shows active status totals and a seven-day completion chart", async () => {
  render(
    <ChakraProvider>
      <ProgressOverview />
    </ChakraProvider>
  );

  expect(await screen.findByText("3")).toBeInTheDocument();
  expect(screen.getByText("5 this week")).toBeInTheDocument();
  expect(
    screen.getByRole("img", { name: "Nov 23: 2 tasks completed" })
  ).toBeInTheDocument();
  expect(
    screen.getByText("Due date reminder: 1 task needs attention")
  ).toBeInTheDocument();
  expect(
    screen.getByText(/Completion history starts from this update/)
  ).toBeInTheDocument();
  expect(apiClient.get).toHaveBeenCalledWith(
    `/dashboard/progress?today=${getLocalDateKey()}`
  );
});

test("lets the user retry a failed progress request", async () => {
  apiClient.get
    .mockRejectedValueOnce(new Error("API unavailable"))
    .mockResolvedValueOnce({ data: progressResponse });

  render(
    <ChakraProvider>
      <ProgressOverview />
    </ChakraProvider>
  );

  expect(
    await screen.findByText(/Could not load progress/)
  ).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Refresh" }));

  await waitFor(() => {
    expect(apiClient.get).toHaveBeenCalledTimes(2);
    expect(screen.getByText("5 this week")).toBeInTheDocument();
  });
});
