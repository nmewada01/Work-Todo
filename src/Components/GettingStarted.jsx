import {
  Button,
  ListItem,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
  UnorderedList,
  useDisclosure,
} from "@chakra-ui/react";
import React, { useEffect } from "react";
import { getLocalData, saveLocalData } from "../utils/localStorage";

const GettingStarted = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const email = getLocalData("userCredentials") || "user";
  const storageKey = `workTodoGuideSeen:${email}`;

  useEffect(() => {
    if (!getLocalData(storageKey)) {
      onOpen();
    }
  }, [onOpen, storageKey]);

  const closeGuide = () => {
    saveLocalData(storageKey, "true");
    onClose();
  };

  return (
    <>
      <Button
        color="navy"
        variant="outline"
        size="sm"
        width="100%"
        mb={2}
        onClick={onOpen}
      >
        How to use
      </Button>
      <Modal isOpen={isOpen} onClose={closeGuide} isCentered>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Welcome to Work Todo</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text mb={3}>
              Keep work clear and manageable: capture it, make a small plan, and
              move it forward one step at a time.
            </Text>
            <UnorderedList spacing={2} pl={2}>
              <ListItem>
                Select <strong>Create New Task</strong> to add work with a
                title, description, status, tags, due date, and priority.
              </ListItem>
              <ListItem>
                Drag a task by its handle between columns to update its status.
                Use the edit icon to change details or manage subtasks.
              </ListItem>
              <ListItem>
                Check off subtasks as you complete them. Move tasks through
                Todo, In-progress, and Done as your work moves forward.
              </ListItem>
              <ListItem>
                Choose tags in the sidebar to focus on a particular kind of
                work.
              </ListItem>
              <ListItem>
                Tasks due today or overdue show an in-app reminder while
                Work Todo is open. Visit Progress Overview to review task
                totals and completions.
              </ListItem>
            </UnorderedList>
          </ModalBody>
          <ModalFooter>
            <Button colorScheme="blue" onClick={closeGuide}>
              Let&apos;s get started
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};

export default GettingStarted;
