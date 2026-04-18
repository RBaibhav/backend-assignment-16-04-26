import { Document, model, Schema } from "mongoose";

export interface ICategory extends Document {
  userId: string;
  name: string;
  description?: string;
}


const categorySchema = new Schema<ICategory>({
  userId: { type: String, required: true },
  name: { type: String, required: true },
  description: { type: String },
} );


export default model<ICategory>("Category", categorySchema);
