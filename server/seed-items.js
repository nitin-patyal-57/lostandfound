import "dotenv/config";
import mongoose from "mongoose";
import Item from "./src/models/Item.js";
import User from "./src/models/User.js";

await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/campusfind");

const harshit = await User.findOne({ email: "harshit@college.edu" });
const priya = await User.findOne({ email: "priya@college.edu" });
const admin = await User.findOne({ email: "admin@campusfind.edu" });
if (!harshit || !priya) {
  console.log("Demo users missing — register harshit@ and priya@ first.");
  process.exit(0);
}

const count = await Item.countDocuments();
if (count >= 6) {
  console.log("Demo items already present:", count);
  process.exit(0);
}

const demo = [
  {
    type: "lost",
    title: "Student ID card — Harshit",
    category: "ID Card",
    description: "Blue lanyard ID card with name Harshit Dhatwalia, roll 2418763. Lost near library entrance.",
    brand: "",
    color: "Blue",
    location: "Library entrance",
    dateLostFound: "2026-12-05",
    status: "Lost",
    owner: harshit._id,
  },
  {
    type: "found",
    title: "BoAt wireless earphones",
    category: "Earphones",
    description: "Black boAt Airdopes in charging case, left earbud has a small scratch, blue LED indicator.",
    brand: "boAt",
    color: "Black",
    location: "Canteen table 4",
    dateLostFound: "2026-12-06",
    status: "Found",
    owner: priya._id,
  },
  {
    type: "lost",
    title: "Navy blue Wildcraft backpack",
    category: "Bag",
    description: "Navy blue backpack with red zip, contains a maths textbook and a water bottle.",
    brand: "Wildcraft",
    color: "Navy Blue",
    location: "Block C classroom",
    dateLostFound: "2026-12-07",
    status: "Lost",
    owner: harshit._id,
  },
  {
    type: "found",
    title: "Casio FX-991EX calculator",
    category: "Other",
    description: "Scientific calculator, black, name sticker peeling off the back panel.",
    brand: "Casio",
    color: "Black",
    location: "Physics Lab",
    dateLostFound: "2026-12-07",
    status: "Found",
    owner: priya._id,
  },
  {
    type: "found",
    title: "Hostel keys with teddy charm",
    category: "Keys",
    description: "Three keys on a blue metal keychain with a small teddy bear charm.",
    brand: "",
    color: "Silver",
    location: "Basketball court",
    dateLostFound: "2026-12-04",
    status: "Found",
    owner: admin?._id || priya._id,
  },
  {
    type: "lost",
    title: "Black Dell laptop charger",
    category: "Charger",
    description: "130W Dell laptop charger with a frayed cable near the plug.",
    brand: "Dell",
    color: "Black",
    location: "Lecture Hall 2",
    dateLostFound: "2026-12-03",
    status: "Lost",
    owner: harshit._id,
  },
];

const inserted = await Item.insertMany(demo);
console.log("Seeded", inserted.length, "demo items");
await mongoose.disconnect();
