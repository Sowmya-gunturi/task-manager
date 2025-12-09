import mongoose from "mongoose"

export const connectDB = async() => {
    await mongoose.connect("mongodb+srv://ro200145:sowmya%40145@cluster0.ul6q0.mongodb.net/Notification?appName=Cluster0")
    console.log("MongoDB Connected")
}