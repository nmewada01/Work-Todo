import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  Button,
  Stack,
  Text,
} from "@chakra-ui/react";

export function ProfileModal({ profileData }) {
  const { isOpen, onOpen, onClose } = useDisclosure();
  return (
    <>
      <Button color="navy" variant="link" onClick={onOpen}>
        View Profile
      </Button>

      <Modal isOpen={isOpen} onClose={onClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Your profile</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Stack spacing={3} pb={4}>
              <Text>
                <Text as="span" fontWeight="bold">Name: </Text>
                {profileData?.name || "Not available"}
              </Text>
              <Text>
                <Text as="span" fontWeight="bold">Username: </Text>
                {profileData?.username || "Not available"}
              </Text>
              <Text>
                <Text as="span" fontWeight="bold">Email: </Text>
                {profileData?.email || "Not available"}
              </Text>
              <Text>
                <Text as="span" fontWeight="bold">Mobile: </Text>
                {profileData?.mobile || "Not available"}
              </Text>
            </Stack>
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
}
