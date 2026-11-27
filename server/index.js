require("dotenv").config();
const mongoose = require("mongoose");
const { createApp } = require("./app");
const { connectDatabase } = require("./db");

const start = async () => {
  await connectDatabase();

  const app = createApp();
  const port = Number(process.env.PORT || process.env.API_PORT) || 5001;
  const server = app.listen(port, "0.0.0.0", () => {
    console.log(`Work Todo API listening on port ${port}`);
  });

  const shutdown = () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
};

start().catch((error) => {
  console.error("Could not start Work Todo API:", error.message);
  process.exitCode = 1;
});
