import mongoose from "mongoose";

const connectDB = async (mongodbUri) => {
 try {
    const connection = await mongoose.connect(`mongodb://localhost:27017/medicalShop`);

    console.log(`MongoDB Connected: ${connection.connection.host}`);
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    process.exit(1);
  } 
};

export default connectDB;
