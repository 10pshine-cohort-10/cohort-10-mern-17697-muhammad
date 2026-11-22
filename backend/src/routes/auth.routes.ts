import type { Request, Response, NextFunction } from "express";
import express from "express";
import bcrypt from "bcrypt";
import User from "../models/User.js";

const router = express.Router();

export function isAuthenticated(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (!req.session.userId) return res.sendStatus(401);
  next();
}

router.post("/signup", async (req: Request, res: Response) => {
  const { name, email, password } = req.body;
  if (!name) return res.status(400).json({ message: "Name is missing" });
  if (!email || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email))
    return res.status(400).json({ message: "Missing or Invalid Email" });
  if (!password)
    return res.status(400).json({ message: "Password is Missing" });
  try {
    await User.create({ name, email, password });
    return res.sendStatus(201);
  } catch (err: any) {
    if (err.code == 11000)
      return res.status(409).json({ message: "Email already registered!" });
    res.sendStatus(500);
  }
});

router.post("/login", async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: "Missing Credentials" });
  const found = await User.findOne({ email });
  if (!found) return res.status(404).json({ message: "User not found :(" });
  if (await bcrypt.compare(password, found.password)) {
    req.session.regenerate((err) => {
      if (err) {
        return res.sendStatus(500);
      }
      req.session.userId = found._id.toString();
      req.session.save((err) => {
        if (err) {
          return res.sendStatus(500);
        }
        return res.status(200).json({
          message: "Login Success",
        });
      });
    });
  }
  res.status(401).json({ message: "Invalid Credentials" });
});

router.post("/logout", isAuthenticated, (req: Request, res: Response) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).send({ message: "Failed to Logout" });
  });
  res.clearCookie("notes.sid");
  res.json({ message: "Logout Successful!" });
});

export default router;
