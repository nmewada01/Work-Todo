import { filterAndSortTasks } from "./taskFilters";

const tasks = [
  {
    id: "older",
    title: "Plan the release",
    description: "Prepare rollout notes",
    task_status: "todo",
    tags: ["Official"],
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-02T00:00:00.000Z",
  },
  {
    id: "newer",
    title: "Review expenses",
    description: "Check monthly report",
    task_status: "done",
    tags: ["Personal"],
    createdAt: "2026-01-03T00:00:00.000Z",
    updatedAt: "2026-01-04T00:00:00.000Z",
  },
  {
    id: "middle",
    title: "Write release report",
    description: "Share with the team",
    task_status: "in-progress",
    tags: ["official"],
    createdAt: "2026-01-02T00:00:00.000Z",
    updatedAt: "2026-01-03T00:00:00.000Z",
  },
];

test("searches task title, description, and tags without case sensitivity", () => {
  expect(
    filterAndSortTasks(tasks, { query: "ROLLOUT" }).map((task) => task.id)
  ).toEqual(["older"]);
  expect(
    filterAndSortTasks(tasks, { query: "personal" }).map((task) => task.id)
  ).toEqual(["newer"]);
});

test("combines status and tag filters and sorts the matching tasks", () => {
  expect(
    filterAndSortTasks(tasks, {
      selectedTags: ["OFFICIAL"],
      status: "in-progress",
    }).map((task) => task.id)
  ).toEqual(["middle"]);
});

test("sorts by newest update, oldest update, creation date, and title", () => {
  expect(
    filterAndSortTasks(tasks, { sortBy: "updated-newest" }).map((task) => task.id)
  ).toEqual(["newer", "middle", "older"]);
  expect(
    filterAndSortTasks(tasks, { sortBy: "updated-oldest" }).map((task) => task.id)
  ).toEqual(["older", "middle", "newer"]);
  expect(
    filterAndSortTasks(tasks, { sortBy: "created-newest" }).map((task) => task.id)
  ).toEqual(["newer", "middle", "older"]);
  expect(
    filterAndSortTasks(tasks, { sortBy: "title-asc" }).map((task) => task.id)
  ).toEqual(["older", "newer", "middle"]);
});
