import { render, screen } from "@testing-library/react";
import { ChakraProvider } from "@chakra-ui/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import store from "./Redux/store";
import Login from "./Pages/Login";

test("renders the login page", () => {
  render(
    <MemoryRouter>
      <Provider store={store}>
        <ChakraProvider>
          <Login />
        </ChakraProvider>
      </Provider>
    </MemoryRouter>
  );

  expect(
    screen.getByRole("heading", { name: /sign in to your account/i })
  ).toBeInTheDocument();
});
