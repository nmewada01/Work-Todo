import { Container } from "@chakra-ui/react";
import "./App.css";
import MainRoutes from "./Pages/MainRoutes";

function App() {
  return (
    <Container
      width="100%"
      maxW="100%"
      minW={0}
      minH="100dvh"
      px={0}
      bg="#e4e7e4"
      fontFamily="cursive"
    >
      <MainRoutes />
    </Container>
  );
}

export default App;
