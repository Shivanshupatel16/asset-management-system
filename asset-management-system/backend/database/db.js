import mongoose from "mongoose";

const connectmongo = async () => {
  try {
    const mongodb = `${process.env.MONGO_URL}/asset-management`;
    await mongoose.connect(mongodb);
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.log("MongoDB connection failed", error.message);
     throw error;
  }
};

export default connectmongo;
