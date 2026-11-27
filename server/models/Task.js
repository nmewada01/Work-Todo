const mongoose = require("mongoose");

const subTaskSchema = new mongoose.Schema(
  {
    subTaskTitle: { type: String, required: true, trim: true },
    status: { type: Boolean, required: true, default: false },
  },
  { _id: false }
);

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "", maxlength: 5000 },
    task_status: {
      type: String,
      enum: ["todo", "in-progress", "done"],
      default: "todo",
      required: true,
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
      required: true,
    },
    dueDate: {
      type: String,
      default: null,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    isArchived: { type: Boolean, default: false },
    archivedAt: { type: Date, default: null },
    tags: { type: [String], default: [] },
    subTasks: { type: [subTaskSchema], default: [] },
  },
  { timestamps: true, versionKey: false }
);

taskSchema.index({ user: 1, task_status: 1, updatedAt: -1 });

module.exports =
  mongoose.models.Task || mongoose.model("Task", taskSchema);
