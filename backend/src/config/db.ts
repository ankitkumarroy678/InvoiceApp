import mongoose, { mongo } from "mongoose";

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI as string);
    console.log("Connected to Data Base Successfully!");
  } catch (error) {
    console.log("Server Issue!");
  }
};
