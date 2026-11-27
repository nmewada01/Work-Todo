import { DeleteIcon, EditIcon } from "@chakra-ui/icons";
import {
  Box,
  Button,
  Checkbox,
  CheckboxGroup,
  Editable,
  EditablePreview,
  EditableTextarea,
  Flex,
  FormControl,
  FormLabel,
  Heading,
  Input,
  Radio,
  RadioGroup,
  Select,
  Stack,
  Text,
  Tooltip,
  useDisclosure,
} from "@chakra-ui/react";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import CreateTask from "../Modals/CreateTask";
import DueTaskReminders from "../Components/DueTaskReminders";
import {
  addSubTasks,
  addTag,
  deleteSubTask,
  deleteTag,
  deleteTasks,
  getTagsList,
  getTasks,
  updateSubtasksList,
  updateTasks,
} from "../Redux/AppReducer/action";
import { UPDATE_TASK_SUCCESS } from "../Redux/AppReducer/actionTypes";

const date = new Date().toLocaleDateString();

const Editpage = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { id } = useParams();
  const tasks = useSelector((store) => store?.AppReducer?.tasks);
  const tagList = useSelector((store) => store?.AppReducer?.tags);
  const dispatch = useDispatch();

  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskStatus, setTaskStatus] = useState("");
  const [taskPriority, setTaskPriority] = useState("medium");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [taskTags, setTaskTags] = useState([]);
  const [subTasks, setSubTasks] = useState([]);
  const [checkBox, setCheckBox] = useState([]);
  const [currentSubTask, setCurrentSubTask] = useState("");
  const [newTag, setNewTag] = useState("");
  const navigate = useNavigate();
  const deleteHandler = (title) => {
    let newSubTasks = subTasks.filter((item) => item.subTaskTitle !== title);
    dispatch(deleteSubTask(id, { subTasks: newSubTasks })).then(() => {
      dispatch(getTasks());
    });
  };

  const addSubtask = (e) => {
    e.preventDefault();
    if (currentSubTask) {
      const newSubTasks = [
        ...subTasks,
        { subTaskTitle: currentSubTask, status: false },
      ];

      //api call to add subTasks
      dispatch(addSubTasks(id, { subTasks: newSubTasks }))
        .then(() => dispatch(getTasks()))
        .then(() => {
          setCurrentSubTask("");
        });
    }
  };

  const deleteTagFunc = (id) => {
    dispatch(deleteTag(id)).then(() => {
      dispatch(getTagsList());
    });
  };

  const createTagHandler = () => {
    if (newTag) {
      //api call to add this new tags
      dispatch(addTag(newTag)).then(() => dispatch(getTagsList()));
    }
  };
  const deleteFunc = (id) => {
    dispatch(deleteTasks(id)).then(() => {
      dispatch(getTasks());
      navigate("/");
    });
  };

  const updateFunc = (identifier, value) => {
    if (identifier === "textAndDescription") {
      dispatch(
        updateTasks(id, {
          title: taskTitle,
          description: taskDescription,
        })
      ).then(() => dispatch(getTasks()));
    } else if (identifier === "taskStatus") {
      dispatch(
        updateTasks(id, {
          task_status: value,
        })
      ).then((r) => {
        if (r === UPDATE_TASK_SUCCESS) {
          dispatch(getTasks());
        }
      });
    } else if (identifier === "taskTags") {
      dispatch(
        updateTasks(id, {
          tags: value,
        })
      ).then(() => dispatch(getTasks()));
    } else if (identifier === "taskPriority") {
      dispatch(updateTasks(id, { priority: value })).then(() =>
        dispatch(getTasks())
      );
    } else if (identifier === "taskDueDate") {
      dispatch(updateTasks(id, { dueDate: value || null })).then(() =>
        dispatch(getTasks())
      );
    }
  };

  const updateSubTaskStatus = (value) => {
    let newSubTaskData = subTasks.map((item) => {
      if (value.includes(item.subTaskTitle)) {
        return {
          ...item,
          status: true,
        };
      }
      return { ...item, status: false };
    });

    dispatch(updateSubtasksList(id, { subTasks: newSubTaskData })).then(() =>
      dispatch(getTasks())
    );
  };

  useEffect(() => {
    if (tasks.length === 0) {
      dispatch(getTasks());
    }
  }, [dispatch, tasks.length]);

  useEffect(() => {
    if (tasks) {
      const currentTask = tasks?.find(
        (item) => String(item.id) === String(id)
      );

      if (currentTask) {
        setTaskTitle(currentTask.title);
        setTaskDescription(currentTask.description);
        setTaskStatus(currentTask.task_status);
        setTaskPriority(currentTask.priority || "medium");
        setTaskDueDate(currentTask.dueDate || "");
        setTaskTags(currentTask.tags);
        setSubTasks(currentTask.subTasks);

        let data = currentTask.subTasks
          .filter((item) => {
            return item.status && item.subTaskTitle;
          })
          .map((item) => item.subTaskTitle);

        setCheckBox(data);
      }
    }
  }, [id, tasks]);

  return (
    <Box width="100%" minW={0} paddingTop="1rem" color="white" bg={"#899a8e"}>
      <DueTaskReminders tasks={tasks} />
      <Flex
        direction={{ base: "column", lg: "row" }}
        align="stretch"
        justifyContent="space-around"
        gap={3}
        p={{ base: 3, lg: 0 }}
      >
        {/* Task title */}
        <Flex
          width={{ base: "100%", lg: "220px" }}
          padding="3px 15px 0 3px"
          height={{ base: "auto", lg: "95vh" }}
          direction="column"
          justifyContent="space-between"
          overflow="auto"
          border="1px solid rgba(0,0,0,0.1)"
          borderRadius="5px"
        >
          <Box>
            <Stack direction="column">
              <Input
                placeholder="title"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
              />
              <Editable value={taskDescription}>
                <EditablePreview />
                <EditableTextarea
                  value={taskDescription}
                  onChange={(e) => setTaskDescription(e.target.value)}
                />
              </Editable>
              <Flex justifyContent={"space-around"}>
                <Tooltip label={"Update Task"}>
                  <Button
                    color="navy"
                    onClick={() => {
                      updateFunc("textAndDescription");
                    }}
                  >
                    <EditIcon />
                  </Button>
                </Tooltip>
                <Tooltip label={"Delete Task"}>
                  <Button
                    color="navy"
                    onClick={() => {
                      deleteFunc(id);
                    }}
                  >
                    <DeleteIcon />
                  </Button>
                </Tooltip>
              </Flex>
            </Stack>
          </Box>

          <Box>
            <Heading as="h5" size="md" padding="0.5rem 0">
              Status
            </Heading>
            <RadioGroup
              value={taskStatus}
              onChange={(value) => {
                setTaskStatus(value);
                updateFunc("taskStatus", value);
              }}
            >
              <Stack direction="column">
                <Radio value="todo">Todo</Radio>
                <Radio value="in-progress">In-Progress</Radio>
                <Radio value="done">Done</Radio>
              </Stack>
            </RadioGroup>
          </Box>

          <Box>
            <Heading as="h5" size="md" padding="0.5rem 0">
              Schedule
            </Heading>
            <FormControl>
              <FormLabel fontSize="sm">Due date</FormLabel>
              <Input
                type="date"
                size="sm"
                value={taskDueDate}
                onChange={(event) => {
                  setTaskDueDate(event.target.value);
                  updateFunc("taskDueDate", event.target.value);
                }}
              />
            </FormControl>
            <FormControl mt={3}>
              <FormLabel fontSize="sm">Priority</FormLabel>
              <Select
                size="sm"
                value={taskPriority}
                onChange={(event) => {
                  setTaskPriority(event.target.value);
                  updateFunc("taskPriority", event.target.value);
                }}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </Select>
            </FormControl>
          </Box>

          <Box>
            <Heading as="h5" size="md" padding="0.5rem 0">
              Tags
            </Heading>
            {/* Create new tags */}
            <Flex>
              <Input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
              />
              <Tooltip label={"Add New Tag"}>
                <Button
                  color="navy"
                  marginLeft="0.5rem"
                  onClick={createTagHandler}
                >
                  Create
                </Button>
              </Tooltip>
            </Flex>
            {/* Show current tags */}
            <CheckboxGroup
              colorScheme="green"
              value={taskTags}
              onChange={(value) => {
                setTaskTags(value);
                updateFunc("taskTags", value);
              }}
            >
              <Stack spacing={[1, 5]} direction={"column"}>
                {tagList?.length > 0 &&
                  tagList?.map((item) => {
                    return (
                      <Flex
                        key={item.id}
                        justifyContent={"space-between"}
                        alignItems={"center"}
                      >
                        <Checkbox value={`${item.tag}`}>
                          {item.tag}
                        </Checkbox>
                        {!item.isDefault && (
                          <Tooltip label={"Delete Tag"}>
                            <DeleteIcon
                              onClick={() => deleteTagFunc(item.id)}
                            />
                          </Tooltip>
                        )}
                      </Flex>
                    );
                  })}
              </Stack>
            </CheckboxGroup>
          </Box>
        </Flex>

        {/* Sub tasks */}
        <Box
          border="1px solid rgba(0,0,0,0.1)"
          borderRadius="5px"
          padding="0.25rem"
          width={{ base: "100%", lg: "350px" }}
          height={{ base: "auto", lg: "95vh" }}
          overflow="auto"
          paddingRight="15px"
        >
          <form onSubmit={addSubtask}>
            <Flex>
              <Input
                placeholder="Add new subtask"
                value={currentSubTask}
                onChange={(e) => setCurrentSubTask(e.target.value)}
              />
              <Tooltip label={"Add New SubTask"}>
                <Button color="navy" ml="0.5rem" type="submit">
                  Add
                </Button>
              </Tooltip>
            </Flex>
          </form>

          <Flex direction="column" p="1rem" gap="1rem">
            <CheckboxGroup
              value={checkBox}
              onChange={(value) => {
                setCheckBox(value);
                updateSubTaskStatus(value);
              }}
            >
              {subTasks?.length &&
                subTasks?.map((item, index) => (
                  <Flex
                    key={index}
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Checkbox value={item.subTaskTitle}>
                      {item.subTaskTitle}
                    </Checkbox>
                    <Tooltip label={"delete subtask"}>
                      <DeleteIcon
                        onClick={() => deleteHandler(item.subTaskTitle)}
                      />
                    </Tooltip>
                  </Flex>
                ))}
            </CheckboxGroup>
          </Flex>
        </Box>

        {/* Create new task */}
        <Box
          border="1px solid rgba(0,0,0,0.1)"
          borderRadius="5px"
          width={{ base: "100%", lg: "250px" }}
          height={{ base: "auto", lg: "95vh" }}
          textAlign="center"
        >
          <Flex justifyContent="center" marginTop="1rem">
            <Text>Date: </Text>
            <Text fontWeight="bold" margin="auto 0">
              {date}
            </Text>
          </Flex>
          <Box m="1rem">
            <Tooltip label={"Add new Task"}>
              <Button color="navy" onClick={onOpen}>
                Create New Task
              </Button>
            </Tooltip>
          </Box>
          <CreateTask isOpen={isOpen} onClose={onClose} />
        </Box>
      </Flex>
    </Box>
  );
};

export default Editpage;
