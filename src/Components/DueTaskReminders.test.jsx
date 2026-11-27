import { ChakraProvider } from "@chakra-ui/react";
import { render, screen } from "@testing-library/react";
import React from "react";
import { getLocalDateKey } from "../utils/dates";
import DueTaskReminders from "./DueTaskReminders";

const previousDate = (daysAgo) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return getLocalDateKey(date);
};

test("reminds about due and overdue active tasks but omits done and archived tasks", () => {
  render(
    <ChakraProvider>
      <DueTaskReminders
        tasks={[
          {
            id: "today",
            title: "Send proposal",
            dueDate: getLocalDateKey(),
            task_status: "todo",
          },
          {
            id: "overdue",
            title: "Review invoice",
            dueDate: previousDate(1),
            task_status: "in-progress",
          },
          {
            id: "done",
            title: "Already finished",
            dueDate: getLocalDateKey(),
            task_status: "done",
          },
          {
            id: "archived",
            title: "Archived work",
            dueDate: getLocalDateKey(),
            task_status: "todo",
            isArchived: true,
          },
        ]}
      />
    </ChakraProvider>
  );

  expect(
    screen.getByText("Due date reminder: 2 tasks need attention")
  ).toBeInTheDocument();
  expect(screen.getByText("Send proposal — Due today")).toBeInTheDocument();
  expect(screen.getByText(/Review invoice — Overdue since/)).toBeInTheDocument();
  expect(screen.queryByText(/Already finished/)).not.toBeInTheDocument();
  expect(screen.queryByText(/Archived work/)).not.toBeInTheDocument();
});
