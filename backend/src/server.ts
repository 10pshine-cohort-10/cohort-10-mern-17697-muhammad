import dotenv from "dotenv";
import mongoose from "mongoose";
import express, { type NextFunction } from "express";
import MongoStore from "connect-mongo";
import session from "express-session";
import authRoutes from "./routes/auth.routes.js";
import logger from "./utils/logger.js";
import cors from "cors";
import { pinoHttp } from "pino-http";
import { isAuthenticated } from "./routes/auth.routes.js";
import noteRoutes from "./routes/notes.routes.js"

dotenv.config();
const app = express();
app.use(express.json());
app.use(
  pinoHttp({
    logger,
    customLogLevel: (_, res, err) => {
      if (err || res.statusCode >= 500) return "error";
      if (res.statusCode >= 400) return "warn";
      return "info";
    },
  }),
);

app.use(
  cors({
    credentials: true,
    origin: true,
  }),
);

try {
  await mongoose
    .connect(process.env.MONGO_URI!)
    .then(() => logger.info("Database Connection Successful!"));
} catch (err) {
  logger.fatal({ err }, "Database Connection Failed!");
  process.exit(1);
}

app.use(
  session({
    name: "notes.sid",
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      client: mongoose.connection.getClient(),
      collectionName: "sessions",
      ttl: 7 * 24 * 60 * 60,
    }),
    cookie: {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      secure: process.env.NODE_ENV == "production",
      sameSite: "lax",
    },
  }),
);

app.use("/auth", authRoutes);
app.use("/notes",isAuthenticated,noteRoutes)

app.listen(process.env.PORT, () =>
  logger.info(`Server running on port ${process.env.PORT}`),
);
