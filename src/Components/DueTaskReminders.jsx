import { Alert, AlertIcon, Box, List, ListItem, Text } from "@chakra-ui/react";
import React, { useEffect, useState } from "react";
import { formatLocalDate, getLocalDateKey } from "../utils/dates";

const DueTaskReminders = ({ tasks = [] }) => {
  const [today, setToday] = useState(getLocalDateKey());

  useEffect(() => {
    const timer = setInterval(() => {
      setToday((currentDate) => {
        const nextDate = getLocalDateKey();
        return currentDate === nextDate ? currentDate : nextDate;
      });
    }, 60_000);
    return () => clearInterval(timer);
  }, []);

  const dueTasks = tasks
    .filter(
      (task) =>
        task.dueDate &&
        task.dueDate <= today &&
        task.task_status !== "done" &&
        !task.isArchived
    )
    .sort((left, right) => left.dueDate.localeCompare(right.dueDate));

  if (!dueTasks.length) return null;

  return (
    <Alert
      status="warning"
      alignItems="flex-start"
      borderRadius="md"
      flexShrink={0}
      bg="orange.100"
      color="gray.900"
    >
      <AlertIcon />
      <Box>
        <Text fontWeight="bold">
          Due date reminder: {dueTasks.length}{" "}
          {dueTasks.length === 1 ? "task needs" : "tasks need"} attention
        </Text>
        <List spacing={1} mt={1}>
          {dueTasks.slice(0, 5).map((task) => (
            <ListItem key={task.id}>
              <Text fontSize="sm">
                {task.title} —{" "}
                {task.dueDate < today
                  ? `Overdue since ${formatLocalDate(task.dueDate)}`
                  : "Due today"}
              </Text>
            </ListItem>
          ))}
          {dueTasks.length > 5 && (
            <ListItem>
              <Text fontSize="sm">
                And {dueTasks.length - 5} more due or overdue tasks
              </Text>
            </ListItem>
          )}
        </List>
      </Box>
    </Alert>
  );
};

export default DueTaskReminders;
