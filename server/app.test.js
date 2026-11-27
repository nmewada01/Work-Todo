const assert = require("node:assert/strict");
const { after, afterEach, before, beforeEach, describe, test } = require("node:test");
const mongoose = require("mongoose");
const { MongoMemoryReplSet } = require("mongodb-memory-server");
const request = require("supertest");
const { createApp } = require("./app");
const { User, Task, TaskStatusEvent, Tag } = require("./models");

const jwtSecret = "test-only-secret-that-is-long-enough";

describe("Work Todo API", () => {
  let app;
  let mongoReplicaSet;

  before(async () => {
    mongoReplicaSet = await MongoMemoryReplSet.create({
      replSet: { count: 1 },
    });
  });

  beforeEach(async () => {
    await mongoose.connect(mongoReplicaSet.getUri(), {
      dbName: "work_todo_test",
    });
    await Promise.all([
      User.init(),
      Task.init(),
      TaskStatusEvent.init(),
      Tag.init(),
    ]);
    await Promise.all([
      User.deleteMany({}),
      Task.deleteMany({}),
      TaskStatusEvent.deleteMany({}),
      Tag.deleteMany({}),
    ]);
    app = createApp({ jwtSecret });
  });

  afterEach(async () => {
    await mongoose.disconnect();
  });

  after(async () => {
    await mongoReplicaSet.stop();
  });

  const createAccount = async (overrides = {}) => {
    const account = {
      name: "Test User",
      username: "testuser",
      email: "test@example.com",
      password: "Password1!",
      mobile: "1234567890",
      ...overrides,
    };
    const signup = await request(app).post("/auth/signup").send(account);
    assert.equal(signup.status, 201);

    const login = await request(app)
      .post("/auth/login")
      .send({ email: account.email, password: account.password });
    assert.equal(login.status, 200);
    assert.equal(typeof login.body.token, "string");
    return { ...account, token: login.body.token };
  };

  test("signs up, verifies passwords, and returns the authenticated profile", async () => {
    const account = await createAccount();
    const profile = await request(app)
      .get(`/auth/${encodeURIComponent(account.email)}`)
      .set("Authorization", `Bearer ${account.token}`)
      .expect(200);

    assert.deepEqual(profile.body, {
      name: account.name,
      username: account.username,
      email: account.email,
      mobile: account.mobile,
    });

    await request(app)
      .post("/auth/login")
      .send({ email: account.email, password: "wrong-password" })
      .expect(401);
    await request(app)
      .post("/auth/signup")
      .send(account)
      .expect(409);
  });

  test("isolates task and tag reads and writes by authenticated user", async () => {
    const owner = await createAccount();
    const otherUser = await createAccount({
      name: "Other User",
      username: "otheruser",
      email: "other@example.com",
    });
    const createdTask = await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${owner.token}`)
      .send({
        title: "Private task",
        description: "Only visible to its owner",
        task_status: "todo",
        tags: ["Work"],
        subTasks: [{ subTaskTitle: "First step", status: false }],
      })
      .expect(201);
    const createdTag = await request(app)
      .post("/tagList")
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ tag: "Private" })
      .expect(201);

    assert.match(createdTask.body.id, /^[a-f\d]{24}$/i);
    assert.match(createdTag.body.id, /^[a-f\d]{24}$/i);

    const ownerTasks = await request(app)
      .get("/tasks")
      .set("Authorization", `Bearer ${owner.token}`)
      .expect(200);
    const otherTasks = await request(app)
      .get("/tasks")
      .set("Authorization", `Bearer ${otherUser.token}`)
      .expect(200);
    const otherTags = await request(app)
      .get("/tagList")
      .set("Authorization", `Bearer ${otherUser.token}`)
      .expect(200);

    assert.equal(ownerTasks.body.length, 1);
    assert.deepEqual(
      {
        title: ownerTasks.body[0].title,
        tags: ownerTasks.body[0].tags,
        subTasks: ownerTasks.body[0].subTasks,
      },
      {
        title: "Private task",
        tags: ["Work"],
        subTasks: [{ subTaskTitle: "First step", status: false }],
      }
    );
    assert.deepEqual(otherTasks.body, []);
    assert.deepEqual(
      otherTags.body.map(({ tag, isDefault }) => ({ tag, isDefault })),
      [
        { tag: "Official", isDefault: true },
        { tag: "Others", isDefault: true },
        { tag: "Personal", isDefault: true },
      ]
    );

    await request(app)
      .patch(`/tasks/${createdTask.body.id}`)
      .set("Authorization", `Bearer ${otherUser.token}`)
      .send({ task_status: "done" })
      .expect(404);
    const updatedTask = await request(app)
      .patch(`/tasks/${createdTask.body.id}`)
      .set("Authorization", `Bearer ${owner.token}`)
      .send({
        task_status: "in-progress",
        subTasks: [{ subTaskTitle: "First step", status: true }],
      })
      .expect(200);
    assert.equal(updatedTask.body.task_status, "in-progress");
    assert.equal(updatedTask.body.subTasks[0].status, true);
    await request(app)
      .delete(`/tagList/${createdTag.body.id}`)
      .set("Authorization", `Bearer ${otherUser.token}`)
      .expect(404);
    const defaultTag = otherTags.body.find((tag) => tag.tag === "Others");
    await request(app)
      .delete(`/tagList/${defaultTag.id}`)
      .set("Authorization", `Bearer ${otherUser.token}`)
      .expect(409);
    await request(app)
      .patch("/tasks/not-an-object-id")
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ task_status: "done" })
      .expect(400);
  });

  test("repairs built-in tags for existing accounts when the tag list loads", async () => {
    const account = await createAccount();
    const userId = require("jsonwebtoken").decode(account.token).sub;
    await Tag.deleteMany({ user: userId, tag: { $in: ["Personal", "Official"] } });
    await Tag.updateOne(
      { user: userId, tag: "Others" },
      { $set: { isDefault: false } }
    );

    const tags = await request(app)
      .get("/tagList")
      .set("Authorization", `Bearer ${account.token}`)
      .expect(200);

    assert.deepEqual(
      tags.body.map(({ tag, isDefault }) => ({ tag, isDefault })),
      [
        { tag: "Official", isDefault: true },
        { tag: "Others", isDefault: true },
        { tag: "Personal", isDefault: true },
      ]
    );
  });

  test("deduplicates existing tags and rejects case-insensitive duplicates", async () => {
    const account = await createAccount();
    const userId = require("jsonwebtoken").decode(account.token).sub;
    await Tag.create([
      { user: userId, tag: "Research" },
      { user: userId, tag: "research" },
    ]);

    const tags = await request(app)
      .get("/tagList")
      .set("Authorization", `Bearer ${account.token}`)
      .expect(200);
    assert.equal(
      tags.body.filter((item) => item.tag.toLowerCase() === "research").length,
      1
    );

    await request(app)
      .post("/tagList")
      .set("Authorization", `Bearer ${account.token}`)
      .send({ tag: "RESEARCH" })
      .expect(409);
  });

  test("archives and restores tasks without deleting them or exposing them to other users", async () => {
    const owner = await createAccount();
    const otherUser = await createAccount({
      name: "Other User",
      username: "otheruser",
      email: "other@example.com",
    });
    const createdTask = await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ title: "Keep for later" })
      .expect(201);

    const archivedTask = await request(app)
      .patch(`/tasks/${createdTask.body.id}`)
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ isArchived: true })
      .expect(200);
    assert.equal(archivedTask.body.isArchived, true);
    assert.ok(archivedTask.body.archivedAt);

    const activeTasks = await request(app)
      .get("/tasks")
      .set("Authorization", `Bearer ${owner.token}`)
      .expect(200);
    const archivedTasks = await request(app)
      .get("/tasks?archived=true")
      .set("Authorization", `Bearer ${owner.token}`)
      .expect(200);
    const otherUsersArchivedTasks = await request(app)
      .get("/tasks?archived=true")
      .set("Authorization", `Bearer ${otherUser.token}`)
      .expect(200);
    assert.deepEqual(activeTasks.body, []);
    assert.equal(archivedTasks.body[0].id, createdTask.body.id);
    assert.deepEqual(otherUsersArchivedTasks.body, []);

    const restoredTask = await request(app)
      .patch(`/tasks/${createdTask.body.id}`)
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ isArchived: false })
      .expect(200);
    assert.equal(restoredTask.body.isArchived, false);
    assert.equal(restoredTask.body.archivedAt, null);
    const restoredTasks = await request(app)
      .get("/tasks")
      .set("Authorization", `Bearer ${owner.token}`)
      .expect(200);
    assert.equal(restoredTasks.body[0].id, createdTask.body.id);

    await request(app)
      .patch(`/tasks/${createdTask.body.id}`)
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ isArchived: "true" })
      .expect(400);
    await request(app)
      .get("/tasks?archived=yes")
      .set("Authorization", `Bearer ${owner.token}`)
      .expect(400);
  });

  test("tracks current completion state and returns a private seven-day progress summary", async () => {
    const owner = await createAccount();
    const otherUser = await createAccount({
      name: "Other User",
      username: "otheruser",
      email: "other@example.com",
    });
    const taskToComplete = await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ title: "Complete this task" })
      .expect(201);
    const taskCreatedDone = await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ title: "Already completed", task_status: "done" })
      .expect(201);

    await request(app)
      .patch(`/tasks/${taskToComplete.body.id}`)
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ description: "Updated without a status change" })
      .expect(200);
    await request(app)
      .patch(`/tasks/${taskToComplete.body.id}`)
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ task_status: "todo" })
      .expect(200);
    assert.equal(
      await TaskStatusEvent.countDocuments({
        user: require("jsonwebtoken").decode(owner.token).sub,
      }),
      2
    );

    await request(app)
      .patch(`/tasks/${taskToComplete.body.id}`)
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ task_status: "in-progress" })
      .expect(200);
    await request(app)
      .patch(`/tasks/${taskToComplete.body.id}`)
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ task_status: "done" })
      .expect(200);
    const progressAfterCompletion = await request(app)
      .get("/dashboard/progress")
      .set("Authorization", `Bearer ${owner.token}`)
      .expect(200);
    assert.equal(
      progressAfterCompletion.body.completions.reduce(
        (total, day) => total + day.count,
        0
      ),
      2
    );

    await request(app)
      .patch(`/tasks/${taskToComplete.body.id}`)
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ task_status: "in-progress" })
      .expect(200);
    const progressAfterReopening = await request(app)
      .get("/dashboard/progress")
      .set("Authorization", `Bearer ${owner.token}`)
      .expect(200);
    assert.equal(
      progressAfterReopening.body.completions.reduce(
        (total, day) => total + day.count,
        0
      ),
      1
    );

    await request(app)
      .patch(`/tasks/${taskToComplete.body.id}`)
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ task_status: "done" })
      .expect(200);
    const progressAfterRecompletion = await request(app)
      .get("/dashboard/progress")
      .set("Authorization", `Bearer ${owner.token}`)
      .expect(200);
    assert.equal(
      progressAfterRecompletion.body.completions.reduce(
        (total, day) => total + day.count,
        0
      ),
      2
    );

    await request(app)
      .patch(`/tasks/${taskCreatedDone.body.id}`)
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ isArchived: true })
      .expect(200);
    await TaskStatusEvent.create({
      user: require("jsonwebtoken").decode(owner.token).sub,
      task: taskCreatedDone.body.id,
      fromStatus: "in-progress",
      toStatus: "done",
      changedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
    });

    const ownerProgress = await request(app)
      .get("/dashboard/progress")
      .set("Authorization", `Bearer ${owner.token}`)
      .expect(200);
    assert.deepEqual(ownerProgress.body.activeCounts, {
      todo: 0,
      "in-progress": 0,
      done: 1,
    });
    assert.equal(ownerProgress.body.completions.length, 7);
    assert.equal(
      ownerProgress.body.completions.reduce((total, day) => total + day.count, 0),
      2
    );
    assert.ok(
      ownerProgress.body.completions.every((day) =>
        /^\d{4}-\d{2}-\d{2}$/.test(day.date)
      )
    );

    const otherProgress = await request(app)
      .get("/dashboard/progress")
      .set("Authorization", `Bearer ${otherUser.token}`)
      .expect(200);
    assert.deepEqual(otherProgress.body.activeCounts, {
      todo: 0,
      "in-progress": 0,
      done: 0,
    });
    assert.equal(
      otherProgress.body.completions.reduce((total, day) => total + day.count, 0),
      0
    );

    await request(app)
      .delete(`/tasks/${taskToComplete.body.id}`)
      .set("Authorization", `Bearer ${owner.token}`)
      .expect(204);
    const progressAfterDelete = await request(app)
      .get("/dashboard/progress")
      .set("Authorization", `Bearer ${owner.token}`)
      .expect(200);
    assert.equal(
      progressAfterDelete.body.completions.reduce(
        (total, day) => total + day.count,
        0
      ),
      2
    );
  });

  test("validates due dates and priorities and returns only actionable due reminders", async () => {
    const account = await createAccount();
    const todayDate = new Date();
    const addDays = (days) => {
      const date = new Date(todayDate);
      date.setDate(date.getDate() + days);
      return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");
    };
    const today = addDays(0);
    const yesterday = addDays(-1);
    const tomorrow = addDays(1);
    const auth = { Authorization: `Bearer ${account.token}` };
    const createTask = async (task) =>
      request(app).post("/tasks").set(auth).send(task).expect(201);

    const dueToday = await createTask({
      title: "Due today",
      dueDate: today,
      priority: "high",
    });
    const overdue = await createTask({
      title: "Overdue",
      dueDate: yesterday,
      task_status: "in-progress",
    });
    await createTask({ title: "Due tomorrow", dueDate: tomorrow });
    await createTask({
      title: "Already completed",
      dueDate: today,
      task_status: "done",
    });
    const archived = await createTask({ title: "Archived", dueDate: today });
    await request(app)
      .patch(`/tasks/${archived.body.id}`)
      .set(auth)
      .send({ isArchived: true })
      .expect(200);

    assert.equal(dueToday.body.dueDate, today);
    assert.equal(dueToday.body.priority, "high");
    const updatedDueTask = await request(app)
      .patch(`/tasks/${dueToday.body.id}`)
      .set(auth)
      .send({ dueDate: null, priority: "low" })
      .expect(200);
    assert.equal(updatedDueTask.body.dueDate, null);
    assert.equal(updatedDueTask.body.priority, "low");
    await request(app)
      .patch(`/tasks/${dueToday.body.id}`)
      .set(auth)
      .send({ dueDate: "2026-02-30" })
      .expect(400);
    await request(app)
      .patch(`/tasks/${dueToday.body.id}`)
      .set(auth)
      .send({ priority: "urgent" })
      .expect(400);

    const progress = await request(app)
      .get(`/dashboard/progress?today=${today}`)
      .set(auth)
      .expect(200);
    assert.deepEqual(
      progress.body.dueTasks.map(({ title }) => title),
      ["Overdue"]
    );
    assert.equal(progress.body.dueTasks[0].id, overdue.body.id);
    await request(app)
      .get("/dashboard/progress?today=2026-02-30")
      .set(auth)
      .expect(400);
  });

  test("rejects unauthenticated access and invalid task updates", async () => {
    await request(app).get("/tasks").expect(401);
    await request(app).get("/dashboard/progress").expect(401);
    const account = await createAccount();
    await request(app)
      .post("/tasks")
      .set("Authorization", `Bearer ${account.token}`)
      .send({ title: "Bad status", task_status: "blocked" })
      .expect(400);
  });
});
