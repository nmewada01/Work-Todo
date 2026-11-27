const mongoose = require("mongoose");

const taskStatusEventSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      required: true,
    },
    fromStatus: {
      type: String,
      enum: ["todo", "in-progress", "done", null],
      default: null,
    },
    toStatus: {
      type: String,
      enum: ["todo", "in-progress", "done"],
      required: true,
    },
    changedAt: { type: Date, required: true, default: Date.now },
  },
  { versionKey: false }
);

taskStatusEventSchema.index({ user: 1, changedAt: 1, toStatus: 1 });

module.exports =
  mongoose.models.TaskStatusEvent ||
  mongoose.model("TaskStatusEvent", taskStatusEventSchema);
