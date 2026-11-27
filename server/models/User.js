const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    username: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 50,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    passwordHash: { type: String, required: true, select: false },
    mobile: { type: String, required: true, trim: true, maxlength: 30 },
  },
  { timestamps: true, versionKey: false }
);

module.exports =
  mongoose.models.User || mongoose.model("User", userSchema);
