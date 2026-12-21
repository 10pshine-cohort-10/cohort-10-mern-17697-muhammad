import { Schema, model, Types } from "mongoose";
interface INote {
  userId: Types.ObjectId;
  title: string;
  content: string;
  isArchived: boolean;
  isPinned: boolean;
  createdAt: Date;
  updatedAt: Date;
}
const noteSchema = new Schema<INote>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: "",
      trim: true,
      maxLength: 200,
    },
    content: {
      type: String,
      default: "",
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);
noteSchema.index({ userId: 1, updatedAt: -1 });
export default model<INote>("Notes", noteSchema);
