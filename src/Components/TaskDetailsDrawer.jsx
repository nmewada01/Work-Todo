import { DeleteIcon } from "@chakra-ui/icons";
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  Button,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  FormControl,
  FormLabel,
  IconButton,
  Input,
  Select,
  Stack,
  Text,
  Textarea,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import React, { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import {
  deleteTasks,
  setTaskArchived,
  updateTasks,
} from "../Redux/AppReducer/action";
import { UPDATE_TASK_SUCCESS } from "../Redux/AppReducer/actionTypes";
import TagSelector from "./TagSelector";

const TaskDetailsDrawer = ({
  isOpen,
  isArchivedView = false,
  onClose,
  onTaskRemoved,
  task,
}) => {
  const dispatch = useDispatch();
  const toast = useToast();
  const { isOpen: isDeleteOpen, onOpen, onClose: onDeleteClose } =
    useDisclosure();
  const cancelDeleteRef = useRef(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const [details, setDetails] = useState({
    title: "",
    description: "",
    task_status: "todo",
    priority: "medium",
    dueDate: "",
    tags: [],
  });

  useEffect(() => {
    if (task && isOpen) {
      setDetails({
        title: task.title,
        description: task.description || "",
        task_status: task.task_status,
        priority: task.priority || "medium",
        dueDate: task.dueDate || "",
        tags: task.tags || [],
      });
    }
  }, [isOpen, task]);

  const hasChanges =
    task &&
    (details.title !== task.title ||
      details.description !== (task.description || "") ||
      details.task_status !== task.task_status ||
      details.priority !== (task.priority || "medium") ||
      details.dueDate !== (task.dueDate || "") ||
      [...details.tags].sort().join("\0") !== [...(task.tags || [])].sort().join("\0"));
  const isArchived = isArchivedView || Boolean(task?.isArchived);

  const saveChanges = async () => {
    if (!task || !details.title.trim()) {
      toast({
        title: "Add a task title before saving",
        status: "warning",
        duration: 2500,
        isClosable: true,
      });
      return;
    }

    setIsSaving(true);
    const result = await dispatch(
      updateTasks(task.id, {
        ...details,
        title: details.title.trim(),
        description: details.description.trim(),
      })
    );
    setIsSaving(false);

    if (result !== UPDATE_TASK_SUCCESS) {
      toast({
        title: "Couldn't save task changes",
        description: "Please check your connection and try again.",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    toast({
      title: "Task updated",
      status: "success",
      duration: 2000,
      isClosable: true,
    });
  };

  const confirmDelete = async () => {
    if (!task) return;
    setIsDeleting(true);
    const result = await dispatch(deleteTasks(task.id));
    setIsDeleting(false);
    onDeleteClose();

    if (!result) {
      toast({
        title: "Couldn't delete task",
        description: "Please check your connection and try again.",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    onTaskRemoved();
    toast({
      title: "Task permanently deleted",
      status: "success",
      duration: 2000,
      isClosable: true,
    });
  };

  const archiveOrRestoreTask = async () => {
    if (!task) return;
    setIsArchiving(true);
    const shouldArchive = !isArchived;
    const result = await dispatch(setTaskArchived(task.id, shouldArchive));
    setIsArchiving(false);

    if (!result) {
      toast({
        title: shouldArchive
          ? "Couldn't archive task"
          : "Couldn't restore task",
        description: "Please check your connection and try again.",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    onTaskRemoved();
    toast({
      title: shouldArchive ? "Task archived" : "Task restored",
      status: "success",
      duration: 2000,
      isClosable: true,
    });
  };

  return (
    <>
      <Drawer isOpen={isOpen && Boolean(task)} placement="right" onClose={onClose} size="md">
        <DrawerOverlay />
        <DrawerContent maxW={{ base: "100vw", sm: "28rem" }}>
          <DrawerCloseButton />
          <DrawerHeader borderBottomWidth="1px">
            Task details
            {task && (
              <IconButton
                aria-label={`Permanently delete ${task.title}`}
                icon={<DeleteIcon />}
                colorScheme="red"
                size="sm"
                variant="ghost"
                ml={2}
                onClick={onOpen}
              />
            )}
          </DrawerHeader>
          <DrawerBody>
            {task && (
              <Stack spacing={5} py={4}>
                <FormControl isRequired>
                  <FormLabel>Title</FormLabel>
                  <Input
                    value={details.title}
                    onChange={(event) =>
                      setDetails({ ...details, title: event.target.value })
                    }
                  />
                </FormControl>
                <FormControl>
                  <FormLabel>Description</FormLabel>
                  <Textarea
                    value={details.description}
                    onChange={(event) =>
                      setDetails({
                        ...details,
                        description: event.target.value,
                      })
                    }
                    rows={5}
                  />
                </FormControl>
                <FormControl>
                  <FormLabel>Status</FormLabel>
                  <Select
                    value={details.task_status}
                    onChange={(event) =>
                      setDetails({
                        ...details,
                        task_status: event.target.value,
                      })
                    }
                  >
                    <option value="todo">Todo</option>
                    <option value="in-progress">In progress</option>
                    <option value="done">Done</option>
                  </Select>
                </FormControl>
                <FormControl>
                  <FormLabel>Due date</FormLabel>
                  <Input
                    aria-label="Due date"
                    type="date"
                    value={details.dueDate}
                    onChange={(event) =>
                      setDetails({ ...details, dueDate: event.target.value })
                    }
                  />
                </FormControl>
                <FormControl>
                  <FormLabel>Priority</FormLabel>
                  <Select
                    aria-label="Priority"
                    value={details.priority}
                    onChange={(event) =>
                      setDetails({ ...details, priority: event.target.value })
                    }
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </Select>
                </FormControl>
                <TagSelector
                  value={details.tags}
                  onChange={(tags) => setDetails({ ...details, tags })}
                  resetKey={`${task?.id || ""}:${isOpen}`}
                />
                <Text fontSize="sm" color="gray.600">
                  Subtasks can be checked off or added directly on the task card.
                </Text>
                {hasChanges && (
                  <Text fontSize="sm" color="orange.600">
                    Save your changes before archiving or restoring this task.
                  </Text>
                )}
              </Stack>
            )}
          </DrawerBody>
          <DrawerFooter borderTopWidth="1px" gap={3}>
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button
              colorScheme={isArchived ? "green" : "orange"}
              variant="outline"
              onClick={archiveOrRestoreTask}
              isLoading={isArchiving}
              isDisabled={hasChanges || isSaving || isDeleting}
            >
              {isArchived ? "Restore task" : "Archive task"}
            </Button>
            <Button
              colorScheme="blue"
              onClick={saveChanges}
              isLoading={isSaving}
              isDisabled={!hasChanges || isArchiving || isDeleting}
            >
              Save changes
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      <AlertDialog
        isOpen={isDeleteOpen}
        leastDestructiveRef={cancelDeleteRef}
        onClose={onDeleteClose}
      >
        <AlertDialogOverlay>
          <AlertDialogContent>
            <AlertDialogHeader>
              Permanently delete this task?
            </AlertDialogHeader>
            <AlertDialogBody>
              This task and its subtasks will be permanently removed. This
              cannot be undone.
            </AlertDialogBody>
            <AlertDialogFooter>
              <Button ref={cancelDeleteRef} onClick={onDeleteClose}>
                Cancel
              </Button>
              <Button
                colorScheme="red"
                onClick={confirmDelete}
                ml={3}
                isLoading={isDeleting}
              >
                Delete permanently
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </>
  );
};

export default TaskDetailsDrawer;
