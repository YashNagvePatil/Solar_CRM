import { PORT, NODE_ENV } from "./config/config.js";
import connectDB from "./config/db.js";
// import { initRedis } from "./config/redis.js";
import app from "./app.js";

const startServer = async () => {
  try {
    await connectDB();
    // await initRedis();

    const server = app.listen(PORT, () => {
      console.log(`Server running in ${NODE_ENV} mode on port ${PORT}`);
    });

    process.on("unhandledRejection", (err) => {
      console.error(`Unhandled Rejection: ${err.message}`);
      server.close(() => process.exit(1));
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();

