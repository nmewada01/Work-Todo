import {
  Alert,
  AlertIcon,
  Box,
  Button,
  Flex,
  Heading,
  SimpleGrid,
  Spinner,
  Text,
} from "@chakra-ui/react";
import React, { useEffect, useState } from "react";
import apiClient from "../utils/apiClient";
import { getLocalDateKey } from "../utils/dates";
import DueTaskReminders from "../Components/DueTaskReminders";

const statusCards = [
  { status: "todo", label: "To do", color: "blue.500" },
  { status: "in-progress", label: "In progress", color: "orange.400" },
  { status: "done", label: "Completed", color: "green.500" },
];

const formatDate = (date) =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00.000Z`));

const ProgressOverview = () => {
  const [progress, setProgress] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [today, setToday] = useState(getLocalDateKey());

  useEffect(() => {
    const timer = setInterval(() => {
      setToday((currentDate) => {
        const nextDate = getLocalDateKey();
        return currentDate === nextDate ? currentDate : nextDate;
      });
    }, 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let isCurrent = true;
    setIsLoading(true);
    setHasError(false);

    apiClient
      .get(`/dashboard/progress?today=${today}`)
      .then((response) => {
        if (isCurrent) setProgress(response.data);
      })
      .catch(() => {
        if (isCurrent) setHasError(true);
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [retryCount, today]);

  const activeTotal = progress
    ? Object.values(progress.activeCounts).reduce((total, count) => total + count, 0)
    : 0;
  const weeklyCompletions = progress
    ? progress.completions.reduce((total, day) => total + day.count, 0)
    : 0;
  const maxDailyCompletions = progress
    ? Math.max(1, ...progress.completions.map((day) => day.count))
    : 1;

  return (
    <Box
      flex="1"
      minW={0}
      width="100%"
      height={{ base: "auto", lg: "calc(100dvh - 2rem)" }}
      minH={{ base: "calc(100dvh - 4.5rem)", lg: "500px" }}
      overflowY={{ base: "visible", lg: "auto" }}
      padding={{ base: 4, md: 8 }}
      bg="#4e4b58"
      color="white"
    >
      <Flex justify="space-between" align="center" mb={6} gap={4}>
        <Box>
          <Heading size="lg">Progress overview</Heading>
          <Text mt={1} color="whiteAlpha.800">
            See what is active and how much you have completed this week.
          </Text>
        </Box>
        <Button
          color="white"
          bg="teal.700"
          _hover={{ bg: "teal.800" }}
          _disabled={{ bg: "teal.700", color: "whiteAlpha.800", opacity: 0.75 }}
          onClick={() => setRetryCount((count) => count + 1)}
          isLoading={isLoading}
          isDisabled={isLoading}
        >
          Refresh
        </Button>
      </Flex>

      {progress && <DueTaskReminders tasks={progress.dueTasks || []} />}

      {hasError && (
        <Alert status="error" mb={5} borderRadius="md">
          <AlertIcon />
          Could not load progress. Check your connection and try again.
        </Alert>
      )}

      {isLoading && !progress ? (
        <Flex justify="center" py={16}>
          <Spinner size="xl" color="white" />
        </Flex>
      ) : progress ? (
        <>
          <SimpleGrid columns={{ base: 1, sm: 3 }} spacing={4} mb={8}>
            {statusCards.map(({ status, label, color }) => (
              <Box
                key={status}
                bg="white"
                color="gray.800"
                borderRadius="lg"
                p={5}
                borderTop="4px solid"
                borderColor={color}
              >
                <Text fontSize="sm" color="gray.600">{label}</Text>
                <Text fontSize="3xl" fontWeight="bold" aria-label={`${label} tasks`}>
                  {progress.activeCounts[status]}
                </Text>
              </Box>
            ))}
          </SimpleGrid>

          <Box bg="white" color="gray.800" borderRadius="lg" p={{ base: 4, md: 6 }}>
            <Flex
              justify="space-between"
              align={{ base: "flex-start", sm: "center" }}
              direction={{ base: "column", sm: "row" }}
              gap={2}
              mb={5}
            >
              <Box>
                <Heading size="md">Completed tasks</Heading>
                <Text color="gray.600" fontSize="sm" mt={1}>
                  Tasks still marked done, by their latest completion date
                  (last 7 days)
                </Text>
              </Box>
              <Text fontWeight="bold" fontSize="lg">
                {weeklyCompletions} this week
              </Text>
            </Flex>

            <SimpleGrid
              columns={7}
              spacing={{ base: 1, sm: 3 }}
              alignItems="end"
              aria-label="Completed tasks by day in the last seven days"
            >
              {progress.completions.map(({ date, count }) => {
                const barHeight =
                  count === 0 ? "0%" : `${Math.max(12, (count / maxDailyCompletions) * 100)}%`;
                return (
                  <Flex
                    key={date}
                    role="img"
                    aria-label={`${formatDate(date)}: ${count} ${
                      count === 1 ? "task" : "tasks"
                    } completed`}
                    direction="column"
                    align="center"
                    minW={0}
                  >
                    <Text fontSize="xs" color="gray.600" mb={1}>
                      {count}
                    </Text>
                    <Flex
                      align="flex-end"
                      height={{ base: "120px", md: "180px" }}
                      width="100%"
                      bg="gray.100"
                      borderRadius="sm"
                      overflow="hidden"
                    >
                      <Box
                        width="100%"
                        height={barHeight}
                        bg="teal.500"
                        borderTopRadius="sm"
                        transition="height 180ms ease"
                      />
                    </Flex>
                    <Text fontSize="xs" color="gray.600" mt={2}>
                      {formatDate(date)}
                    </Text>
                  </Flex>
                );
              })}
            </SimpleGrid>
          </Box>

          <Text mt={4} fontSize="sm" color="whiteAlpha.800">
            Completion history starts from this update; earlier status changes
            were not recorded. {activeTotal} active tasks are included in the
            status totals.
          </Text>
        </>
      ) : null}
    </Box>
  );
};

export default ProgressOverview;
