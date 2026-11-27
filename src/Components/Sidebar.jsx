import { Box, Button, Flex, Text, useDisclosure } from "@chakra-ui/react";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { getTagsList } from "../Redux/AppReducer/action";
import * as appTypes from "../Redux/AppReducer/actionTypes";
import { LOGOUT } from "../Redux/AuthReducer/actionTypes";
import Profile from "./Profile";
import CreateTask from "../Modals/CreateTask";
import GettingStarted from "./GettingStarted";

const Sidebar = () => {
  const dispatch = useDispatch();
  const tagLists = useSelector((state) => state.AppReducer.tags);
  const hasFetchedTags = useSelector(
    (state) => state.AppReducer.hasFetchedTags
  );
  const tasks = useSelector((state) => state.AppReducer.tasks);
  const hasFetchedTasks = useSelector(
    (state) => state.AppReducer.hasFetchedTasks
  );
  const archivedTasks = useSelector((state) => state.AppReducer.archivedTasks);
  const hasFetchedArchivedTasks = useSelector(
    (state) => state.AppReducer.hasFetchedArchivedTasks
  );
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [searchParams] = useSearchParams();
  const [selectedTags, setSelectedTags] = useState(
    searchParams.getAll("tags") || []
  );
  const navigate = useNavigate();
  const location = useLocation();
  const isArchiveView = searchParams.get("view") === "archived";
  const isDashboard = location.pathname === "/dashboard";

  const navigateToTaskBoard = (tags = [], view) => {
    const params = new URLSearchParams();
    tags.forEach((tag) => params.append("tags", tag));
    if (view) params.set("view", view);
    const query = params.toString();
    navigate({ pathname: "/", search: query ? `?${query}` : "" });
  };

  // const logoutHandler = () => {
  //   new Promise((res, rej) => {
  //     res(localStorage.removeItem("token"));
  //   }).then(() => {
  //     navigate("/login");
  //   });
  // };
  const logoutHandler = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userCredentials");
    dispatch({ type: LOGOUT });
    dispatch({ type: appTypes.RESET_APP_STATE });
    navigate("/login", { replace: true });
  };

  const handleTagChange = (value) => {
    //if the tag is selected remove it, else add it.
    let newTags = [...selectedTags];
    if (selectedTags.includes(value)) {
      newTags.splice(newTags.indexOf(value), 1);
    } else {
      newTags.push(value);
    }
    setSelectedTags(newTags);
    navigateToTaskBoard(newTags);
  };

  useEffect(() => {
    if (!hasFetchedTags) {
      dispatch(getTagsList());
    }
  }, [dispatch, hasFetchedTags]);

  useEffect(() => {
    setSelectedTags(searchParams.getAll("tags"));
  }, [searchParams]);

  return (
    <Box
      border="1px solid rgba(255,255,255,1)"
      width="250px"
      flexShrink={0}
      height="95vh"
      marginTop="1rem"
      padding="0.25rem"
      borderRadius="5px"
    >
      <Flex direction="column" height="inherit">
        <Box height="15%" border="1px solid rgba(0,0,0,0.1)" borderRadius="5px">
          {/* userprofile */}
          <Profile />
        </Box>
        <Flex justify="center" margin="0.25rem 0">
          <Button color="navy" width="100%" onClick={onOpen}>
            Create New Task
          </Button>
          <CreateTask isOpen={isOpen} onClose={onClose} />
        </Flex>
        <Box minHeight="70%" overflow="auto">
          <Flex direction="column" gap="5px">
            <Box
              boxShadow="0px 10px 15px -3px rgba(0,0,0,0.1)"
              padding="5px 0px"
              borderRadius="5px"
              cursor="pointer"
              onClick={() => {
                setSelectedTags([]);
                navigateToTaskBoard();
              }}
              backgroundColor={
                !isArchiveView && !isDashboard && selectedTags.length === 0
                  ? "blue.400"
                  : "blue.100"
              }
              color={
                !isArchiveView && !isDashboard && selectedTags.length === 0
                  ? "white"
                  : "black"
              }
              aria-current={
                !isArchiveView && !isDashboard && selectedTags.length === 0
                  ? "page"
                  : undefined
              }
            >
              <Flex padding="0 10px">
                <Text>Active tasks</Text>
                {hasFetchedTasks && (
                  <Text marginLeft="auto">{tasks.length}</Text>
                )}
              </Flex>
            </Box>
            <Box
              boxShadow="0px 10px 15px -3px rgba(0,0,0,0.1)"
              padding="5px 0px"
              borderRadius="5px"
              cursor="pointer"
              onClick={() => navigate("/dashboard")}
              backgroundColor={isDashboard ? "teal.700" : "teal.100"}
              color={isDashboard ? "white" : "gray.900"}
              _hover={{
                backgroundColor: isDashboard ? "teal.800" : "teal.200",
              }}
              aria-current={isDashboard ? "page" : undefined}
            >
              <Flex padding="0 10px">
                <Text>Progress overview</Text>
              </Flex>
            </Box>
            {tagLists.length > 0 &&
              tagLists.map((tagObj) => {
                return (
                  <Box
                    key={tagObj.id}
                    boxShadow="0px 10px 15px -3px rgba(0,0,0,0.1)"
                    padding="5px 0px"
                    cursor="pointer"
                    borderRadius="5px"
                    onClick={() => {
                      handleTagChange(tagObj.tag);
                    }}
                    backgroundColor={
                      selectedTags.includes(tagObj.tag)
                        ? "purple.400"
                        : "purple.100"
                    }
                    color={
                      selectedTags.includes(tagObj.tag) ? "white" : "black"
                    }
                  >
                    <Flex padding="0 10px">
                      <Text>{tagObj.tag}</Text>
                      <Text marginLeft="auto">
                        {
                          tasks.filter((item) =>
                            (item.tags || []).some(
                              (tag) =>
                                tag.trim().toLowerCase() ===
                                tagObj.tag.trim().toLowerCase()
                            )
                          ).length
                        }
                      </Text>
                    </Flex>
                  </Box>
                );
              })}
            <Box
              boxShadow="0px 10px 15px -3px rgba(0,0,0,0.1)"
              padding="5px 0px"
              borderRadius="5px"
              cursor="pointer"
              onClick={() => {
                setSelectedTags([]);
                navigateToTaskBoard([], "archived");
              }}
              backgroundColor={isArchiveView ? "orange.400" : "orange.100"}
              color={isArchiveView ? "white" : "black"}
              aria-current={isArchiveView ? "page" : undefined}
            >
              <Flex padding="0 10px">
                <Text>Archived</Text>
                {hasFetchedArchivedTasks && (
                  <Text marginLeft="auto">{archivedTasks.length}</Text>
                )}
              </Flex>
            </Box>
          </Flex>
        </Box>
        <Box height="10vh">
          <GettingStarted />
          <Button color="navy" width="100%" onClick={logoutHandler}>
            LOGOUT
          </Button>
        </Box>
      </Flex>
    </Box>
  );
};

export default Sidebar;
