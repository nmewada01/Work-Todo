import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Select,
  Textarea,
  useToast,
} from "@chakra-ui/react";
import React, { useEffect, useReducer, useState } from "react";
import { useDispatch } from "react-redux";
import { createTask } from "../Redux/AppReducer/action";
import TagSelector from "../Components/TagSelector";

const initialState = {
  title: "",
  description: "",
  task_status: "todo",
  priority: "medium",
  dueDate: "",
  tags: [],
  subTasks: [],
};

const reducer = (state, action) => {
  switch (action.type) {
    case "reset":
      return { ...initialState };
    case "title":
      return {
        ...state,
        title: action.payload,
      };

    case "description":
      return {
        ...state,
        description: action.payload,
      };
    case "task_status":
      return {
        ...state,
        task_status: action.payload,
      };
    case "priority":
      return {
        ...state,
        priority: action.payload,
      };
    case "dueDate":
      return {
        ...state,
        dueDate: action.payload,
      };
    case "tags":
      return {
        ...state,
        tags: action.payload,
      };
    default:
      return state;
  }
};

const CreateTask = ({ isOpen, onClose }) => {
  const [state, setState] = useReducer(reducer, initialState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const dispatch = useDispatch();
  const toast = useToast();

  useEffect(() => {
    if (isOpen) {
      setState({ type: "reset" });
    }
  }, [isOpen]);

  const createTaskHandler = async () => {
    if (!state.title.trim()) {
      toast({
        title: "Enter a task title",
        status: "warning",
        duration: 2500,
        isClosable: true,
      });
      return;
    }
    setIsSubmitting(true);
    const created = await dispatch(
      createTask({ ...state, title: state.title.trim() })
    );
    setIsSubmitting(false);
    if (!created) {
      toast({
        title: "Couldn't create task",
        description: "Please check your connection and try again.",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Create New Task</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          {/* Title */}
          <FormControl>
            <FormLabel>Title</FormLabel>
            <Input
              value={state.title}
              onChange={(e) =>
                setState({ type: "title", payload: e.target.value })
              }
              placeholder="What needs to be done?"
            />
          </FormControl>

          {/* Description */}
          <FormControl mt={4}>
            <FormLabel>Description</FormLabel>
            <Textarea
              value={state.description}
              onChange={(e) =>
                setState({ type: "description", payload: e.target.value })
              }
              placeholder="Add details (optional)"
              rows={3}
            />
          </FormControl>

          {/* Task Status */}
          <Box mb="0.5rem">
            <FormLabel>Task Status</FormLabel>
            <Select
              placeholder="Select status"
              value={state.task_status}
              onChange={(e) =>
                setState({ type: "task_status", payload: e.target.value })
              }
            >
              <option value="todo">Todo</option>
              <option value="in-progress">In-Progress</option>
              <option value="done">Done</option>
            </Select>
          </Box>

          <FormControl mt={4}>
            <FormLabel>Due date</FormLabel>
            <Input
              aria-label="Due date"
              type="date"
              value={state.dueDate}
              onChange={(event) =>
                setState({ type: "dueDate", payload: event.target.value })
              }
            />
          </FormControl>

          <FormControl mt={4}>
            <FormLabel>Priority</FormLabel>
            <Select
              aria-label="Priority"
              value={state.priority}
              onChange={(event) =>
                setState({ type: "priority", payload: event.target.value })
              }
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </Select>
          </FormControl>

          <Box mb="0.5rem">
            <TagSelector
              value={state.tags}
              onChange={(value) => setState({ type: "tags", payload: value })}
              resetKey={isOpen}
            />
          </Box>
        </ModalBody>

        <ModalFooter>
          <Button
            colorScheme="blue"
            mr={3}
            onClick={createTaskHandler}
            isLoading={isSubmitting}
            isDisabled={!state.title.trim()}
          >
            Create
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default CreateTask;
