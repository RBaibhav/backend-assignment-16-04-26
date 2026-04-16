import mongoose from "mongoose";

const connectMongo = async (): Promise<void> => {
  await mongoose.connect(process.env.MONGO_URL!);
  console.log("MongoDB connected");
};

export default connectMongo;
