import {
  Box,
  Button,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  IconButton,
  Text,
  useBreakpointValue,
  useDisclosure,
} from "@chakra-ui/react";
import { HamburgerIcon } from "@chakra-ui/icons";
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
  const {
    isOpen: isMobileNavOpen,
    onOpen: onMobileNavOpen,
    onClose: onMobileNavClose,
  } = useDisclosure();
  const isDesktop = useBreakpointValue({ base: false, lg: true }) ?? false;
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
    onMobileNavClose();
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

  const navigationItems = (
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
          {hasFetchedTasks && <Text marginLeft="auto">{tasks.length}</Text>}
        </Flex>
      </Box>
      <Box
        boxShadow="0px 10px 15px -3px rgba(0,0,0,0.1)"
        padding="5px 0px"
        borderRadius="5px"
        cursor="pointer"
        onClick={() => {
          navigate("/dashboard");
          onMobileNavClose();
        }}
        backgroundColor={isDashboard ? "teal.700" : "teal.100"}
        color={isDashboard ? "white" : "gray.900"}
        _hover={{ backgroundColor: isDashboard ? "teal.800" : "teal.200" }}
        aria-current={isDashboard ? "page" : undefined}
      >
        <Flex padding="0 10px">
          <Text>Progress overview</Text>
        </Flex>
      </Box>
      {tagLists.map((tagObj) => (
        <Box
          key={tagObj.id}
          boxShadow="0px 10px 15px -3px rgba(0,0,0,0.1)"
          padding="5px 0px"
          cursor="pointer"
          borderRadius="5px"
          onClick={() => handleTagChange(tagObj.tag)}
          backgroundColor={
            selectedTags.includes(tagObj.tag) ? "purple.400" : "purple.100"
          }
          color={selectedTags.includes(tagObj.tag) ? "white" : "black"}
        >
          <Flex padding="0 10px">
            <Text>{tagObj.tag}</Text>
            <Text marginLeft="auto">
              {
                tasks.filter((item) =>
                  (item.tags || []).some(
                    (tag) =>
                      tag.trim().toLowerCase() === tagObj.tag.trim().toLowerCase()
                  )
                ).length
              }
            </Text>
          </Flex>
        </Box>
      ))}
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
  );

  const logoutButton = (
    <Button color="navy" width="100%" onClick={logoutHandler}>
      LOGOUT
    </Button>
  );

  return (
    <>
      {isDesktop ? (
        <Box
          border="1px solid rgba(255,255,255,1)"
          width="250px"
          flexShrink={0}
          height="calc(100dvh - 2rem)"
          marginTop="1rem"
          padding="0.25rem"
          borderRadius="5px"
        >
          <Flex direction="column" height="100%">
            <Box flexShrink={0} border="1px solid rgba(0,0,0,0.1)" borderRadius="5px">
              <Profile />
            </Box>
            <Flex justify="center" margin="0.25rem 0">
              <Button color="navy" width="100%" onClick={onOpen}>
                Create New Task
              </Button>
            </Flex>
            <Box flex="1" minH={0} overflow="auto">
              {navigationItems}
            </Box>
            <Box flexShrink={0}>
              <GettingStarted />
              {logoutButton}
            </Box>
          </Flex>
        </Box>
      ) : (
        <>
          <Flex
            as="header"
            display={{ base: "flex", lg: "none" }}
            align="center"
            justify="space-between"
            gap={3}
            px={3}
            py={2}
            bg="#4e4b58"
            color="white"
          >
            <Flex align="center" gap={2} minW={0}>
              <IconButton
                aria-label="Open navigation"
                icon={<HamburgerIcon />}
                onClick={onMobileNavOpen}
                variant="ghost"
                color="white"
              />
              <Text fontWeight="bold" noOfLines={1}>
                Work Todo
              </Text>
            </Flex>
            <Button size="sm" colorScheme="blue" onClick={onOpen}>
              New task
            </Button>
          </Flex>
          <Drawer
            isOpen={isMobileNavOpen}
            placement="left"
            onClose={onMobileNavClose}
          >
            <DrawerOverlay />
            <DrawerContent>
              <DrawerCloseButton />
              <DrawerHeader>Work Todo</DrawerHeader>
              <DrawerBody px={3}>
                <Profile />
                <Button
                  colorScheme="blue"
                  width="100%"
                  my={3}
                  onClick={() => {
                    onMobileNavClose();
                    onOpen();
                  }}
                >
                  Create New Task
                </Button>
                <Box overflowY="auto" maxH="55vh" mb={3}>
                  {navigationItems}
                </Box>
                <GettingStarted />
                {logoutButton}
              </DrawerBody>
            </DrawerContent>
          </Drawer>
        </>
      )}
      <CreateTask isOpen={isOpen} onClose={onClose} />
    </>
  );
};

export default Sidebar;
