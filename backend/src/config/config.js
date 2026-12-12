import dotenv from "dotenv";

dotenv.config()



if (!process.env.MONGO_URI) {
  throw new Error("MONGO_URI is not defined in environment variables (.env)");
}

export const PORT = process.env.PORT || 5000;
export const NODE_ENV = process.env.NODE_ENV || "development";
export const MONGO_URI = process.env.MONGO_URI;
export const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

export default {
  PORT,
  NODE_ENV,
  MONGO_URI,
  CLIENT_URL,
};

