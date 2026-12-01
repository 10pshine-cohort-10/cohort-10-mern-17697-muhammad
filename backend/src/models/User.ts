import mongoose, { Schema, model } from "mongoose";
import bcrypt from "bcrypt";

interface IUser {
  name: string;
  email: string;
  password: string;
}
const userSchema = new Schema<IUser>({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
});
userSchema.pre("save", async function (this: mongoose.HydratedDocument<IUser>) {
  if (!this?.isModified("password")) return null;
  this.password = await bcrypt.hash(this.password, 12);
});
const User = model("User", userSchema);
export default User;
