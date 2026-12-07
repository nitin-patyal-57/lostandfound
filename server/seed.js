import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "./src/models/User.js";

await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/campusfind");

const email = "admin@campusfind.edu";
const existing = await User.findOne({ email });
if (existing) {
  console.log("Admin already exists:", email);
} else {
  await User.create({
    name: "CampusFind Admin",
    email,
    password: await bcrypt.hash("admin123", 10),
    role: "admin",
    rollNo: "ADMIN",
  });
  console.log("Created admin:", email, "/ admin123");
}

await mongoose.disconnect();
