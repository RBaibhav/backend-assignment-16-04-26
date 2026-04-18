
import { Document, model, Schema } from "mongoose";


export interface ITag extends Document {
  userId: string;
  name: string;
  description?: string;
}


const tagSchema = new Schema<ITag>({
  userId: { type: String, required: true },
  name: { type: String, required: true },
  description: { type: String },
} );


export default model<ITag>("Tag", tagSchema);