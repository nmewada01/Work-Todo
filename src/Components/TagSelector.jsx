import {
  Button,
  Checkbox,
  CheckboxGroup,
  Flex,
  FormControl,
  FormLabel,
  Input,
  Stack,
  useToast,
} from "@chakra-ui/react";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addTag } from "../Redux/AppReducer/action";
import { ADD_TAG_SUCCESS } from "../Redux/AppReducer/actionTypes";

const TagSelector = ({ value, onChange, resetKey }) => {
  const dispatch = useDispatch();
  const toast = useToast();
  const tagList = useSelector((state) => state.AppReducer.tags);
  const [newTag, setNewTag] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    setNewTag("");
  }, [resetKey]);

  const addCustomTag = async (event) => {
    event.preventDefault();
    const tagName = newTag.trim();
    if (!tagName) return;

    if (
      tagList.some((tag) => tag.tag.toLowerCase() === tagName.toLowerCase())
    ) {
      toast({
        title: "That tag already exists",
        status: "warning",
        duration: 2500,
        isClosable: true,
      });
      return;
    }

    setIsAdding(true);
    const result = await dispatch(addTag(tagName));
    setIsAdding(false);
    if (result?.type !== ADD_TAG_SUCCESS) {
      toast({
        title:
          result?.payload?.response?.data?.msg ||
          result?.payload?.message ||
          "Couldn't add this tag",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    onChange([...value, result.payload.tag]);
    setNewTag("");
  };

  return (
    <Stack spacing={3}>
      <FormControl>
        <FormLabel mb={2}>Categories</FormLabel>
        <CheckboxGroup value={value} onChange={onChange}>
          <Stack direction="row" flexWrap="wrap" spacing={4}>
            {tagList.map((tag) => (
              <Checkbox key={tag.id} value={tag.tag}>
                {tag.tag}
              </Checkbox>
            ))}
          </Stack>
        </CheckboxGroup>
      </FormControl>
      <form onSubmit={addCustomTag}>
        <Flex gap={2}>
          <Input
            aria-label="New tag name"
            size="sm"
            placeholder="Add your own tag"
            maxLength={50}
            value={newTag}
            onChange={(event) => setNewTag(event.target.value)}
          />
          <Button
            type="submit"
            size="sm"
            isLoading={isAdding}
            isDisabled={!newTag.trim()}
          >
            Add tag
          </Button>
        </Flex>
      </form>
    </Stack>
  );
};

export default TagSelector;
