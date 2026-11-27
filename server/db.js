const mongoose = require("mongoose");

const connectDatabase = async (uri = process.env.MONGODB_URI) => {
  if (!uri) {
    throw new Error("MONGODB_URI must be configured");
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
};

module.exports = { connectDatabase };
