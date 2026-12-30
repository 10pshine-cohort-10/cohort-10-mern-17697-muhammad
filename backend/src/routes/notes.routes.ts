import type { Request, Response } from "express";
import { Types } from "mongoose";
import { Router } from "express";
import Note from "../models/Notes.js";
import logger from "../utils/logger.js";
import { z } from "zod";

const noteSchema = z.object({
  title: z.string().trim().max(200),
  content: z.string(),
  isPinned: z.boolean().optional(),
  isArchived: z.boolean().optional(),
});
const idSchema = z
  .string()
  .refine((val) => Types.ObjectId.isValid(val), { error: "Invalid ObjectId" });
type Note = z.infer<typeof noteSchema>;

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  try {
    const result = await Note.find({
      userId: new Types.ObjectId(req.session.userId),
    });
    const notes = result.map((e) => {
      return {
        id: e._id,
        title: e.title,
        content: e.content,
        isPinned: e.isPinned,
        isArchived: e.isArchived,
        createdAt: e.createdAt,
        updatedAt: e.updatedAt,
      };
    });
    return res.json({
      info: {
        userName: req.session.userName,
        count: result.length,
        numPinned: result.filter((e) => e.isPinned).length,
      },
      notes: notes,
    });
  } catch (err: unknown) {
    logger.error({ err }, "Error Fetching Notes");
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});
router.get("/:noteId", async (req: Request, res: Response) => {
  const result = idSchema.safeParse(req.params.noteId);
  if (!result.success)
    return res.status(400).json({
      details: result.error.issues,
    });
  const noteId = result.data;
  try {
    const found = await Note.findOne({
      userId: new Types.ObjectId(req.session.userId),
      _id: noteId,
    });
    if (!found) return res.status(400).json({ message: "Note Not Found" });
    res.json(found);
  } catch (err: unknown) {
    logger.error({ err }, "Error Fetching Note " + noteId);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

router.post("/", async (req: Request, res: Response) => {
  const result = noteSchema.safeParse(req.body);
  if (!result.success)
    return res.status(400).json({
      details: result.error.issues,
    });

  const { content, title }: Note = result.data;
  try {
    const note = await Note.create({
      userId: new Types.ObjectId(req.session.userId),
      title,
      content,
    });
    res.status(201).json({
      message: "Note created",
      noteId: note._id,
    });
  } catch (err: unknown) {
    logger.error({ err }, "Error Creating Note");
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

router.delete("/:noteId", async (req: Request, res: Response) => {
  const result = idSchema.safeParse(req.params.noteId);
  if (!result.success)
    return res.status(400).json({
      details: result.error.issues,
    });
  const noteId = result.data;
  try {
    const ops = await Note.deleteOne({
      _id: noteId,
      userId: new Types.ObjectId(req.session.userId),
    });
    if (ops.deletedCount == 0)
      return res.status(400).json({ message: "Note not found" });
    res.json({
      message: `Deletion success for ${noteId}`,
    });
  } catch (err: unknown) {
    logger.error({ err }, "Error Deleting Note " + noteId);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

router.patch("/:noteId", async (req: Request, res: Response) => {
  const result = noteSchema.safeParse(req.body);
  if (!result.success)
    return res.status(400).json({
      details: result.error.issues,
    });
  const idResult = idSchema.safeParse(req.params.noteId);
  if (!idResult.success)
    return res.status(400).json({
      details: idResult.error.issues,
    });
  const noteId = idResult.data;
  const { content, title, isPinned, isArchived } = result.data;
  try {
    const note = await Note.updateOne(
      {
        _id: new Types.ObjectId(noteId),
        userId: new Types.ObjectId(req.session.userId),
      },
      {
        title,
        content,
        ...(isPinned !== undefined && { isPinned }),
        ...(isArchived !== undefined && { isArchived }),
      },
    );
    if (note.matchedCount === 0) {
      return res.status(404).json({
        message: "Note not found",
      });
    }
    res.json({
      message: "Note Updated",
    });
  } catch (err: unknown) {
    logger.error({ err }, "Error Updating Note " + noteId);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});
export default router;
