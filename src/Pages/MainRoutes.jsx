import { Box, Container, Flex, Spinner, Stack } from "@chakra-ui/react";
import React from "react";
import { Route, Routes } from "react-router-dom";
import Sidebar from "../Components/Sidebar";
import PrivateRoute from "../PrivateRoute/PrivateR";
import Editpage from "./Editpage";
import Homepage from "./Homepage";
import Login from "./Login";
import ProgressOverview from "./ProgressOverview";
import Signup from "./Signup";
import { useSelector } from "react-redux";

const MainRoutes = () => {
  const loading = useSelector((state) => state?.AppReducer?.isLoading);
  const loadings = useSelector((state) => state?.AuthReducer?.isLoading);

  return (
    <Routes>
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Stack direction="row" width="100%" spacing={2}>
              <Sidebar />
              <Homepage />
            </Stack>
            {loading && <AppLoadingOverlay />}
          </PrivateRoute>
        }
      />
      <Route
        path="/task/:id"
        element={
          <PrivateRoute>
              <Stack direction="row" width="100%" spacing={2}>
                <Sidebar />
                <Editpage />
              </Stack>
            {loading && <AppLoadingOverlay />}
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Stack direction="row" width="100%" spacing={2}>
              <Sidebar />
              <ProgressOverview />
            </Stack>
            {loading && <AppLoadingOverlay />}
          </PrivateRoute>
        }
      />
      <Route path="/login" element={<>{!loadings ? <Login /> : loader()}</>} />
      <Route
        path="/signup"
        element={<>{!loadings ? <Signup /> : loader()}</>}
      />
    </Routes>
  );
};

export default MainRoutes;

export const loader = () => {
  return (
    <Container
      as={Flex}
      alignContent={"center"}
      alignItems={"center"}
      height={"100vh"}
      w={"100%"}
    >
      <Spinner thickness="5rem" margin={"auto"} size={"25xl"} speed="0.65s" />
    </Container>
  );
};

const AppLoadingOverlay = () => (
  <Box
    position="fixed"
    inset={0}
    zIndex="overlay"
    bg="blackAlpha.500"
    display="flex"
    alignItems="center"
    justifyContent="center"
  >
    <Spinner thickness="5px" size="xl" color="white" />
  </Box>
);
