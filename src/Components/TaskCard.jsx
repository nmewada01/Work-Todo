import {
  ChevronDownIcon,
  ChevronUpIcon,
  DragHandleIcon,
  EditIcon,
} from "@chakra-ui/icons";
import {
  Badge,
  Box,
  Button,
  Checkbox,
  CheckboxGroup,
  Collapse,
  Flex,
  IconButton,
  Input,
  Select,
  Stack,
  Text,
  Tooltip,
  useToast,
} from "@chakra-ui/react";
import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useDraggable } from "@dnd-kit/core";
import { formatLocalDate, getLocalDateKey } from "../utils/dates";
import {
  moveTaskToStatus,
  updateTasks,
} from "../Redux/AppReducer/action";
import {
  UPDATE_TASK_SUCCESS,
} from "../Redux/AppReducer/actionTypes";

const TaskCard = ({
  id,
  title,
  description,
  tags = [],
  subTasks = [],
  task_status,
  priority = "medium",
  dueDate,
  colorScheme,
  dragDisabled,
  onOpenDetails,
}) => {
  const dispatch = useDispatch();
  const toast = useToast();
  const [isExpanded, setIsExpanded] = useState(false);
  const [newSubTask, setNewSubTask] = useState("");
  const [pendingSubTasks, setPendingSubTasks] = useState(null);
  const [isSavingSubTasks, setIsSavingSubTasks] = useState(false);
  const {
    attributes,
    listeners,
    setActivatorNodeRef,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: String(id),
    disabled: dragDisabled,
  });
  const visibleSubTasks = pendingSubTasks || subTasks;
  const completedCount = visibleSubTasks.filter((item) => item.status).length;
  const dueDateLabel = dueDate
    ? dueDate < getLocalDateKey()
      ? `Overdue: ${formatLocalDate(dueDate)}`
      : dueDate === getLocalDateKey()
        ? "Due today"
        : `Due ${formatLocalDate(dueDate)}`
    : null;

  const saveSubTasks = async (nextSubTasks) => {
    setPendingSubTasks(nextSubTasks);
    setIsSavingSubTasks(true);
    const result = await dispatch(updateTasks(id, { subTasks: nextSubTasks }));
    setIsSavingSubTasks(false);
    setPendingSubTasks(null);

    if (result !== UPDATE_TASK_SUCCESS) {
      toast({
        title: "Couldn't update subtasks",
        description: "Please try again.",
        status: "error",
        duration: 2500,
        isClosable: true,
      });
    }
  };

  const addSubTask = (event) => {
    event.preventDefault();
    const titleToAdd = newSubTask.trim();
    if (
      !titleToAdd ||
      visibleSubTasks.some(
        (item) => item.subTaskTitle.toLowerCase() === titleToAdd.toLowerCase()
      )
    ) {
      return;
    }
    setNewSubTask("");
    saveSubTasks([
      ...visibleSubTasks,
      { subTaskTitle: titleToAdd, status: false },
    ]);
  };

  const updateSubTaskStatus = (checkedTitles) => {
    saveSubTasks(
      visibleSubTasks.map((item) => ({
        ...item,
        status: checkedTitles.includes(item.subTaskTitle),
      }))
    );
  };

  const changeStatus = (event) => {
    dispatch(moveTaskToStatus(id, event.target.value)).then((success) => {
      if (!success) {
        toast({
          title: "Couldn't update task status",
          description: "Please try again.",
          status: "error",
          duration: 2500,
          isClosable: true,
        });
      }
    });
  };

  return (
    <Box
      ref={setNodeRef}
      width="90%"
      height={isExpanded ? "auto" : "220px"}
      minHeight="220px"
      boxShadow="0px 10px 15px -3px rgba(0,0,0,0.1)"
      margin="0.5rem auto 1rem"
      padding="10px"
      borderTop="1px solid grey"
      borderRadius="md"
      bg="white"
      color="gray.800"
      display="flex"
      flexDirection="column"
      style={{
        transform: transform
          ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
          : undefined,
        opacity: isDragging ? 0.45 : 1,
        transition: isDragging
          ? "none"
          : "transform 180ms ease, opacity 180ms ease, box-shadow 180ms ease",
        willChange: isDragging ? "transform" : undefined,
      }}
    >
      <Flex justifyContent="space-between" alignItems="center" gap={1}>
        <Flex alignItems="center" gap={1} minWidth={0} flex="1">
          <Button
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            aria-label={`Move ${title}`}
            isDisabled={dragDisabled}
            size="xs"
            variant="ghost"
            cursor={dragDisabled ? "not-allowed" : "grab"}
            style={{ touchAction: "none" }}
          >
            <DragHandleIcon />
          </Button>
          <Button
            variant="link"
            color="gray.800"
            fontWeight="semibold"
            textAlign="left"
            minWidth={0}
            maxWidth="100%"
            onClick={() => onOpenDetails(id)}
          >
            <Tooltip label={title} hasArrow openDelay={350}>
              <Text as="span" noOfLines={1}>
                {title}
              </Text>
            </Tooltip>
          </Button>
        </Flex>
        <IconButton
          aria-label={`Edit ${title} details`}
          icon={<EditIcon />}
          size="sm"
          variant="ghost"
          onClick={() => onOpenDetails(id)}
        />
      </Flex>

      <Select
        aria-label={`Status for ${title}`}
        size="sm"
        mt={2}
        value={task_status}
        onChange={changeStatus}
        isDisabled={dragDisabled}
      >
        <option value="todo">Todo</option>
        <option value="in-progress">In progress</option>
        <option value="done">Done</option>
      </Select>

      <Flex mt={2} gap={2} height="24px" overflow="hidden" whiteSpace="nowrap">
        <Tooltip label={`Priority: ${priority}`} hasArrow openDelay={350}>
          <Badge
            colorScheme={
              priority === "high"
                ? "red"
                : priority === "low"
                  ? "green"
                  : "orange"
            }
            flexShrink={0}
          >
            {priority}
          </Badge>
        </Tooltip>
        {dueDateLabel && (
          <Tooltip label={`Due date: ${dueDate}`} hasArrow openDelay={350}>
            <Badge
              colorScheme={dueDate < getLocalDateKey() ? "red" : "purple"}
              flexShrink={0}
            >
              {dueDateLabel}
            </Badge>
          </Tooltip>
        )}
        {tags.map((tag) => (
          <Tooltip key={tag} label={tag} hasArrow openDelay={350}>
            <Badge
              colorScheme={colorScheme}
              maxWidth="100px"
              overflow="hidden"
              textOverflow="ellipsis"
            >
              {tag}
            </Badge>
          </Tooltip>
        ))}
      </Flex>
      {description && (
        <Tooltip label={description} hasArrow openDelay={350}>
          <Text mt={2} fontSize="sm" noOfLines={2} minHeight="40px">
            {description}
          </Text>
        </Tooltip>
      )}
      {!description && <Box mt={2} height="40px" />}

      <Button
        variant="ghost"
        size="sm"
        px={1}
        mt="auto"
        rightIcon={isExpanded ? <ChevronUpIcon /> : <ChevronDownIcon />}
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded((expanded) => !expanded)}
      >
        Subtasks {completedCount}/{visibleSubTasks.length}
      </Button>
      <Collapse in={isExpanded} animateOpacity>
        <Box pt={2}>
          <CheckboxGroup
            value={visibleSubTasks
              .filter((item) => item.status)
              .map((item) => item.subTaskTitle)}
            onChange={updateSubTaskStatus}
          >
            <Stack spacing={2}>
              {visibleSubTasks.map((item, index) => (
                <Checkbox
                  key={`${item.subTaskTitle}-${index}`}
                  value={item.subTaskTitle}
                  isDisabled={isSavingSubTasks}
                >
                  <Tooltip label={item.subTaskTitle} hasArrow openDelay={350}>
                    <Text as="span" noOfLines={1}>
                      {item.subTaskTitle}
                    </Text>
                  </Tooltip>
                </Checkbox>
              ))}
            </Stack>
          </CheckboxGroup>
          <form onSubmit={addSubTask}>
            <Flex mt={3} gap={2}>
              <Input
                aria-label={`Add subtask to ${title}`}
                size="sm"
                placeholder="Add a subtask"
                maxLength={200}
                value={newSubTask}
                onChange={(event) => setNewSubTask(event.target.value)}
              />
              <Button
                type="submit"
                size="sm"
                colorScheme="blue"
                isLoading={isSavingSubTasks}
              >
                Add
              </Button>
            </Flex>
          </form>
        </Box>
      </Collapse>
    </Box>
  );
};

export default TaskCard;
