import React, { useEffect } from "react";
import { Avatar, Box, Button, Flex, Text } from "@chakra-ui/react";
import { useDispatch, useSelector } from "react-redux";
import { profile } from "../Redux/AuthReducer/action";
import { getLocalData } from "../utils/localStorage";
import { ProfileModal } from "../Modals/profileModal";

// const Profile = () => {
//   const dispatch = useDispatch();
//   const profileData = useSelector((state) => state.AuthReducer?.profileData);
//   useEffect(() => {
//     if (profileData?.length === 0) {
//       const token = localStorage.getItem("token");
//       const payload = {
//         username:"nmewada01",
//         token,
//       };

//       dispatch(profile(payload));
//     }
//   }, [dispatch, profileData?.length, profileData]);

const Profile = () => {
  const dispatch = useDispatch();
  const profileData = useSelector((state) => state?.AuthReducer?.profileData);
  const hasFetchedProfile = useSelector(
    (state) => state?.AuthReducer?.hasFetchedProfile
  );
  const isProfileLoading = useSelector(
    (state) => state?.AuthReducer?.isProfileLoading
  );
  const isProfileError = useSelector(
    (state) => state?.AuthReducer?.isProfileError
  );
  const email = getLocalData("userCredentials");
  const token = getLocalData("token");

  useEffect(() => {
    if (!hasFetchedProfile && !isProfileLoading && email && token) {
      dispatch(profile({ email, token }));
    }
  }, [dispatch, email, hasFetchedProfile, isProfileLoading, token]);

  return (
    <Box>
      <Flex direction="row" padding="0.5rem">
        <Box width="30%">
          <Avatar name={profileData?.name || "User"} />
        </Box>
        <Flex direction="column" width="70%">
          <Text fontWeight="bold" fontSize="18px">
            {profileData?.name || (isProfileLoading ? "Loading profile..." : "Profile")}
          </Text>
        </Flex>
      </Flex>
      <Box textAlign="right" paddingRight="0.5rem">
        {isProfileError && (
          <Button
            color="navy"
            size="xs"
            variant="link"
            onClick={() => dispatch(profile({ email, token }))}
          >
            Retry profile
          </Button>
        )}
        <ProfileModal profileData={profileData} />
      </Box>
    </Box>
  );
};

export default Profile;
