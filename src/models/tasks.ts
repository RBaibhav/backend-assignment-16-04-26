import { Document, model, Schema } from "mongoose";
import { timeStamp } from "node:console";

export interface ITask extends Document {
  userId: string;
  title: string;
  description?: string;
  dueDate: Date;
  status: "pending" | "completed";
}

const taskSchema = new Schema<ITask>(
  {
    userId: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String },
    dueDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ["pending", "completed"],
      default: "pending",
    },
  },
  { timestamps: true },
);

export default model<ITask>("Task", taskSchema);