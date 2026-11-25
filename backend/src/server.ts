import dotenv from "dotenv";
import mongoose from "mongoose";
import express from "express";
import MongoStore from "connect-mongo";
import session from "express-session";
import morgan from "morgan";
import authRoutes from "./routes/auth.routes.js";
import cors from "cors";

dotenv.config();
const app = express();
app.use(express.json());
app.use(morgan("dev"));
app.use(
  cors({
    credentials: true,
    origin: true,
  }),
);

try {
  await mongoose
    .connect(process.env.MONGO_URI!)
    .then(() => console.log("Database Connection Successful!"));
} catch (_) {
  console.log("Database Connection Failed!");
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
      secure:process.env.NODE_ENV=="production",
      sameSite:"lax"
    },
  }),
);

app.use("/auth", authRoutes);
app.get("/hello",(_,res)=>res.send("Hello"))

app.listen(process.env.PORT, () =>
  console.log(`Server running on port ${process.env.PORT}`),
);
