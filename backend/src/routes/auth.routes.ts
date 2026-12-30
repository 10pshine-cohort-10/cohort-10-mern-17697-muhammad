import type { Request, Response, NextFunction } from "express";
import express from "express";
import bcrypt from "bcrypt";
import User from "../models/User.js";
import logger from "../utils/logger.js";
import { z } from "zod";

const router = express.Router();
const userSchema = z.object({
  name: z.string().min(2, "Name should atleast be 2 character"),
  email: z.email(),
  password: z.string().min(6, "Password should atleast be 6 characters"),
});
const credentialSchema = z.object({
  email: z.email(),
  password: z.string(),
});
type UserPayload = z.infer<typeof userSchema>;
type CredentialPayload = z.infer<typeof credentialSchema>;

export function isAuthenticated(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (!req.session.userId)
    return res.status(401).json({ message: "Unauthorized" });
  next();
}

router.post("/signup", async (req: Request, res: Response) => {
  const result = userSchema.safeParse(req.body);
  if (!result.success)
    return res.status(400).json({
      details: result.error.issues,
    });
  const { name, email, password }: UserPayload = result.data;
  try {
    await User.create({ name, email, password });
    return res.status(201).json({ message: "Created" });
  } catch (err: any) {
    if (err.code == 11000)
      return res.status(409).json({ message: "Email already registered!" });
    logger.error({ err }, "Database Issue");
    res.status(500).json({ message: "Server failure" });
  }
});

router.post("/login", async (req: Request, res: Response) => {
  const result = credentialSchema.safeParse(req.body);
  if (!result.success)
    return res.status(400).json({
      details: result.error.issues,
    });
  const { email, password }: CredentialPayload = result.data;
  const found = await User.findOne({ email });
  if (!found) return res.status(401).json({ message: "Invalid Credentials" });
  if (await bcrypt.compare(password, found.password)) {
    req.session.regenerate((err) => {
      if (err) {
        logger.error({ err }, "Error Regenerating the Session");
        return res.status(500).json({ message: "Server failure" });
      }
      req.session.userId = found._id.toString();
      req.session.userName = found.name;
      req.session.save((err) => {
        if (err) {
          logger.error({ err }, "Error saving Session to store");
          return res.status(500).json({ message: "Server failure" });
        }
        return res.status(200).json({
          message: "Login Success",
        });
      });
    });
  } else res.status(401).json({ message: "Invalid Credentials" });
});

router.get("/logout", isAuthenticated, (req: Request, res: Response) => {
  req.session.destroy((err) => {
    if (err) {
      logger.error({ err }, "Error Destroying Session");
      return res.status(500).json({ message: "Failed to Logout" });
    }
    res.clearCookie("notes.sid");
    return res.json({ message: "Logout Successful!" });
  });
});

router.get("/me", isAuthenticated, (req: Request, res: Response) => {
  res.json({ userId: req.session.userId });
});

export default router;
