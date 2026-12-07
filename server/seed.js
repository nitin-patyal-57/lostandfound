import "dotenv/config";
import bcrypt from "bcryptjs";
import User from "./src/models/User.js";

export async function seedAdmin() {
  const email = "admin@campusfind.edu";
  const existing = await User.findOne({ email });
  if (existing) return;

  await User.create({
    name: "CampusFind Admin",
    email,
    password: await bcrypt.hash("admin123", 10),
    role: "admin",
    rollNo: "ADMIN",
  });
  console.log("Seeded admin:", email, "/ admin123");
}

// run standalone: node seed.js
if (process.argv[1] && process.argv[1].endsWith("seed.js")) {
  const { connectDB } = await import("./src/config/db.js");
  await connectDB();
  await seedAdmin();
  process.exit(0);
}
