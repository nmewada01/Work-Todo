import {
  Badge,
  Box,
  Button,
  Flex,
  Input,
  Select,
  Text,
  useToast,
} from "@chakra-ui/react";
import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import TaskCard from "../Components/TaskCard";
import DueTaskReminders from "../Components/DueTaskReminders";
import TaskDetailsDrawer from "../Components/TaskDetailsDrawer";
import {
  getArchivedTasks,
  getTasks,
  moveTaskToStatus,
} from "../Redux/AppReducer/action";
import { filterAndSortTasks } from "../utils/taskFilters";

const taskColumns = [
  { status: "todo", title: "TODO", colorScheme: "green" },
  { status: "in-progress", title: "IN-PROGRESS", colorScheme: "yellow" },
  { status: "done", title: "DONE", colorScheme: "blue" },
];

const Homepage = () => {
  const tasks = useSelector((state) => state?.AppReducer?.tasks);
  const archivedTasks = useSelector(
    (state) => state?.AppReducer?.archivedTasks
  );
  const isLoadingArchivedTasks = useSelector(
    (state) => state?.AppReducer?.isLoadingArchivedTasks
  );
  const isArchivedTasksError = useSelector(
    (state) => state?.AppReducer?.isArchivedTasksError
  );
  const hasFetchedTasks = useSelector(
    (state) => state?.AppReducer?.hasFetchedTasks
  );
  const isError = useSelector((state) => state?.AppReducer?.isError);
  const isMovingTask = useSelector(
    (state) => state?.AppReducer?.isMovingTask
  );

  const [searchParams] = useSearchParams();
  const isArchiveView = searchParams.get("view") === "archived";
  const visibleTasks = isArchiveView ? archivedTasks : tasks;
  const dispatch = useDispatch();
  const toast = useToast();
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [activeTaskId, setActiveTaskId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("updated-newest");
  const activeTaskClearTimer = useRef(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor)
  );
  const statuses = ["todo", "in-progress", "done"];
  const selectedTask = [...tasks, ...archivedTasks].find(
    (task) => String(task.id) === String(selectedTaskId)
  );
  const activeTask = tasks.find(
    (task) => String(task.id) === String(activeTaskId)
  );

  const selectedTags = searchParams
    .getAll("tags")
    .filter((tag) => tag.trim().toLowerCase() !== "all");
  const filteredTasks = filterAndSortTasks(visibleTasks, {
    query: searchQuery,
    selectedTags,
    status: statusFilter,
    sortBy,
  });

  useEffect(() => {
    if (!hasFetchedTasks) {
      dispatch(getTasks());
    }
  }, [dispatch, hasFetchedTasks]);

  useEffect(() => {
    if (isArchiveView) {
      dispatch(getArchivedTasks());
    }
  }, [dispatch, isArchiveView]);

  useEffect(
    () => () => {
      clearTimeout(activeTaskClearTimer.current);
    },
    []
  );

  const clearActiveTaskAfterDrop = () => {
    clearTimeout(activeTaskClearTimer.current);
    activeTaskClearTimer.current = setTimeout(() => {
      setActiveTaskId(null);
      activeTaskClearTimer.current = null;
    }, 240);
  };

  const handleDragStart = ({ active }) => {
    clearTimeout(activeTaskClearTimer.current);
    activeTaskClearTimer.current = null;
    setActiveTaskId(String(active.id));
  };

  const handleDragEnd = ({ active, over }) => {
    clearActiveTaskAfterDrop();
    const nextStatus = over?.id;
    if (!nextStatus || !statuses.includes(nextStatus) || isMovingTask) {
      return;
    }

    const task = tasks.find((item) => String(item.id) === String(active.id));
    if (!task || task.task_status === nextStatus) {
      return;
    }

    dispatch(moveTaskToStatus(task.id, nextStatus)).then((success) => {
      if (!success) {
        toast({
          title: "Couldn't move task",
          description: "The task was returned to its original column.",
          status: "error",
          duration: 3000,
          isClosable: true,
          position: "top",
        });
      }
    });
  };

  return (
    <Box
      flex="1"
      minW={0}
      width="100%"
      height={{ base: "auto", lg: "calc(100dvh - 2rem)" }}
      minH={{ base: "calc(100dvh - 4.5rem)", lg: "500px" }}
      padding={{ base: 3, md: 4 }}
      bg="#4e4b58"
    >
      <DndContext
        sensors={sensors}
        collisionDetection={pointerWithin}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => {
          clearTimeout(activeTaskClearTimer.current);
          activeTaskClearTimer.current = null;
          setActiveTaskId(null);
        }}
      >
        <Flex direction="column" height="100%" gap={2}>
          <DueTaskReminders tasks={tasks} />
          {isArchiveView && (
            <Flex
              alignItems="center"
              justifyContent="space-between"
              color="white"
              flexShrink={0}
            >
              <Box>
                <Text fontWeight="bold">Archived tasks</Text>
                <Text fontSize="sm" opacity={0.8}>
                  Archived tasks are hidden from your active board. Restore one
                  from its details.
                </Text>
              </Box>
              {isLoadingArchivedTasks && <Text>Loading...</Text>}
              {isArchivedTasksError && (
                <Flex alignItems="center" gap={2}>
                  <Text role="alert">Couldn&apos;t load archived tasks.</Text>
                  <Button
                    size="sm"
                    colorScheme="blue"
                    onClick={() => dispatch(getArchivedTasks())}
                  >
                    Retry
                  </Button>
                </Flex>
              )}
            </Flex>
          )}
          <Flex gap={2} wrap="wrap" align="center" flexShrink={0}>
            <Input
              aria-label="Search tasks"
              placeholder="Search title, details, or tag"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              bg="white"
              maxW={{ base: "100%", sm: "360px" }}
              flex={{ base: "1 1 100%", sm: "0 1 360px" }}
            />
            <Select
              aria-label="Filter tasks by status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              bg="white"
              maxW={{ base: "100%", sm: "180px" }}
              flex={{ base: "1 1 100%", sm: "0 1 180px" }}
            >
              <option value="all">All statuses</option>
              <option value="todo">Todo</option>
              <option value="in-progress">In progress</option>
              <option value="done">Done</option>
            </Select>
            <Select
              aria-label="Sort tasks"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              bg="white"
              maxW={{ base: "100%", sm: "200px" }}
              flex={{ base: "1 1 100%", sm: "0 1 200px" }}
            >
              <option value="updated-newest">Recently updated</option>
              <option value="updated-oldest">Least recently updated</option>
              <option value="created-newest">Recently created</option>
              <option value="title-asc">Title (A-Z)</option>
            </Select>
            <Text color="white" fontSize="sm" aria-live="polite">
              {filteredTasks.length}{" "}
              {filteredTasks.length === 1 ? "task" : "tasks"}
            </Text>
          </Flex>
          {filteredTasks.length === 0 &&
            (!isArchiveView || !isLoadingArchivedTasks) &&
            !isArchivedTasksError &&
            !(isError && !isArchiveView) && (
              <Text color="white" textAlign="center" py={4}>
                {visibleTasks.length === 0
                  ? isArchiveView
                    ? "No archived tasks yet."
                    : "No tasks yet. Create one to get started."
                  : "No tasks match these filters."}
              </Text>
            )}
          <Flex
            flex={{ base: "none", lg: "1" }}
            minH={{ base: "auto", lg: 0 }}
            direction={{ base: "column", lg: "row" }}
            alignItems="stretch"
            gap={3}
          >
            {taskColumns
              .filter(
                (column) =>
                  statusFilter === "all" || column.status === statusFilter
              )
              .map((column) => (
                <TaskColumn
                  key={column.status}
                  status={column.status}
                  title={column.title}
                  colorScheme={column.colorScheme}
                  tasks={filteredTasks.filter(
                    (task) => task.task_status === column.status
                  )}
                  isError={!isArchiveView && isError}
                  isMovingTask={isMovingTask || isArchiveView}
                  onOpenDetails={setSelectedTaskId}
                />
              ))}
          </Flex>
        </Flex>
        <DragOverlay dropAnimation={{ duration: 220, easing: "ease" }}>
          {activeTask && (
            <DragPreview
              task={activeTask}
              colorScheme={
                activeTask.task_status === "todo"
                  ? "green"
                  : activeTask.task_status === "in-progress"
                    ? "yellow"
                    : "blue"
              }
            />
          )}
        </DragOverlay>
      </DndContext>
      <TaskDetailsDrawer
        isOpen={Boolean(selectedTask)}
        task={selectedTask}
        isArchivedView={isArchiveView}
        onClose={() => setSelectedTaskId(null)}
        onTaskRemoved={() => setSelectedTaskId(null)}
      />
    </Box>
  );
};

export default Homepage;

const TaskColumn = ({
  status,
  title,
  colorScheme,
  tasks,
  isError,
  isMovingTask,
  onOpenDetails,
}) => {
  const { isOver, setNodeRef } = useDroppable({ id: status });

  return (
    <Box
      ref={setNodeRef}
      role="region"
      aria-label={`${title} tasks`}
      border="1px solid rgba(255,255,255,1)"
      borderRadius="5px"
      flex={{ base: "none", lg: "1" }}
      minW={0}
      width={{ base: "100%", lg: "auto" }}
      height={{ base: "auto", lg: "100%" }}
      minH={{ base: "170px", lg: 0 }}
      overflowY={{ base: "visible", lg: "auto" }}
      color="whitesmoke"
      backgroundColor={isOver ? "whiteAlpha.100" : "transparent"}
      transition="background-color 180ms ease, box-shadow 180ms ease"
      boxShadow={isOver ? "0 0 0 2px rgba(255,255,255,0.35)" : "none"}
    >
      <Box
        bg={
          status === "todo"
            ? "linear-gradient(#56ab2f,#a8e063)"
            : status === "in-progress"
              ? "yellow.700"
              : "linear-gradient(#606c88,#004e92)"
        }
        position="sticky"
        top="0"
        zIndex="1"
      >
        <Text textAlign="center" fontWeight="bold">
          {title}
        </Text>
      </Box>
      {isError && status === "todo" && (
        <Text textAlign="center" padding="1rem">
          Could not load tasks. Check the API URL and server connection.
        </Text>
      )}
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          {...task}
          colorScheme={colorScheme}
          dragDisabled={isMovingTask}
          onOpenDetails={onOpenDetails}
        />
      ))}
      {isOver && tasks.length === 0 && (
        <Text textAlign="center" padding="1rem" opacity={0.8}>
          Drop task here
        </Text>
      )}
    </Box>
  );
};

const DragPreview = ({ task, colorScheme }) => (
  <Box
    width="300px"
    padding={3}
    borderRadius="md"
    bg="white"
    color="gray.800"
    boxShadow="0 12px 32px rgba(0,0,0,0.28)"
    transform="rotate(1deg)"
  >
    <Text fontWeight="bold" noOfLines={1}>
      {task.title}
    </Text>
    <Flex gap={2} mt={2} overflow="hidden">
      {task.tags.map((tag) => (
        <Badge key={tag} colorScheme={colorScheme} whiteSpace="nowrap">
          {tag}
        </Badge>
      ))}
    </Flex>
  </Box>
);
