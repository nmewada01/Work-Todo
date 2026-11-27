const normalize = (value) => String(value || "").trim().toLowerCase();

const taskMatchesSearch = (task, query) => {
  const searchTerm = normalize(query);
  if (!searchTerm) return true;

  return [task.title, task.description, ...(task.tags || [])].some((value) =>
    normalize(value).includes(searchTerm)
  );
};

const taskMatchesTags = (task, selectedTags) => {
  if (!selectedTags.length) return true;
  const taskTags = (task.tags || []).map(normalize);
  return selectedTags.some((tag) => taskTags.includes(normalize(tag)));
};

const compareByUpdatedAt = (left, right) =>
  new Date(right.updatedAt || right.createdAt || 0) -
  new Date(left.updatedAt || left.createdAt || 0);

const compareByCreatedAt = (left, right) =>
  new Date(right.createdAt || 0) - new Date(left.createdAt || 0);

const sortComparators = {
  "updated-newest": compareByUpdatedAt,
  "updated-oldest": (left, right) => compareByUpdatedAt(right, left),
  "created-newest": compareByCreatedAt,
  "title-asc": (left, right) =>
    String(left.title || "").localeCompare(String(right.title || ""), undefined, {
      sensitivity: "base",
    }),
};

const filterAndSortTasks = (
  tasks,
  { query = "", selectedTags = [], status = "all", sortBy = "updated-newest" } = {}
) => {
  const comparator = sortComparators[sortBy] || sortComparators["updated-newest"];

  return tasks
    .filter(
      (task) =>
        (status === "all" || task.task_status === status) &&
        taskMatchesTags(task, selectedTags) &&
        taskMatchesSearch(task, query)
    )
    .map((task, index) => ({ task, index }))
    .sort(
      (left, right) =>
        comparator(left.task, right.task) || left.index - right.index
    )
    .map(({ task }) => task);
};

export { filterAndSortTasks };
