const bcrypt = require("bcryptjs");
const cors = require("cors");
const express = require("express");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { createAuthenticateToken } = require("./auth");
const defaultModels = require("./models");

const validStatuses = new Set(["todo", "in-progress", "done"]);
const defaultTagNames = ["Personal", "Official", "Others"];
const objectIdPattern = /^[a-f\d]{24}$/i;

const createHttpError = (status, message) =>
  Object.assign(new Error(message), { status });

const asyncRoute = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

const normalizeEmail = (email) =>
  typeof email === "string" ? email.trim().toLowerCase() : "";

const requiredString = (value, label, maxLength) => {
  if (
    typeof value !== "string" ||
    !value.trim() ||
    value.trim().length > maxLength
  ) {
    throw createHttpError(
      400,
      `${label} is required and must be at most ${maxLength} characters`
    );
  }
  return value.trim();
};

const normalizeDueDate = (value) => {
  if (value === null || value === "") return null;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw createHttpError(400, "Due date must be a valid YYYY-MM-DD date");
  }
  const parsedDate = new Date(`${value}T00:00:00.000Z`);
  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== value
  ) {
    throw createHttpError(400, "Due date must be a valid YYYY-MM-DD date");
  }
  return value;
};

const normalizePriority = (value) => {
  if (!["low", "medium", "high"].includes(value)) {
    throw createHttpError(400, "Priority must be low, medium, or high");
  }
  return value;
};

const normalizeTags = (tags) => {
  if (
    !Array.isArray(tags) ||
    tags.some(
      (tag) => typeof tag !== "string" || !tag.trim() || tag.length > 50
    )
  ) {
    throw createHttpError(400, "Tags must be an array of non-empty strings");
  }
  return [...new Set(tags.map((tag) => tag.trim()))];
};

const normalizeSubtasks = (subTasks) => {
  if (
    !Array.isArray(subTasks) ||
    subTasks.some(
      (task) =>
        !task ||
        typeof task.subTaskTitle !== "string" ||
        !task.subTaskTitle.trim() ||
        typeof task.status !== "boolean"
    )
  ) {
    throw createHttpError(
      400,
      "Subtasks must have a title and completion status"
    );
  }
  return subTasks.map((task) => ({
    subTaskTitle: task.subTaskTitle.trim(),
    status: task.status,
  }));
};

const objectIdFromRequest = (value, label) => {
  if (typeof value !== "string" || !objectIdPattern.test(value)) {
    throw createHttpError(400, `Invalid ${label} id`);
  }
  return new mongoose.Types.ObjectId(value);
};

const serializeTask = (task) => {
  const { _id, ...fields } = task.toObject();
  delete fields.user;
  return { ...fields, id: _id.toString() };
};

const serializeTag = (tag) => ({
  id: tag._id.toString(),
  tag: tag.tag,
  isDefault: tag.isDefault,
});

const uniqueTagsByName = (tags) => {
  const seen = new Set();
  return tags.filter((tag) => {
    const name = tag.tag.trim().toLowerCase();
    if (seen.has(name)) {
      return false;
    }
    seen.add(name);
    return true;
  });
};

const ensureDefaultTags = (Tag, userId) =>
  Tag.bulkWrite(
    defaultTagNames.map((tag) => ({
      updateOne: {
        filter: { user: userId, tag },
        update: {
          $set: { isDefault: true },
          $setOnInsert: { user: userId, tag },
        },
        upsert: true,
      },
    }))
  );

const createApp = ({
  models = defaultModels,
  jwtSecret = process.env.JWT_SECRET,
} = {}) => {
  if (!jwtSecret) {
    throw new Error("JWT_SECRET must be configured");
  }

  const { User, Task, TaskStatusEvent, Tag } = models;
  const app = express();
  const allowedOrigins = new Set(
    (process.env.CORS_ORIGIN || "http://localhost:3000")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean)
  );
  const authenticate = createAuthenticateToken(jwtSecret);
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        const isLocalDevelopmentOrigin =
          process.env.NODE_ENV !== "production" &&
          /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin || "");
        if (!origin || allowedOrigins.has(origin) || isLocalDevelopmentOrigin) {
          return callback(null, true);
        }
        return callback(createHttpError(403, "Origin is not allowed"));
      },
    })
  );
  app.use(express.json({ limit: "100kb" }));

  app.get(
    "/health",
    asyncRoute(async (_req, res) => {
      if (mongoose.connection.readyState !== 1) {
        throw createHttpError(503, "Database is not connected");
      }
      await mongoose.connection.db.admin().ping();
      res.json({ status: "ok" });
    })
  );

  app.post(
    "/auth/signup",
    authLimiter,
    asyncRoute(async (req, res) => {
      const name = requiredString(req.body?.name, "Name", 100);
      const username = requiredString(
        req.body?.username,
        "Username",
        50
      ).toLowerCase();
      const email = normalizeEmail(req.body?.email);
      const password = req.body?.password;
      const mobile = String(req.body?.mobile || "").trim();

      if (!/^\S+@\S+\.\S+$/.test(email)) {
        throw createHttpError(400, "A valid email is required");
      }
      if (typeof password !== "string" || password.length < 6 || password.length > 128) {
        throw createHttpError(400, "Password must be between 6 and 128 characters");
      }
      if (!mobile || mobile.length > 30) {
        throw createHttpError(400, "Mobile number is required");
      }

      const passwordHash = await bcrypt.hash(password, 12);
      let user;
      try {
        user = await User.create({
          name,
          username,
          email,
          passwordHash,
          mobile,
        });
      } catch (error) {
        if (error.code === 11000) {
          throw createHttpError(
            409,
            "An account with that email or username already exists"
          );
        }
        throw error;
      }

      try {
        await ensureDefaultTags(Tag, user._id);
      } catch (error) {
        await User.deleteOne({ _id: user._id });
        throw error;
      }

      res.status(201).json({ msg: "signup successfully" });
    })
  );

  app.post(
    "/auth/login",
    authLimiter,
    asyncRoute(async (req, res) => {
      const email = normalizeEmail(req.body?.email);
      const password = req.body?.password;
      if (!email || typeof password !== "string") {
        throw createHttpError(400, "Email and password are required");
      }

      const user = await User.findOne({ email }).select("+passwordHash");
      if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        throw createHttpError(401, "Invalid email or password");
      }

      const token = jwt.sign({ sub: user._id.toString() }, jwtSecret, {
        expiresIn: "7d",
      });
      res.json({ msg: "login successfully", token });
    })
  );

  app.get(
    "/auth/:email",
    authenticate,
    asyncRoute(async (req, res) => {
      const email = normalizeEmail(req.params.email);
      const user = await User.findOne({
        _id: req.auth.userId,
        email,
      }).select("name username email mobile");
      if (!user) {
        throw createHttpError(404, "Profile not found");
      }
      res.json({
        name: user.name,
        username: user.username,
        email: user.email,
        mobile: user.mobile,
      });
    })
  );

  app.get(
    "/tasks",
    authenticate,
    asyncRoute(async (req, res) => {
      const archivedParam = req.query.archived;
      if (
        archivedParam !== undefined &&
        archivedParam !== "true" &&
        archivedParam !== "false"
      ) {
        throw createHttpError(400, "Archived filter must be true or false");
      }
      const archivedFilter =
        archivedParam === "true"
          ? { isArchived: true }
          : { isArchived: { $ne: true } };
      const tasks = await Task.find({
        user: req.auth.userId,
        ...archivedFilter,
      }).sort({
        updatedAt: -1,
        _id: -1,
      });
      res.json(tasks.map(serializeTask));
    })
  );

  app.get(
    "/dashboard/progress",
    authenticate,
    asyncRoute(async (req, res) => {
      const now = new Date();
      const today =
        req.query.today === undefined
          ? now.toISOString().slice(0, 10)
          : normalizeDueDate(req.query.today);
      if (!today) {
        throw createHttpError(400, "A valid today date is required");
      }
      const startDate = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 6)
      );
      const endDate = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)
      );
      const userId = new mongoose.Types.ObjectId(req.auth.userId);

      const [statusCounts, completionCounts, dueTasks] = await Promise.all([
        Task.aggregate([
          {
            $match: {
              user: userId,
              isArchived: { $ne: true },
            },
          },
          { $group: { _id: "$task_status", count: { $sum: 1 } } },
        ]),
        TaskStatusEvent.aggregate([
          {
            $match: {
              user: userId,
              changedAt: { $gte: startDate, $lt: endDate },
            },
          },
          { $sort: { task: 1, changedAt: -1, _id: -1 } },
          {
            $group: {
              _id: "$task",
              latestEvent: { $first: "$$ROOT" },
            },
          },
          { $match: { "latestEvent.toStatus": "done" } },
          {
            $group: {
              _id: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$latestEvent.changedAt",
                  timezone: "UTC",
                },
              },
              count: { $sum: 1 },
            },
          },
        ]),
        Task.find({
          user: req.auth.userId,
          isArchived: { $ne: true },
          task_status: { $ne: "done" },
          dueDate: { $ne: null, $lte: today },
        })
          .select("title dueDate priority")
          .sort({ dueDate: 1, _id: 1 })
          .lean(),
      ]);

      const activeCounts = { todo: 0, "in-progress": 0, done: 0 };
      statusCounts.forEach(({ _id, count }) => {
        if (Object.hasOwn(activeCounts, _id)) {
          activeCounts[_id] = count;
        }
      });

      const completionsByDate = new Map(
        completionCounts.map(({ _id, count }) => [_id, count])
      );
      const completions = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(startDate);
        date.setUTCDate(startDate.getUTCDate() + index);
        const dateKey = date.toISOString().slice(0, 10);
        return { date: dateKey, count: completionsByDate.get(dateKey) || 0 };
      });
      const serializedDueTasks = dueTasks.map(({ _id, ...task }) => ({
        ...task,
        id: _id.toString(),
      }));

      res.json({
        activeCounts,
        completions,
        dueTasks: serializedDueTasks,
      });
    })
  );

  app.post(
    "/tasks",
    authenticate,
    asyncRoute(async (req, res) => {
      const title = requiredString(req.body?.title, "Title", 200);
      const description =
        typeof req.body.description === "string" ? req.body.description.trim() : "";
      if (description.length > 5000) {
        throw createHttpError(400, "Description must be at most 5000 characters");
      }
      const taskStatus = req.body.task_status || "todo";
      if (!validStatuses.has(taskStatus)) {
        throw createHttpError(400, "Invalid task status");
      }
      const tags = normalizeTags(req.body.tags ?? []);
      const subTasks = normalizeSubtasks(req.body.subTasks ?? []);
      const priority = normalizePriority(req.body.priority ?? "medium");
      const dueDate = normalizeDueDate(req.body.dueDate ?? null);
      let task;
      const session = await mongoose.startSession();
      try {
        await session.withTransaction(async () => {
          [task] = await Task.create(
            [
              {
                user: req.auth.userId,
                title,
                description,
                task_status: taskStatus,
                priority,
                dueDate,
                tags,
                subTasks,
              },
            ],
            { session }
          );
          await TaskStatusEvent.create(
            [
              {
                user: req.auth.userId,
                task: task._id,
                fromStatus: null,
                toStatus: taskStatus,
                changedAt: task.createdAt,
              },
            ],
            { session }
          );
        });
      } finally {
        await session.endSession();
      }
      res.status(201).json(serializeTask(task));
    })
  );

  app.patch(
    "/tasks/:id",
    authenticate,
    asyncRoute(async (req, res) => {
      const id = objectIdFromRequest(req.params.id, "task");
      const fields = [
        ["title", (value) => requiredString(value, "Title", 200)],
        ["description", (value) => {
          if (typeof value !== "string" || value.length > 5000) {
            throw createHttpError(
              400,
              "Description must be a string of at most 5000 characters"
            );
          }
          return value.trim();
        }],
        ["task_status", (value) => {
          if (!validStatuses.has(value)) {
            throw createHttpError(400, "Invalid task status");
          }
          return value;
        }],
        ["priority", normalizePriority],
        ["dueDate", normalizeDueDate],
        ["isArchived", (value) => {
          if (typeof value !== "boolean") {
            throw createHttpError(400, "Archived state must be a boolean");
          }
          return value;
        }],
        ["tags", normalizeTags],
        ["subTasks", normalizeSubtasks],
      ];
      const updates = {};

      for (const [field, normalize] of fields) {
        if (Object.hasOwn(req.body, field)) {
          updates[field] = normalize(req.body[field]);
        }
      }
      if (Object.hasOwn(updates, "isArchived")) {
        updates.archivedAt = updates.isArchived ? new Date() : null;
      }
      if (!Object.keys(updates).length) {
        throw createHttpError(400, "No supported task fields were provided");
      }

      let task;
      if (Object.hasOwn(updates, "task_status")) {
        const session = await mongoose.startSession();
        try {
          await session.withTransaction(async () => {
            const previousTask = await Task.findOne({
              _id: id,
              user: req.auth.userId,
            }).session(session);
            if (!previousTask) {
              throw createHttpError(404, "Task not found");
            }

            task = await Task.findOneAndUpdate(
              { _id: id, user: req.auth.userId },
              { $set: updates },
              { returnDocument: "after", runValidators: true, session }
            );
            if (
              previousTask.task_status !== updates.task_status &&
              task
            ) {
              await TaskStatusEvent.create(
                [
                  {
                    user: req.auth.userId,
                    task: id,
                    fromStatus: previousTask.task_status,
                    toStatus: updates.task_status,
                    changedAt: new Date(),
                  },
                ],
                { session }
              );
            }
          });
        } finally {
          await session.endSession();
        }
      } else {
        task = await Task.findOneAndUpdate(
          { _id: id, user: req.auth.userId },
          { $set: updates },
          { returnDocument: "after", runValidators: true }
        );
      }
      if (!task) {
        throw createHttpError(404, "Task not found");
      }
      res.json(serializeTask(task));
    })
  );

  app.delete(
    "/tasks/:id",
    authenticate,
    asyncRoute(async (req, res) => {
      const id = objectIdFromRequest(req.params.id, "task");
      const task = await Task.findOneAndDelete({
        _id: id,
        user: req.auth.userId,
      });
      if (!task) {
        throw createHttpError(404, "Task not found");
      }
      res.status(204).end();
    })
  );

  app.get(
    "/tagList",
    authenticate,
    asyncRoute(async (req, res) => {
      await ensureDefaultTags(Tag, req.auth.userId);
      const tags = await Tag.find({ user: req.auth.userId }).sort({ tag: 1 });
      res.json(uniqueTagsByName(tags).map(serializeTag));
    })
  );

  app.post(
    "/tagList",
    authenticate,
    asyncRoute(async (req, res) => {
      const tag = requiredString(req.body?.tag, "Tag", 50);
      const existingTag = await Tag.findOne({
        user: req.auth.userId,
        tag,
      }).collation({ locale: "en", strength: 2 });
      if (existingTag) {
        throw createHttpError(409, "This tag already exists");
      }
      try {
        const createdTag = await Tag.create({ user: req.auth.userId, tag });
        res.status(201).json(serializeTag(createdTag));
      } catch (error) {
        if (error.code === 11000) {
          throw createHttpError(409, "This tag already exists");
        }
        throw error;
      }
    })
  );

  app.delete(
    "/tagList/:id",
    authenticate,
    asyncRoute(async (req, res) => {
      const id = objectIdFromRequest(req.params.id, "tag");
      const tag = await Tag.findOne({
        _id: id,
        user: req.auth.userId,
      });
      if (!tag) {
        throw createHttpError(404, "Tag not found");
      }
      if (tag.isDefault) {
        throw createHttpError(409, "Built-in tags cannot be deleted");
      }
      await tag.deleteOne();
      res.status(204).end();
    })
  );

  app.use((_req, res) => res.status(404).json({ msg: "Not found" }));
  app.use((error, _req, res, _next) => {
    const status =
      error.status ||
      (error.code === 11000 ? 409 : error.name === "ValidationError" ? 400 : 500);
    if (status >= 500) {
      console.error(error);
    }
    res.status(status).json({
      msg:
        status >= 500
          ? "Internal server error"
          : error.code === 11000
            ? "This value already exists"
            : error.message,
    });
  });

  return app;
};

module.exports = { createApp };
