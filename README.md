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

### Tasks : 


![a](https://user-images.githubusercontent.com/101567054/210246268-daa3c4bd-8d50-4ceb-97ca-dac67de88034.png)





## SubTasks : 

![b](https://user-images.githubusercontent.com/101567054/210246281-2c2bb103-af13-4863-916c-6dd2417c7366.png)



## Authentication

![d](https://user-images.githubusercontent.com/101567054/210246370-64cba624-f4f4-4b21-b130-d63c87ca01ca.png)

<h1>If you Like Give it a</h1> <img  width="100px" src="https://camo.githubusercontent.com/959f0851ab4758d4d2006c8908a5dd7617112fd8e9d4f0a061bb83a6796ce837/68747470733a2f2f75706c6f61642e77696b696d656469612e6f72672f77696b6970656469612f636f6d6d6f6e732f7468756d622f392f39392f537461725f69636f6e5f7374796c697a65642e7376672f35313270782d537461725f69636f6e5f7374796c697a65642e7376672e706e67"/>
