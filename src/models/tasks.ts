import { Document, model, Schema, Types } from "mongoose";

export interface ITask extends Document {
  userId: string;
  title: string;
  description?: string;
  dueDate: Date;
  status: "pending" | "completed";
  categoryId: Types.ObjectId;
  tagIds: Types.ObjectId[];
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
    tagIds: [{ type: Schema.Types.ObjectId, ref: "Tag" }],
    categoryId: { type: Schema.Types.ObjectId, ref: "Category" },
  },
  { timestamps: true },
);

export default model<ITask>("Task", taskSchema);