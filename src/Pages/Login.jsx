import { ViewIcon } from "@chakra-ui/icons";
import {
  Box,
  Button,
  Checkbox,
  Flex,
  FormControl,
  FormLabel,
  Heading,
  Input,
  InputGroup,
  InputRightElement,
  Link,
  Stack,
  Text,
  useToast,
} from "@chakra-ui/react";
import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import { login } from "../Redux/AuthReducer/action";

const Login = () => {
  const dispatch = useDispatch();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const comingFrom = location.state?.from?.pathname || "/";
  // const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [eye, setEye] = useState(false);

  const handleEye = () => {
    setEye((prev) => !prev);
  };
  const loginHandler = () => {
    if (email && password) {
      const params = {
        email,
        password,
      };

      dispatch(login(params)).then((res) => {
        if (res?.payload?.msg === "login successfully") {
          toast({
            title: "Login Success",
            description: "You are successfully logged in",
            status: "success",
            duration: 3000,
            isClosable: true,
            position: "top",
          });
          navigate(comingFrom, { replace: true });
        } else {
          toast({
            title:
              res?.payload?.response?.data?.msg ||
              res?.payload?.msg ||
              res?.payload?.message ||
              "Login failed. Check the API configuration and try again.",
            status: "error",
            duration: 3000,
            isClosable: true,
            position: "top",
          });
        }
      });
    }
  };

  return (
    <Flex minH={"100vh"} align={"center"} justify={"center"}>
      <Stack
        spacing={8}
        mx={"auto"}
        maxW={"lg"}
        width={{ base: "calc(100% - 2rem)", sm: "100%" }}
        py={{ base: 6, sm: 12 }}
        px={{ base: 4, sm: 6 }}
        color={"white"}
        borderRadius={"2rem"}
        bg={"#4e4b58"}
      >
        <Stack align={"center"}>
          <Heading fontSize={"4xl"}>Sign in to your account</Heading>
        </Stack>
        <Box width="100%" rounded={"lg"} boxShadow={"lg"} p={{ base: 4, sm: 8 }}>
          <Stack spacing={4}>
            <FormControl id="email" isRequired>
              <FormLabel>Email</FormLabel>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </FormControl>
            <FormControl id="password" isRequired>
              <FormLabel>Password</FormLabel>
              <InputGroup>
                <Input
                  type={eye ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <InputRightElement h={"full"}>
                  <Button variant={"ghost"} onClick={handleEye}>
                    <ViewIcon />
                  </Button>
                </InputRightElement>
              </InputGroup>
            </FormControl>
            <Stack spacing={10}>
              <Stack
                direction={{ base: "column", sm: "row" }}
                align={"start"}
                justify={"space-between"}
              >
                <Checkbox>Remember me</Checkbox>
                <Link color={"#2cb2ba"}>Forgot password?</Link>
              </Stack>
              <Button
                bg={"#e4e7e4"}
                color={"black"}
                _hover={{
                  bg: "white",
                }}
                onClick={loginHandler}
              >
                Sign in
              </Button>
            </Stack>
            <Stack pt={6}>
              <Text align={"center"}>
                Don't have an account?{" "}
                <RouterLink to="/signup" color={"blue.400"}>
                  Signup
                </RouterLink>
              </Text>
            </Stack>
          </Stack>
        </Box>
      </Stack>
    </Flex>
  );
};

export default Login;
