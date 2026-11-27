const mongoose = require("mongoose");

const tagSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    tag: { type: String, required: true, trim: true, maxlength: 50 },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false }
);

tagSchema.index({ user: 1, tag: 1 }, { unique: true });

module.exports = mongoose.models.Tag || mongoose.model("Tag", tagSchema);
