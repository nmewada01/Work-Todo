### Work Todo

Work Todo is a task board for organizing daily work. Create tasks, break them
into subtasks, group work with tags, and move tasks through Todo, In-progress,
and Done.

Tasks stay on the board while you update their status, check off or add
subtasks, and edit details in a side drawer. Archive tasks to clear the active
board without losing them, then restore them from the Archived view; permanent
deletion remains available in task details. Every account gets protected
Personal, Official, and Others categories, and can add custom tags; task data
remains private per user. Search task titles, details, and tags, filter by
status and category, and sort by update time, creation time, or title to keep a
busy board manageable. The Progress Overview shows current active task totals
and tasks still marked done, grouped by their latest completion date over the
past seven days; status history is recorded going forward, so older task
changes are not included. Tasks can also have a due date and low, medium, or
high priority. In-app reminders show active tasks
that are due today or overdue while the app is open.

### Tech stack

React, Redux, Chakra UI, Express, MongoDB Atlas, JWT authentication.

### Running locally

1. Create a MongoDB Atlas cluster and database user. Allow your development IP
   in Atlas Network Access.
2. Copy `.env.example` to `.env`, replace `MONGODB_URI` with your Atlas
   connection string, and set `JWT_SECRET` to a long random value. URL-encode
   special characters in the database user's password. Never commit `.env` or
   share its connection string.
3. In one terminal, run `npm run server` to connect to MongoDB Atlas and start
   the API on port 5001.
4. In another terminal, run `npm start` to start the React app on port 3000.

The API stores each user's tasks and tags separately. Existing accounts and
tasks from the old API or local PostgreSQL database are not imported; create a
new account after configuring MongoDB Atlas.

Run frontend tests with `npm test -- --watchAll=false`, backend API tests with
`npm run test:api` (uses an isolated in-memory MongoDB), or both with
`npm run test:all`.

### Screenshots

#### Sign in

![Sign-in page](docs/screenshots/sign-in.png)

- **Email and password:** Required credentials for an existing account.
- **Password visibility:** The eye icon reveals or hides the entered password.
- **Remember me:** Keeps the account selected for future visits.
- **Forgot password:** Opens the password recovery flow.
- **Sign in:** Authenticates the account and opens the task board.
- **Signup link:** Creates a new account instead.

#### Task board

![Work Todo task board](docs/screenshots/task-board.png)

- **Sidebar:** Shows the user profile, task creation action, active task count,
  progress page, category counts, and archived task count.
- **Search and sort controls:** Search titles, descriptions, or tags and sort
  tasks by status, update time, creation time, or title.
- **Kanban columns:** Separate cards by `Todo`, `In-progress`, and `Done`.
- **Task card:** Displays the title, status, due date, priority, categories,
  summary, and subtask count.
- **Edit and subtasks:** Use the edit icon to change task details. The subtask
  area tracks and adds checklist items.
- **Category counts:** `Official`, `Others`, `Personal`, and `Archived` show
  how many tasks belong to each view.

#### Create a task

![Create New Task modal](docs/screenshots/create-task.png)

- **Title:** The short, required name of the task.
- **Description:** Optional context or acceptance details.
- **Task Status:** Starts the task in `Todo`, `In-progress`, or `Done`.
- **Due date:** Shows the deadline on the task card and enables due reminders.
- **Priority:** Set work as low, medium, or high priority.
- **Categories and tags:** Choose `Official`, `Others`, or `Personal`, or add a
  custom tag.
- **Create:** Saves the task and places it in the selected status column.

#### Welcome guide

![Work Todo welcome guide](docs/screenshots/welcome-guide.png)

The welcome dialog introduces the main workflow:

1. Create a task with its title, description, status, due date, priority, and
   tags.
2. Drag task cards between columns or edit the status to move work through the
   board.
3. Complete subtasks, then mark the parent task as done.
4. Filter by category or custom tag to focus on a particular kind of work.
5. Use due reminders and Progress overview to check deadlines and completions.

#### Progress overview

![Progress overview](docs/screenshots/progress-overview.png)

- **Status totals:** Shows the number of tasks in `To do`, `In progress`, and
  `Completed`.
- **Weekly chart:** Displays tasks marked done in the latest status update
  for each of the past seven days.
- **Refresh:** Reloads the summary and chart.
- **History note:** Completion history starts when the status tracking feature
  becomes available; earlier changes are not reconstructed.

#### Archived tasks

![Archived tasks view](docs/screenshots/archived-tasks.png)

- **Archived board:** Only archived tasks appear in this view.
- **Status columns:** Archived tasks remain grouped by their last active status.
- **Search and filters:** Narrow the archive by text, status, tag, or update
  time.
- **Restore:** Open task details and restore the task to the active board.
